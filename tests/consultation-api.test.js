import test from 'node:test'
import assert from 'node:assert/strict'
import { createConsultationHandler } from '../api/consultation.js'

const body = {
  name: 'Заявитель',
  phone: '+7 (700) 123-45-67',
  email: 'student@example.com',
  message: 'HSK',
}
const headers = {
  host: 'edubrightcn.vercel.app',
  origin: 'https://edubrightcn.vercel.app',
  'content-type': 'application/json',
  'sec-fetch-site': 'same-origin',
}

function setup(t, options = {}) {
  const previous = { BOT_TOKEN: process.env.BOT_TOKEN, CHAT_ID: process.env.CHAT_ID }
  process.env.BOT_TOKEN = 'mock-token'
  process.env.CHAT_ID = 'mock-chat'
  t.after(() => {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })
  const deliveries = []
  const request = async (_url, init) => {
    deliveries.push(JSON.parse(init.body))
    return { ok: true, status: 200, json: async () => ({ ok: true }) }
  }
  // Never call a live service, including when proving the old handler is vulnerable.
  t.mock.method(globalThis, 'fetch', options.request ?? request)
  t.mock.method(console, 'warn', () => {})
  const handler = createConsultationHandler({
    verifyBot: async () => ({ isHuman: true, isBot: false }),
    request,
    ...options,
  })
  const submit = async (overrides = {}) => {
    const response = {
      code: 200,
      headers: {},
      setHeader(key, value) {
        this.headers[key] = value
      },
      status(code) {
        this.code = code
        return this
      },
      json(value) {
        this.body = value
        return this
      },
    }
    await handler({ method: 'POST', headers, body: { ...body }, ...overrides }, response)
    return response
  }
  return { deliveries, submit }
}

test('automated clients cannot trigger Telegram messages', async (t) => {
  const { submit, deliveries } = setup(t, {
    verifyBot: async () => ({ isHuman: false, isBot: true }),
  })
  assert.equal((await submit()).code, 403)
  assert.equal(deliveries.length, 0)
})

test('verification failures and malformed verdicts fail closed', async (t) => {
  for (const verifyBot of [
    async () => {
      throw new Error('provider unavailable')
    },
    async () => ({}),
  ]) {
    const { submit, deliveries } = setup(t, { verifyBot })
    assert.equal((await submit()).code, 503)
    assert.equal(deliveries.length, 0)
  }
})

test('a real applicant is delivered with escaped HTML and no cacheable response', async (t) => {
  const { submit, deliveries } = setup(t)
  const result = await submit({ body: { ...body, name: '<Анна>' } })
  assert.equal(result.code, 200)
  assert.deepEqual(result.body, { success: true })
  assert.match(deliveries[0].text, /&lt;Анна&gt;/)
  assert.equal(result.headers['Cache-Control'], 'no-store')
})

test('cross-site browser requests are rejected', async (t) => {
  const { submit, deliveries } = setup(t)
  for (const changed of [
    { origin: 'https://evil.example' },
    { 'sec-fetch-site': 'cross-site' },
    { origin: 'null' },
  ]) {
    assert.equal((await submit({ headers: { ...headers, ...changed } })).code, 403)
  }
  assert.equal(deliveries.length, 0)
})

test('non-JSON bodies are not accepted as form submissions', async (t) => {
  const { submit, deliveries } = setup(t)
  assert.equal((await submit({ headers: { ...headers, 'content-type': 'text/plain' } })).code, 415)
  assert.equal(deliveries.length, 0)
})

test('object, array and oversized field values never become notifications', async (t) => {
  const { submit, deliveries } = setup(t)
  for (const invalid of [
    null,
    [],
    { ...body, name: {} },
    { ...body, phone: ['1234567'] },
    { ...body, message: ['text'] },
    { ...body, name: 'a'.repeat(121) },
    { ...body, message: 'a'.repeat(2001) },
    { ...body, phone: '1'.repeat(16) },
  ]) {
    assert.equal((await submit({ body: invalid })).code, 400)
  }
  assert.equal(deliveries.length, 0)
})

