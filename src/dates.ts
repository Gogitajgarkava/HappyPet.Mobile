import { formatDate } from '@/i18n'

/** DD.MM.YYYY → midnight UTC of that day, or null if there is no such date. */
export function parseDate(value: string) {
  const match = value.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/)
  if (!match) return null
  const [day, month, year] = match.slice(1).map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const exists = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return exists ? date : null
}

/** An API date as the text a date field is filled with. */
export const dateInput = (value: string | null | undefined) => (value ? formatDate(value) : '')

/**
 * The value to send for a date field. An untouched field returns the stored
 * value, so saving never drops the time of day the server already has.
 */
export function toApiDate(input: string, stored?: string | null) {
  if (stored && dateInput(stored) === input) return stored
  return parseDate(input)?.toISOString() ?? null
}

const two = (value: number) => String(value).padStart(2, '0')

/** "DD.MM.YYYY HH:MM" on the phone's clock. */
export const localDateTime = (value: Date) =>
  `${two(value.getDate())}.${two(value.getMonth() + 1)}.${value.getFullYear()} ${two(value.getHours())}:${two(value.getMinutes())}`

/** A date and HH:MM typed on the phone's clock, or null if either is not real. */
export function parseLocalDateTime(date: string, time: string) {
  const day = parseDate(date)
  const match = time.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/)
  if (!day || !match) return null
  return new Date(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), Number(match[1]), Number(match[2]))
}
