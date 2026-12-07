export const emptyRegistration = {
  personalId: '',
  firstName: '',
  lastName: '',
  birthDate: '',
  email: '',
  phoneNumber: '+995',
  password: '',
  confirmPassword: '',
  address: '',
}

export type Registration = typeof emptyRegistration
export type RegistrationErrors = Partial<Record<keyof Registration, string>>

/** DD.MM.YYYY → midnight UTC of that day, or null if there is no such date. */
function parseBirthDate(value: string) {
  const match = value.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/)
  if (!match) return null
  const [day, month, year] = match.slice(1).map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  const exists = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  return exists ? date : null
}

/** Same rules as the web form. Values are keys under `validation.` in the translations. */
export function validateRegistration(form: Registration): RegistrationErrors {
  const errors: RegistrationErrors = {}
  const name = (value: string) => (value.trim().length < 2 ? 'min2' : value.trim().length > 50 ? 'max50' : undefined)

  if (!/^\d{11}$/.test(form.personalId)) errors.personalId = 'personalId11'
  errors.firstName = name(form.firstName)
  errors.lastName = name(form.lastName)

  const birth = parseBirthDate(form.birthDate)
  if (!form.birthDate.trim()) errors.birthDate = 'birthRequired'
  else if (!birth || birth.getUTCFullYear() <= 1900) errors.birthDate = 'birthInvalid'
  else if (birth.getTime() > Date.now()) errors.birthDate = 'birthFuture'

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'emailInvalid'
  if (!/^\+9955\d{8}$/.test(form.phoneNumber.trim())) errors.phoneNumber = 'phoneFormat'
  if (form.password.length < 6) errors.password = 'passwordMin6'
  if (!form.confirmPassword) errors.confirmPassword = 'confirmRequired'
  else if (form.password !== form.confirmPassword) errors.confirmPassword = 'passwordMismatch'
  if (form.address.length > 200) errors.address = 'max200'

  for (const key of Object.keys(errors) as (keyof Registration)[]) {
    if (!errors[key]) delete errors[key]
  }
  return errors
}

/** Call only after validation has passed. */
export function toRequest(form: Registration) {
  return {
    personalId: form.personalId,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    // Built in UTC: local midnight would store the previous day in Georgia (UTC+4).
    birthDate: parseBirthDate(form.birthDate)!.toISOString(),
    email: form.email.trim(),
    phoneNumber: form.phoneNumber.trim(),
    password: form.password,
    address: form.address.trim() || null,
  }
}
