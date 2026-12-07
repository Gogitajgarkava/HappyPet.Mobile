import { adoptionApplicationFormValues, toAdoptionApplicationRequest, validateAdoptionApplication } from '@/adoption/form'
import type { User } from '@/api/types'
import { emptyRegistration, toRequest, validateRegistration } from '@/auth/registration'
import { profileFormValues, toUpdateUserRequest, validateProfile } from '@/profile/form'

const user = {
  firstName: 'Nino',
  lastName: 'Beridze',
  email: 'nino@example.test',
  phoneNumber: '+995555111222',
  address: null,
} as User

beforeEach(() => jest.useFakeTimers({ now: new Date('2026-12-07T12:00:00Z') }))
afterEach(() => jest.useRealTimers())

describe('adoption application', () => {
  test('starts from the signed-in user', () => {
    const form = adoptionApplicationFormValues(user)
    expect(form).toEqual({
      fullName: 'Nino Beridze',
      email: 'nino@example.test',
      phone: '+995555111222',
      address: '',
      message: '',
    })
    expect(validateAdoptionApplication(form)).toEqual({})
    expect(toAdoptionApplicationRequest(form)).toMatchObject({ address: null, message: null })
  })

  test('reports missing and malformed fields', () => {
    expect(validateAdoptionApplication(adoptionApplicationFormValues(null))).toEqual({
      fullName: 'required',
      email: 'required',
      phone: 'required',
    })
    const bad = { fullName: 'x'.repeat(101), email: 'nino@', phone: '12', address: 'a'.repeat(301), message: 'm'.repeat(2001) }
    expect(validateAdoptionApplication(bad)).toEqual({
      fullName: 'max100',
      email: 'emailInvalid',
      phone: 'contactPhone',
      address: 'max300',
      message: 'max2000',
    })
  })
})

describe('profile', () => {
  test('round-trips the user and trims what is sent', () => {
    const form = { ...profileFormValues(user), firstName: ' Nino ', address: '  ' }
    expect(validateProfile(form)).toEqual({})
    expect(toUpdateUserRequest(form)).toEqual({
      firstName: 'Nino',
      lastName: 'Beridze',
      phoneNumber: '+995555111222',
      address: null,
    })
  })

  test('checks name length, phone and address', () => {
    expect(validateProfile({ firstName: 'N', lastName: '', phoneNumber: 'abc', address: 'a'.repeat(201) })).toEqual({
      firstName: 'min2',
      lastName: 'required',
      phoneNumber: 'contactPhone',
      address: 'max200',
    })
  })
})

describe('registration', () => {
  const valid = {
    ...emptyRegistration,
    personalId: '01010101010',
    firstName: 'Nino',
    lastName: 'Beridze',
    birthDate: '15.05.1995',
    email: ' nino@example.test ',
    phoneNumber: '+995555111222',
    password: 'secret1',
    confirmPassword: 'secret1',
  }

  test('accepts a complete form and sends the birth date as that day in UTC', () => {
    expect(validateRegistration(valid)).toEqual({})
    expect(toRequest(valid)).toEqual({
      personalId: '01010101010',
      firstName: 'Nino',
      lastName: 'Beridze',
      birthDate: '1995-05-15T00:00:00.000Z',
      email: 'nino@example.test',
      phoneNumber: '+995555111222',
      password: 'secret1',
      address: null,
    })
  })

  test.each([
    [{ personalId: '123' }, 'personalId', 'personalId11'],
    [{ birthDate: '' }, 'birthDate', 'birthRequired'],
    [{ birthDate: '01.01.1900' }, 'birthDate', 'birthInvalid'],
    [{ birthDate: '08.12.2026' }, 'birthDate', 'birthFuture'],
    [{ email: 'nino' }, 'email', 'emailInvalid'],
    [{ phoneNumber: '+995322000000' }, 'phoneNumber', 'phoneFormat'],
    [{ confirmPassword: 'other12' }, 'confirmPassword', 'passwordMismatch'],
    [{ confirmPassword: '' }, 'confirmPassword', 'confirmRequired'],
  ])('%o gives %s: %s', (change, field, code) => {
    expect(validateRegistration({ ...valid, ...change })).toEqual({ [field]: code })
  })
})
