import type { Vaccination, VaccinationRequest } from '@/api/types'
import { dateInput, parseDate, toApiDate } from '@/dates'

export interface VaccinationFormValues {
  vaccineName: string
  disease: string
  vaccinatedAt: string
  /** Empty means the next date is typed in by hand. */
  immunityYears: '' | '1' | '2' | '3'
  nextDueAt: string
}

export type VaccinationFormErrors = Partial<Record<keyof VaccinationFormValues, string>>

export const vaccinationFormValues = (record?: Vaccination): VaccinationFormValues => ({
  vaccineName: record?.vaccineName ?? '',
  disease: record?.disease ?? '',
  vaccinatedAt: dateInput(record?.vaccinatedAt),
  immunityYears: record?.immunityYears ? (String(record.immunityYears) as '1' | '2' | '3') : '',
  nextDueAt: dateInput(record?.nextDueAt),
})

/** Values are keys under `validation.` in the translations. */
export function validateVaccination(form: VaccinationFormValues, editing: boolean): VaccinationFormErrors {
  const errors: VaccinationFormErrors = {}
  if (!form.vaccineName.trim()) errors.vaccineName = 'required'

  const given = parseDate(form.vaccinatedAt)
  const yearAgo = new Date()
  yearAgo.setUTCFullYear(yearAgo.getUTCFullYear() - 1)
  yearAgo.setUTCHours(0, 0, 0, 0)
  if (!form.vaccinatedAt.trim()) errors.vaccinatedAt = 'required'
  else if (!given) errors.vaccinatedAt = 'birthInvalid'
  else if (given.getTime() > Date.now()) errors.vaccinatedAt = 'dateFuture'
  // The API only limits the age of new records.
  else if (!editing && given < yearAgo) errors.vaccinatedAt = 'dateTooOld'

  if (!form.immunityYears && form.nextDueAt.trim()) {
    const next = parseDate(form.nextDueAt)
    if (!next) errors.nextDueAt = 'birthInvalid'
    else if (given && next <= given) errors.nextDueAt = 'nextAfter'
  }
  return errors
}

/** Call only after validation has passed. `record` is the one being edited. */
export function toVaccinationRequest(form: VaccinationFormValues, record?: Vaccination): VaccinationRequest {
  const immunityYears = form.immunityYears ? Number(form.immunityYears) : null
  const vaccinatedAt = toApiDate(form.vaccinatedAt, record?.vaccinatedAt)!
  // A date a veterinarian set by hand is sent back as it is, as long as what it
  // was based on is unchanged. The API decides whether this user may keep it.
  const keepsOverride =
    !!record?.isNextDueOverridden && immunityYears === record.immunityYears && vaccinatedAt === record.vaccinatedAt

  return {
    // Fields this form does not show must be sent back, or PUT would erase them.
    manufacturer: record?.manufacturer ?? null,
    manufacturerCountry: record?.manufacturerCountry ?? null,
    vaccinationType: record?.vaccinationType ?? null,
    batchNumber: record?.batchNumber ?? null,
    certificateNumber: record?.certificateNumber ?? null,
    veterinarianName: record?.veterinarianName ?? null,
    clinicName: record?.clinicName ?? null,
    notes: record?.notes ?? null,
    vaccineName: form.vaccineName.trim(),
    disease: form.disease.trim() || null,
    vaccinatedAt,
    immunityYears,
    // With an immunity period the API works the next date out itself.
    nextDueAt: keepsOverride ? record.nextDueAt : immunityYears ? null : toApiDate(form.nextDueAt, record?.nextDueAt),
    overrideNextDueDate: keepsOverride,
  }
}
