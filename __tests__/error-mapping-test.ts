import { ApiError, API_BASE_URL } from '@/api/client'
import { errorMessage } from '@/i18n'
import { en } from '@/i18n/en'
import { ka } from '@/i18n/ka'
import { serverFieldErrors } from '@/pets/errors'

const error = (code: string, serverMessage?: string, fields?: Record<string, string[]>) =>
  new ApiError(400, code, fields, serverMessage)

describe('errorMessage', () => {
  test('a field message from the API wins', () => {
    expect(errorMessage(error('VALIDATION_ERROR', 'general', { Name: ['Name is too long'] }))).toBe('Name is too long')
  })

  test('the screen wording replaces only the unspecific business-rule code', () => {
    expect(errorMessage(error('BUSINESS_RULE_VIOLATION'), 'Wrong code')).toBe('Wrong code')
    expect(errorMessage(error('LISTING_EXPIRED'), 'Wrong code')).toBe(en.errors.LISTING_EXPIRED)
  })

  test('known codes are translated even when the API answers in Georgian', () => {
    expect(errorMessage(error('APPLICATION_ALREADY_EXISTS', 'ქართული'))).toBe(en.errors.APPLICATION_ALREADY_EXISTS)
    expect(errorMessage(new ApiError(0, 'NETWORK'))).toBe(en.errors.NETWORK.replace('{{url}}', API_BASE_URL))
  })

  test('an unknown code falls back to the server message, then to a general one', () => {
    expect(errorMessage(error('SOMETHING_NEW', 'Explained by the server'))).toBe('Explained by the server')
    expect(errorMessage(error('SOMETHING_NEW'))).toBe(en.errors.unknown)
    expect(errorMessage(new Error('boom'))).toBe(en.errors.unknown)
  })

  test('both languages cover the same error codes', () => {
    expect(Object.keys(ka.errors).sort()).toEqual(Object.keys(en.errors).sort())
  })
})

describe('serverFieldErrors', () => {
  const fields = ['name', 'birthDate'] as const

  test('matches validator and JSON-binding keys to form fields', () => {
    const failed = error('VALIDATION_ERROR', undefined, {
      Name: ['first', 'second'],
      '$.birthDate': ['bad date'],
      Unrelated: ['ignored'],
    })
    expect(serverFieldErrors(failed, fields)).toEqual({ name: 'first', birthDate: 'bad date' })
  })

  test('is empty for other errors', () => {
    expect(serverFieldErrors(new Error('boom'), fields)).toEqual({})
    expect(serverFieldErrors(null, fields)).toEqual({})
  })
})
