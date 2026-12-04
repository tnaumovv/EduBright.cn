import assert from 'node:assert/strict'
import test from 'node:test'
import { getAuthScreen } from '../src/lib/auth.js'
import { normalizeStudentProfile } from '../src/lib/student-profile.js'

const profile = { firstName: 'Айша', lastName: 'Сағындық', phone: '+7 (7172) 12-34-56' }

test('the profile step has its own route', () => {
  assert.equal(getAuthScreen('/onboarding'), 'onboarding')
})

test('keeps international names and normalizes the phone for storage', () => {
  assert.deepEqual(normalizeStudentProfile({
    firstName: '  Анна   Мария ',
    lastName: ' О’Нил-Ли ',
    phone: profile.phone,
  }), {
    first_name: 'Анна Мария', last_name: 'О’Нил-Ли', phone: '+77172123456',
  })
  assert.equal(normalizeStudentProfile({ ...profile, phone: '8 701 123 45 67' }).phone, '+77011234567')
  assert.equal(normalizeStudentProfile({ ...profile, phone: '+86 138-0013-8000' }).phone, '+8613800138000')
})

test('rejects blank or overlong names and invalid telephone inputs', () => {
  assert.equal(normalizeStudentProfile({ ...profile, firstName: '   ' }), null)
  assert.equal(normalizeStudentProfile({ ...profile, lastName: 'А'.repeat(81) }), null)
  for (const phone of ['123', '+7 701 1234567 ext. 12', '++77011234567', '0077011234567']) {
    assert.equal(normalizeStudentProfile({ ...profile, phone }), null)
  }
})
