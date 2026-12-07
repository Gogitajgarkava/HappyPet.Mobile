// Mirrors the API responses the app reads.
export type PetSpecies = 'Dog' | 'Cat' | 'Other'
export type PetGender = 'Male' | 'Female' | 'Neutered' | 'Spayed'
export type PetSize = 'Small' | 'Medium' | 'Large'

export interface Session {
  accessToken: string
  email: string
  /** Present because the app identifies itself with X-Client: mobile. */
  refreshToken?: string
}

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
}

export interface PagedResult<T> {
  items: T[]
  page: number
  totalPages: number
}

export interface Pet {
  id: number
  name: string
  species: PetSpecies
  breed: string | null
  microchipNumber: string
  birthDate: string | null
  gender: PetGender
  color: string | null
  distinguishingMarks: string | null
  size: PetSize | null
  isSterilized: boolean
  isLost: boolean
  isDeceased: boolean
  photos: Photo[]
}

export interface Photo {
  url: string
  isPrimary: boolean
}

interface Animal {
  species: PetSpecies
  breed: string | null
  gender: PetGender
  color: string | null
  photos: Photo[]
}

export interface AdoptionListing extends Animal {
  id: number
  shelterId: number
  shelter: { organizationName: string; phoneNumber: string }
  petName: string
  size: PetSize | null
  isSterilized: boolean
  description: string | null
  city: string
  adoptionFee: number | null
  currency: string
  isUrgent: boolean
}

export interface MarketplaceListing extends Animal {
  id: number
  petName: string
  birthDate: string
  size: PetSize | null
  isSterilized: boolean
  isVaccinated: boolean
  listingType: 'Sale' | 'Giveaway'
  price: number | null
  currency: string
  city: string
  contactPhone: string
  description: string | null
}

export interface LostPet extends Animal {
  id: number
  name: string
  distinguishingMarks: string | null
  lastSeenAt: string | null
  lastSeenAddress: string | null
  contactPhone: string | null
}

export interface PublicPet extends Animal {
  name: string
  birthDate: string | null
  distinguishingMarks: string | null
  isLost: boolean
  isDeceased: boolean
  lastSeenAddress: string | null
  contactPhone: string | null
}

export interface Shelter {
  organizationName: string
  description: string | null
  city: string
  address: string | null
  phoneNumber: string
  email: string | null
  website: string | null
}

export interface Vaccination {
  id: number
  vaccineName: string
  disease: string | null
  vaccinatedAt: string
  nextDueAt: string | null
  isOverdue: boolean
}
