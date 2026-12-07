import type { Pet, PetGender, PetRequest, PetSize, PetSpecies } from '@/api/types'
import { dateInput, parseDate, toApiDate } from '@/dates'

export interface PetFormValues {
  name: string
  species: PetSpecies
  breed: string
  microchipNumber: string
  birthDate: string
  gender: PetGender
  color: string
  distinguishingMarks: string
  /** Empty means the size was not given. */
  size: PetSize | ''
  isSterilized: boolean
  sterilizedAt: string
}

export type PetFormErrors = Partial<Record<keyof PetFormValues, string>>

/** Same limits as the API validators. */
export const PET_LIMITS = { name: 50, breed: 50, microchipNumber: 15, color: 50, distinguishingMarks: 500 }

export const petFormValues = (pet?: Pet): PetFormValues => ({
  name: pet?.name ?? '',
  species: pet?.species ?? 'Dog',
  breed: pet?.breed ?? '',
  microchipNumber: pet?.microchipNumber ?? '',
  birthDate: dateInput(pet?.birthDate),
  gender: pet?.gender ?? 'Male',
  color: pet?.color ?? '',
  distinguishingMarks: pet?.distinguishingMarks ?? '',
  size: pet?.size ?? '',
  isSterilized: pet?.isSterilized ?? false,
  sterilizedAt: dateInput(pet?.sterilizedAt),
})

function dateError(value: string) {
  if (!value.trim()) return undefined
  const date = parseDate(value)
  if (!date) return 'birthInvalid'
  return date.getTime() > Date.now() ? 'dateFuture' : undefined
}

/** Values are keys under `validation.` in the translations. */
export function validatePet(form: PetFormValues, editing: boolean): PetFormErrors {
  const errors: PetFormErrors = {
    name: form.name.trim() ? undefined : 'required',
    // The API requires a microchip number when a pet is updated, though not when it is created.
    microchipNumber: editing && !form.microchipNumber.trim() ? 'microchipRequired' : undefined,
    birthDate: dateError(form.birthDate),
    sterilizedAt: form.isSterilized ? dateError(form.sterilizedAt) : undefined,
  }
  for (const key of Object.keys(errors) as (keyof PetFormValues)[]) {
    if (!errors[key]) delete errors[key]
  }
  return errors
}

/** Call only after validation has passed. `pet` is the record being edited. */
export function toPetRequest(form: PetFormValues, pet?: Pet): PetRequest {
  const optional = (value: string) => value.trim() || null
  return {
    name: form.name.trim(),
    species: form.species,
    breed: optional(form.breed),
    microchipNumber: form.microchipNumber.trim(),
    birthDate: toApiDate(form.birthDate, pet?.birthDate),
    gender: form.gender,
    color: optional(form.color),
    distinguishingMarks: optional(form.distinguishingMarks),
    size: form.size || null,
    isSterilized: form.isSterilized,
    sterilizedAt: form.isSterilized ? toApiDate(form.sterilizedAt, pet?.sterilizedAt) : null,
    // Not part of this form. Leaving it out would mark a lost pet as found.
    isLost: pet?.isLost ?? false,
  }
}
