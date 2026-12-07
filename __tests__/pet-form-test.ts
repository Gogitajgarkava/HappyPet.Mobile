import type { Pet } from '@/api/types'
import { petFormValues, toPetRequest, validatePet } from '@/pets/petForm'

beforeEach(() => jest.useFakeTimers({ now: new Date('2026-12-07T12:00:00Z') }))
afterEach(() => jest.useRealTimers())

test('a new pet needs only a name', () => {
  expect(validatePet(petFormValues())).toEqual({ name: 'required' })
  expect(validatePet({ ...petFormValues(), name: 'Misha' })).toEqual({})
})

test('a registered microchip number cannot be erased, but a pet may have none', () => {
  const form = { ...petFormValues(), name: 'Misha' }
  expect(validatePet(form, { microchipNumber: '' } as Pet)).toEqual({})
  expect(validatePet(form, { microchipNumber: '981000000000001' } as Pet)).toEqual({ microchipNumber: 'microchipRemoved' })
})

test('dates must be real and not in the future', () => {
  const form = { ...petFormValues(), name: 'Misha', birthDate: '08.12.2026', isSterilized: true, sterilizedAt: 'soon' }
  expect(validatePet(form)).toEqual({ birthDate: 'dateFuture', sterilizedAt: 'birthInvalid' })
  // A sterilisation date left over from before is ignored once the answer is "no".
  expect(validatePet({ ...form, birthDate: '', isSterilized: false })).toEqual({})
  expect(toPetRequest({ ...form, birthDate: '', isSterilized: false }).sterilizedAt).toBeNull()
})

test('saving an edit does not mark a lost pet as found', () => {
  const pet = { name: 'Rex', isLost: true, birthDate: '2022-04-01T08:00:00Z' } as Pet
  expect(toPetRequest(petFormValues(pet), pet)).toMatchObject({ isLost: true, birthDate: '2022-04-01T08:00:00Z' })
})
