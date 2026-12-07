import type { CreateAdoptionApplicationRequest, User } from '@/api/types'

export const ADOPTION_LIMITS = { fullName: 100, email: 100, phone: 20, address: 300, message: 2000 }

export interface AdoptionApplicationFormValues {
  fullName: string
  email: string
  phone: string
  address: string
  message: string
}

export type AdoptionApplicationFormErrors = Partial<Record<keyof AdoptionApplicationFormValues, string>>

export const adoptionApplicationFormValues = (user: User | null): AdoptionApplicationFormValues => ({
  fullName: user ? `${user.firstName} ${user.lastName}`.trim() : '',
  email: user?.email ?? '',
  phone: user?.phoneNumber ?? '',
  address: user?.address ?? '',
  message: '',
})

/** Values are keys under `validation.` in the translations. */
export function validateAdoptionApplication(
  form: AdoptionApplicationFormValues,
): AdoptionApplicationFormErrors {
  const errors: AdoptionApplicationFormErrors = {
    fullName: !form.fullName.trim()
      ? 'required'
      : form.fullName.trim().length > ADOPTION_LIMITS.fullName
        ? 'max100'
        : undefined,
    email: !form.email.trim()
      ? 'required'
      : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
        ? 'emailInvalid'
        : form.email.trim().length > ADOPTION_LIMITS.email
          ? 'max100'
          : undefined,
    phone: !form.phone.trim()
      ? 'required'
      : !/^\+?[0-9\s\-()]{7,20}$/.test(form.phone.trim())
        ? 'contactPhone'
        : undefined,
    address: form.address.trim().length > ADOPTION_LIMITS.address ? 'max300' : undefined,
    message: form.message.trim().length > ADOPTION_LIMITS.message ? 'max2000' : undefined,
  }
  for (const key of Object.keys(errors) as (keyof AdoptionApplicationFormValues)[]) {
    if (!errors[key]) delete errors[key]
  }
  return errors
}

/** Call only after validation has passed. */
export function toAdoptionApplicationRequest(
  form: AdoptionApplicationFormValues,
): CreateAdoptionApplicationRequest {
  return {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim() || null,
    message: form.message.trim() || null,
  }
}
