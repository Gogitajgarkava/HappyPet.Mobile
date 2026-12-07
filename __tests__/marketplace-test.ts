import type { MarketplaceListing } from '@/api/types'
import { emptyCompleteListing, toCompleteListingRequest, validateCompleteListing } from '@/marketplace/complete'
import { marketplaceFormValues, toMarketplaceRequest, validateMarketplace } from '@/marketplace/form'
import { listingStatus } from '@/marketplace/status'

const valid = {
  ...marketplaceFormValues(),
  petName: 'Bruno',
  birthDate: '01.04.2024',
  price: '150,50',
  city: 'Tbilisi',
  contactPhone: '+995 555 11 22 33',
}

beforeEach(() => jest.useFakeTimers({ now: new Date('2026-12-07T12:00:00Z') }))
afterEach(() => jest.useRealTimers())

describe('listing form', () => {
  test('a complete form has no errors', () => {
    expect(validateMarketplace(valid)).toEqual({})
  })

  test('required fields are reported on an empty form', () => {
    expect(validateMarketplace(marketplaceFormValues())).toEqual({
      petName: 'required',
      birthDate: 'birthRequired',
      price: 'priceRequired',
      city: 'required',
      contactPhone: 'required',
    })
  })

  test.each([
    [{ birthDate: '08.12.2026' }, 'birthDate', 'birthFuture'],
    [{ birthDate: '13.10.2026' }, 'birthDate', 'tooYoung'],
    [{ birthDate: '30.02.2024' }, 'birthDate', 'birthInvalid'],
    [{ price: '0' }, 'price', 'pricePositive'],
    [{ price: 'abc' }, 'price', 'pricePositive'],
    [{ price: '1000001' }, 'price', 'priceTooHigh'],
    [{ listingType: 'Giveaway' as const, price: '5' }, 'price', 'giveawayPrice'],
    [{ contactPhone: 'call me' }, 'contactPhone', 'contactPhone'],
    [{ microchipNumber: '123' }, 'microchipNumber', 'microchip15'],
  ])('%o gives %s: %s', (change, field, code) => {
    expect(validateMarketplace({ ...valid, ...change })).toEqual({ [field]: code })
  })

  test('a pet exactly 56 days old may be listed', () => {
    expect(validateMarketplace({ ...valid, birthDate: '12.10.2026' })).toEqual({})
  })

  test('the request is trimmed, empty text becomes null and a comma price a number', () => {
    expect(toMarketplaceRequest({ ...valid, petName: '  Bruno ', breed: '  ' })).toMatchObject({
      petId: null,
      petName: 'Bruno',
      breed: null,
      size: null,
      price: 150.5,
      birthDate: '2024-04-01T00:00:00.000Z',
    })
  })

  test('a giveaway has no price', () => {
    expect(toMarketplaceRequest({ ...valid, listingType: 'Giveaway', price: '' }).price).toBeNull()
  })

  test('editing keeps the linked pet and the stored birth time', () => {
    const listing = { petId: 7, petName: 'Rex', birthDate: '2024-04-01T09:30:00Z', price: 90 } as MarketplaceListing
    const form = marketplaceFormValues(listing)
    expect(form).toMatchObject({ petName: 'Rex', birthDate: '01.04.2024', price: '90' })
    expect(toMarketplaceRequest(form, listing)).toMatchObject({ petId: 7, birthDate: '2024-04-01T09:30:00Z' })
  })
})

describe('handing a pet over', () => {
  test('needs a name and an 11-digit personal number', () => {
    expect(validateCompleteListing(emptyCompleteListing())).toEqual({
      buyerFullName: 'required',
      buyerPersonalId: 'personalId11',
    })
  })

  test('maps optional blanks to null', () => {
    const form = { ...emptyCompleteListing(), buyerFullName: ' Nino ', buyerPersonalId: '01010101010' }
    expect(validateCompleteListing(form)).toEqual({})
    expect(toCompleteListingRequest(form)).toEqual({
      buyerUserId: null,
      buyerFullName: 'Nino',
      buyerPersonalId: '01010101010',
      buyerPhone: null,
      buyerAddress: null,
      transferredAt: null,
      notes: null,
    })
  })
})

describe('listing status', () => {
  const expiresAt = '2026-12-07T12:00:00Z'

  test('an active listing past its date is expired', () => {
    expect(listingStatus({ status: 'Active', expiresAt })).toBe('Expired')
    expect(listingStatus({ status: 'Active', expiresAt: '2026-12-08T00:00:00Z' })).toBe('Active')
  })

  test.each(['Completed', 'Withdrawn', 'Blocked'] as const)('%s stays as it is', (status) => {
    expect(listingStatus({ status, expiresAt })).toBe(status)
  })
})
