import { ApiError } from '@/api/client'

/**
 * Picks the server's validation messages that belong to a field of the form.
 * Keys arrive as "Name" from the validators and "$.birthDate" from JSON binding.
 */
export function serverFieldErrors<K extends string>(error: unknown, fields: readonly K[]) {
  const found: Partial<Record<K, string>> = {}
  if (!(error instanceof ApiError)) return found
  for (const [key, messages] of Object.entries(error.fieldErrors ?? {})) {
    const name = key.replace(/^\$\./, '').toLowerCase()
    const field = fields.find((candidate) => candidate.toLowerCase() === name)
    if (field) found[field] = messages[0]
  }
  return found
}
