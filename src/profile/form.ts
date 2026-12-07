import type { UpdateUserRequest, User } from '@/api/types'

export interface ProfileFormValues {
  firstName: string
  lastName: string
  phoneNumber: string
  address: string
}

export type ProfileFormErrors = Partial<Record<keyof ProfileFormValues, string>>

export const profileFormValues = (user: User): ProfileFormValues => ({
  firstName: user.firstName,
  lastName: user.lastName,
  phoneNumber: user.phoneNumber,
  address: user.address ?? '',
})

/** Values are keys under `validation.` in the translations. */
export function validateProfile(form: ProfileFormValues): ProfileFormErrors {
  const errors: ProfileFormErrors = {
    firstName: !form.firstName.trim()
      ? 'required'
      : form.firstName.trim().length > 50
        ? 'max50'
        : form.firstName.trim().length < 2
          ? 'min2'
          : undefined,
    lastName: !form.lastName.trim()
      ? 'required'
      : form.lastName.trim().length > 50
        ? 'max50'
        : form.lastName.trim().length < 2
          ? 'min2'
          : undefined,
    phoneNumber: !form.phoneNumber.trim()
      ? 'required'
      : !/^\+?[0-9\s\-()]{7,20}$/.test(form.phoneNumber.trim())
        ? 'contactPhone'
        : undefined,
    address: form.address.trim().length > 200 ? 'max200' : undefined,
  }
  for (const key of Object.keys(errors) as (keyof ProfileFormValues)[]) {
    if (!errors[key]) delete errors[key]
  }
  return errors
}

export function toUpdateUserRequest(form: ProfileFormValues): UpdateUserRequest {
  return {
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    phoneNumber: form.phoneNumber.trim(),
    address: form.address.trim() || null,
  }
}
