function normalizeName(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/gu, ' ') : ''
}

function normalizePhone(value) {
  if (typeof value !== 'string' || !/^\+?[0-9\s().-]+$/u.test(value.trim())) return null

  const phone = value.replace(/[\s().-]/gu, '')
  if (/^[78][0-9]{10}$/u.test(phone)) return `+7${phone.slice(1)}`
  return /^\+[1-9][0-9]{7,14}$/u.test(phone) ? phone : null
}

export function normalizeStudentProfile({ firstName, lastName, phone }) {
  const first = normalizeName(firstName)
  const last = normalizeName(lastName)
  const normalizedPhone = normalizePhone(phone)
  const invalidName = [first, last].some((name) => !name || [...name].length > 80 || /\p{Cc}/u.test(name))

  if (invalidName || !normalizedPhone) return null

  return { first_name: first, last_name: last, phone: normalizedPhone }
}