test('filled honeypots are discarded before bot verification or delivery', async (t) => {
  const { submit, deliveries } = setup(t, {
    verifyBot: async () => {
      throw new Error('must not verify a trap')
    },
  })
  assert.deepEqual((await submit({ body: { ...body, website: 'spam.example' } })).body, {
    success: true,
  })
  assert.equal(deliveries.length, 0)
})

test('twenty repeated submissions produce a single notification on the same instance', async (t) => {
  const { submit, deliveries } = setup(t)
  for (let i = 0; i < 20; i += 1) assert.equal((await submit()).code, 200)
  assert.equal(deliveries.length, 1)
})

test('simultaneous identical submissions share one delivery', async (t) => {
  let release
  let calls = 0
  const gate = new Promise((resolve) => {
    release = resolve
  })
  const { submit } = setup(t, {
    request: async () => {
      calls += 1
      await gate
      return { ok: true, status: 200, json: async () => ({ ok: true }) }
    },
  })
  const pending = Array.from({ length: 20 }, () => submit())
  await new Promise((resolve) => setImmediate(resolve))
  release()
  assert.ok((await Promise.all(pending)).every((result) => result.code === 200))
  assert.equal(calls, 1)
})

test('failed deliveries remain retryable and raw provider details stay private', async (t) => {
  let calls = 0
  const { submit } = setup(t, {
    request: async () => {
      calls += 1
      return calls === 1
        ? { ok: false, status: 502, text: async () => 'private provider data' }
        : { ok: true, status: 200, json: async () => ({ ok: true }) }
    },
  })
  const failed = await submit()
  assert.equal(failed.code, 502)
  assert.doesNotMatch(JSON.stringify(failed.body), /private provider data/)
  assert.equal((await submit()).code, 200)
  assert.equal(calls, 2)
})

test('a later genuine submission is accepted after the duplicate window expires', async (t) => {
  let time = 0
  const { submit, deliveries } = setup(t, { now: () => time })
  await submit()
  time = 599_999
  await submit()
  assert.equal(deliveries.length, 1)
  time = 600_001
  await submit()
  assert.equal(deliveries.length, 2)
})

test('different applicants are not suppressed', async (t) => {
  const { submit, deliveries } = setup(t)
  await submit()
  await submit({ body: { ...body, email: 'other@example.com' } })
  assert.equal(deliveries.length, 2)
})

test('a synchronous transport failure cannot poison the duplicate cache', async (t) => {
  let calls = 0
  const { submit } = setup(t, {
    request: () => {
      calls += 1
      if (calls === 1) throw new Error('transport')
      return Promise.resolve({ ok: true, status: 200, json: async () => ({ ok: true }) })
    },
  })
  assert.equal((await submit()).code, 502)
  assert.equal((await submit()).code, 200)
})

test('bot requests cannot reuse a previous human success', async (t) => {
  let isBot = false
  const { submit, deliveries } = setup(t, { verifyBot: async () => ({ isHuman: !isBot, isBot }) })
  assert.equal((await submit()).code, 200)
  isBot = true
  assert.equal((await submit()).code, 403)
  assert.equal(deliveries.length, 1)
})

test('the real BotID verifier is enforced even when NODE_ENV is unset', async (t) => {
  const previousEnv = process.env.NODE_ENV
  delete process.env.NODE_ENV
  const symbol = Symbol.for('@vercel/request-context')
  const previousContext = globalThis[symbol]
  globalThis[symbol] = {
    get: () => ({
      headers: { ...headers, 'x-vercel-oidc-token': 'mock-oidc' },
      url: 'https://edubrightcn.vercel.app/api/consultation',
      mutateResponseHeadersBeforeFlush() {},
    }),
  }
  t.after(() => {
    if (previousEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = previousEnv
    if (previousContext === undefined) delete globalThis[symbol]
    else globalThis[symbol] = previousContext
  })
  const calls = []
  const { submit } = setup(t, {
    verifyBot: undefined,
    request: async (url) => {
      calls.push(url)
      return { ok: true, status: 200, json: async () => ({ isBot: true }) }
    },
  })
  assert.equal((await submit()).code, 403)
  assert.equal(calls.length, 1)
  assert.ok(calls[0].startsWith('https://api.vercel.com/bot-protection/'))
})
