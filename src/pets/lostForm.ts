import type { ReportLostRequest } from '@/api/types'
import { localDateTime, parseLocalDateTime } from '@/dates'

export interface LostFormValues {
  date: string
  time: string
  position: { latitude: number; longitude: number } | null
  lastSeenAddress: string
  contactPhone: string
}

export type LostFormErrors = Partial<Record<keyof LostFormValues, string>>

export function lostFormValues(now = new Date()): LostFormValues {
  const [date, time] = localDateTime(now).split(' ')
  return { date, time, position: null, lastSeenAddress: '', contactPhone: '' }
}

/** Same rules as the API validator. Values are keys under `validation.` in the translations. */
export function validateLost(form: LostFormValues): LostFormErrors {
  const errors: LostFormErrors = {}
  const seen = parseLocalDateTime(form.date, '00:00')
  if (!seen) errors.date = 'birthInvalid'
  else {
    const moment = parseLocalDateTime(form.date, form.time)
    if (!moment) errors.time = 'timeInvalid'
    else if (moment.getTime() > Date.now()) errors.time = 'dateFuture'
  }
  if (!form.position) errors.position = 'positionRequired'
  const phone = form.contactPhone.trim()
  if (phone && !/^\+?[0-9\s\-()]{7,20}$/.test(phone)) errors.contactPhone = 'contactPhone'
  return errors
}

/** Call only after validation has passed. */
export function toLostRequest(form: LostFormValues): ReportLostRequest {
  return {
    lastSeenAt: parseLocalDateTime(form.date, form.time)!.toISOString(),
    latitude: form.position!.latitude,
    longitude: form.position!.longitude,
    lastSeenAddress: form.lastSeenAddress.trim() || null,
    contactPhone: form.contactPhone.trim() || null,
  }
}
