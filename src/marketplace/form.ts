import type {
  ListingType,
  MarketplaceListing,
  MarketplaceListingRequest,
  PetGender,
  PetSize,
  PetSpecies,
} from '@/api/types'
import { dateInput, parseDate, toApiDate } from '@/dates'

export const MARKETPLACE_LIMITS = {
  petName: 50,
  breed: 50,
  color: 50,
  city: 100,
  contactPhone: 20,
  description: 2000,
  price: 10,
  microchipNumber: 15,
}

const MIN_AGE_DAYS = 56
const MAX_PRICE = 1_000_000

export interface MarketplaceFormValues {
  petName: string
  species: PetSpecies
  breed: string
  gender: PetGender
  birthDate: string
  color: string
  /** Empty means the size was not given. */
  size: PetSize | ''
  isSterilized: boolean
  isVaccinated: boolean
  microchipNumber: string
  listingType: ListingType
  price: string
  city: string
  contactPhone: string
  description: string
}

export type MarketplaceFormErrors = Partial<Record<keyof MarketplaceFormValues, string>>

export const marketplaceFormValues = (listing?: MarketplaceListing): MarketplaceFormValues => ({
  petName: listing?.petName ?? '',
  species: listing?.species ?? 'Dog',
  breed: listing?.breed ?? '',
  gender: listing?.gender ?? 'Male',
  birthDate: dateInput(listing?.birthDate),
  color: listing?.color ?? '',
  size: listing?.size ?? '',
  isSterilized: listing?.isSterilized ?? false,
  isVaccinated: listing?.isVaccinated ?? false,
  microchipNumber: listing?.microchipNumber ?? '',
  listingType: listing?.listingType ?? 'Sale',
  price: listing?.price == null ? '' : String(listing.price),
  city: listing?.city ?? '',
  contactPhone: listing?.contactPhone ?? '',
  description: listing?.description ?? '',
})

function birthDateError(value: string) {
  if (!value.trim()) return 'birthRequired'
  const date = parseDate(value)
  if (!date) return 'birthInvalid'
  if (date.getTime() > Date.now()) return 'birthFuture'
  if (date.getTime() > Date.now() - MIN_AGE_DAYS * 24 * 60 * 60 * 1000) return 'tooYoung'
  return undefined
}

/** Values are keys under `validation.` in the translations. */
export function validateMarketplace(form: MarketplaceFormValues): MarketplaceFormErrors {
  const errors: MarketplaceFormErrors = {
    petName: !form.petName.trim() ? 'required' : form.petName.trim().length > MARKETPLACE_LIMITS.petName ? 'max50' : undefined,
    breed: form.breed.trim().length > MARKETPLACE_LIMITS.breed ? 'max50' : undefined,
    color: form.color.trim().length > MARKETPLACE_LIMITS.color ? 'max50' : undefined,
    birthDate: birthDateError(form.birthDate),
    city: !form.city.trim() ? 'required' : form.city.trim().length > MARKETPLACE_LIMITS.city ? 'max100' : undefined,
    contactPhone: !form.contactPhone.trim()
      ? 'required'
      : !/^\+?[0-9\s\-()]{7,20}$/.test(form.contactPhone.trim())
        ? 'contactPhone'
        : undefined,
    description: form.description.trim().length > MARKETPLACE_LIMITS.description ? 'max2000' : undefined,
    microchipNumber: form.microchipNumber.trim() && !/^\d{15}$/.test(form.microchipNumber.trim()) ? 'microchip15' : undefined,
  }

  if (form.listingType === 'Sale') {
    const price = Number(form.price.replace(',', '.'))
    errors.price = !form.price.trim()
      ? 'priceRequired'
      : !Number.isFinite(price) || price <= 0
        ? 'pricePositive'
        : price > MAX_PRICE
          ? 'priceTooHigh'
          : undefined
  } else if (form.price.trim() && Number(form.price.replace(',', '.')) !== 0) {
    errors.price = 'giveawayPrice'
  }

  for (const key of Object.keys(errors) as (keyof MarketplaceFormValues)[]) {
    if (!errors[key]) delete errors[key]
  }
  return errors
}

/** Call only after validation has passed. `listing` is the record being edited. */
export function toMarketplaceRequest(
  form: MarketplaceFormValues,
  listing?: MarketplaceListing,
): MarketplaceListingRequest {
  const optional = (value: string) => value.trim() || null
  return {
    petId: listing?.petId ?? null,
    petName: form.petName.trim(),
    species: form.species,
    breed: optional(form.breed),
    gender: form.gender,
    birthDate: toApiDate(form.birthDate, listing?.birthDate)!,
    color: optional(form.color),
    size: form.size || null,
    isSterilized: form.isSterilized,
    isVaccinated: form.isVaccinated,
    microchipNumber: optional(form.microchipNumber),
    listingType: form.listingType,
    price: form.listingType === 'Sale' ? Number(form.price.replace(',', '.')) : null,
    city: form.city.trim(),
    contactPhone: form.contactPhone.trim(),
    description: optional(form.description),
  }
}
