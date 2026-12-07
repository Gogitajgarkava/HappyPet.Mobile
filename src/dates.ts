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
