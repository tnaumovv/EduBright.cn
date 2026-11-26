import { createHash } from 'node:crypto'
import { checkBotId } from 'botid/server'

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')

const unavailable = 'Сервис временно недоступен. Попробуйте позднее.'
const blocked = 'Не удалось подтвердить отправку. Обновите страницу и попробуйте ещё раз.'
const deliveryError = 'Не удалось отправить заявку. Попробуйте ещё раз.'
const duplicateWindow = 10 * 60 * 1000
const maxEntries = 1000

// This cache coalesces retries on one warm instance. Distributed rate limiting
// is enforced separately by the project's Vercel Firewall rule.
export function createConsultationHandler({
  verifyBot = checkBotId,
  request = fetch,
  now = Date.now,
} = {}) {
  const submissions = new Map()

  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST')
      return res.status(405).json({ success: false, error: 'Метод не поддерживается.' })
    }

    if (req.headers?.['sec-fetch-site'] === 'cross-site') {
      return res.status(403).json({ success: false, error: blocked })
    }
    if (req.headers?.origin) {
      try {
        const origin = new URL(req.headers.origin)
        if (!['https:', 'http:'].includes(origin.protocol) || origin.host !== req.headers.host)
          throw new Error('origin')
      } catch {
        return res.status(403).json({ success: false, error: blocked })
      }
    }
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers?.['content-type'] || '')) {
      return res.status(415).json({ success: false, error: deliveryError })
    }
    const data = req.body
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return res
        .status(400)
        .json({ success: false, error: 'Проверьте заполнение обязательных полей.' })
    }
    if (data.website) return res.status(200).json({ success: true })

    const limits = { name: 120, phone: 40, email: 160, message: 2000 }
    for (const [field, limit] of Object.entries(limits)) {
      const value = data[field] ?? (field === 'message' ? '' : null)
      if (typeof value !== 'string' || value.length > limit) {
        return res
          .status(400)
          .json({ success: false, error: 'Проверьте заполнение обязательных полей.' })
      }
    }
    const name = data.name.trim()
    const phone = data.phone.trim()
    const email = data.email.trim()
    const message = (data.message ?? '').trim()

    const phoneDigits = phone.replace(/\D/g, '')
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    if (!name || phoneDigits.length < 6 || phoneDigits.length > 15 || !validEmail) {
      return res
        .status(400)
        .json({ success: false, error: 'Проверьте заполнение обязательных полей.' })
    }

    try {
      const verification = await verifyBot({
        developmentOptions: { isDevelopment: false },
        advancedOptions: { headers: req.headers, checkLevel: 'basic' },
      })
      if (typeof verification?.isHuman !== 'boolean' || typeof verification?.isBot !== 'boolean') {
        return res.status(503).json({ success: false, error: unavailable })
      }
      if (!verification.isHuman || verification.isBot || verification.isVerifiedBot) {
        return res.status(403).json({ success: false, error: blocked })
      }
    } catch {
      console.warn('Consultation bot verification unavailable')
      return res.status(503).json({ success: false, error: unavailable })
    }

    const { BOT_TOKEN, CHAT_ID } = process.env
    if (!BOT_TOKEN || !CHAT_ID) {
      console.error('Telegram environment variables are not configured')
      return res.status(503).json({ success: false, error: unavailable })
    }

    const time = now()
    for (const [key, entry] of submissions) {
      if (entry.expiresAt <= time) submissions.delete(key)
    }
    const key = createHash('sha256')
      .update(JSON.stringify([name.toLowerCase(), phoneDigits, email.toLowerCase(), message]))
      .digest('hex')
    const existing = submissions.get(key)
    if (existing) {
      const result = await existing.promise
      return res.status(result.status).json(result.body)
    }
    if (submissions.size >= maxEntries) {
      return res.status(503).json({ success: false, error: unavailable })
    }

    const text = [
      '🎓 <b>Новая заявка с сайта!</b>',
      '',
      `👤 <b>ФИО:</b> ${escapeHtml(name)}`,
      `📞 <b>Телефон:</b> ${escapeHtml(phone)}`,
      `📧 <b>Почта:</b> ${escapeHtml(email)}`,
      `💬 <b>Сообщение:</b> ${message ? escapeHtml(message) : '—'}`,
    ].join('\n')

    const entry = { expiresAt: Infinity, promise: null }
    entry.promise = Promise.resolve().then(async () => {
      try {
        const telegramResponse = await request(
          `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: CHAT_ID, text, parse_mode: 'HTML' }),
            signal: AbortSignal.timeout(8000),
          },
        )

        if (!telegramResponse.ok || (await telegramResponse.json()).ok !== true) {
          console.warn('Consultation delivery rejected', telegramResponse.status)
          submissions.delete(key)
          return { status: 502, body: { success: false, error: deliveryError } }
        }

        entry.expiresAt = now() + duplicateWindow
        return { status: 200, body: { success: true } }
      } catch {
        console.warn('Consultation delivery unavailable')
        submissions.delete(key)
        return { status: 502, body: { success: false, error: deliveryError } }
      }
    })
    submissions.set(key, entry)
    const result = await entry.promise
    return res.status(result.status).json(result.body)
  }
}

export default createConsultationHandler()
