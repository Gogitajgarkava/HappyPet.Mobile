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
  photos: { id: number; url: string; isPrimary: boolean }[]
}

export interface Vaccination {
  id: number
  vaccineName: string
  disease: string | null
  vaccinatedAt: string
  nextDueAt: string | null
  isOverdue: boolean
}
