import { dateInput, localDateTime, parseDate, parseLocalDateTime, toApiDate } from '@/dates'
import { formatDate } from '@/i18n'

test('the suite runs on Georgian time', () => {
  expect(new Date('2026-06-01T00:00:00Z').getTimezoneOffset()).toBe(-240)
})

describe('parseDate', () => {
  test('reads DD.MM.YYYY as midnight UTC, so the day never shifts', () => {
    expect(parseDate(' 31.01.2024 ')?.toISOString()).toBe('2024-01-31T00:00:00.000Z')
    expect(parseDate('1/2/2024')?.toISOString()).toBe('2024-02-01T00:00:00.000Z')
  })

  test.each(['31.02.2024', '29.02.2025', '00.01.2024', '2024-01-31', '31.01.24', ''])('rejects "%s"', (value) => {
    expect(parseDate(value)).toBeNull()
  })

  test('accepts a leap day', () => {
    expect(parseDate('29.02.2024')).not.toBeNull()
  })
})

test('API dates are shown as DD.MM.YYYY, and a missing one as a dash', () => {
  expect(formatDate('2024-01-31T22:00:00Z')).toBe('31.01.2024')
  expect(formatDate(null)).toBe('—')
  expect(dateInput(null)).toBe('')
})

test('an untouched field keeps the stored time of day', () => {
  const stored = '2024-01-31T13:45:00Z'
  expect(toApiDate('31.01.2024', stored)).toBe(stored)
  expect(toApiDate('01.02.2024', stored)).toBe('2024-02-01T00:00:00.000Z')
  expect(toApiDate('', stored)).toBeNull()
})

test('date and time typed on the phone are local time', () => {
  const value = parseLocalDateTime('07.12.2026', '01:30')!
  expect(value.toISOString()).toBe('2026-12-06T21:30:00.000Z')
  expect(localDateTime(value)).toBe('07.12.2026 01:30')
  expect(parseLocalDateTime('07.12.2026', '24:00')).toBeNull()
  expect(parseLocalDateTime('31.11.2026', '10:00')).toBeNull()
})
