// Mirrors the API responses the app reads.
export type PetSpecies = 'Dog' | 'Cat' | 'Other'
export type PetGender = 'Male' | 'Female' | 'Neutered' | 'Spayed'
export type PetSize = 'Small' | 'Medium' | 'Large'
export type VaccinationType = 'Prophylactic' | 'Mandatory'
export type UserRole = 'User' | 'PetOwner' | 'Veterinarian' | 'Shelter' | 'Admin'
export type ListingType = 'Sale' | 'Giveaway'
export type ListingStatus = 'Active' | 'Completed' | 'Expired' | 'Blocked' | 'Withdrawn'
export type AdoptionApplicationStatus = 'Pending' | 'Approved' | 'Rejected' | 'Withdrawn' | 'Completed'

export interface Session {
  accessToken: string
  email: string
  /** Present because the app identifies itself with X-Client: mobile. */
  refreshToken?: string
}

export interface User {
  id: number
  personalId: string
  firstName: string
  lastName: string
  birthDate: string
  email: string
  phoneNumber: string
  role: UserRole
  isEmailVerified: boolean
  address: string | null
  isActive: boolean
  profileImageUrl: string | null
  createdAt: string
}

/** Body of PUT user/{id}. */
export interface UpdateUserRequest {
  firstName: string
  lastName: string
  phoneNumber: string
  address: string | null
}

export interface PagedResult<T> {
  items: T[]
  page: number
  totalPages: number
  totalCount: number
}

export interface Pet {
  id: number
  ownerId: number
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
  sterilizedAt: string | null
  isLost: boolean
  isDeceased: boolean
  lastSeenAt: string | null
  lastSeenAddress: string | null
  contactPhone: string | null
  photos: PetPhotoItem[]
}

export interface Photo {
  url: string
  isPrimary: boolean
}

/** A photo of the user's own pet. */
export interface PetPhotoItem extends Photo {
  id: number
}

/** Body of POST pet/add-pet and PUT pet/{id}. PUT replaces every field. */
export interface PetRequest {
  name: string
  species: PetSpecies
  breed: string | null
  /** Empty is accepted when creating, but not when updating. */
  microchipNumber: string
  birthDate: string | null
  gender: PetGender
  color: string | null
  distinguishingMarks: string | null
  size: PetSize | null
  isSterilized: boolean
  sterilizedAt: string | null
  isLost: boolean
}

export interface Animal {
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
  petId: number
  petName: string
  size: PetSize | null
  isSterilized: boolean
  description: string | null
  city: string
  adoptionFee: number | null
  currency: string
  isUrgent: boolean
  status: 'Active' | 'Paused' | 'Adopted' | 'Withdrawn'
  publishedAt: string
  closedAt: string | null
  createdAt: string
  updatedAt: string | null
}

export interface MarketplaceListingPhoto extends Photo {
  id: number
  listingId: number
  createdAt: string
}

export interface MarketplaceListing extends Animal {
  id: number
  sellerId: number
  petId: number | null
  petName: string
  birthDate: string
  ageWeeks: number
  size: PetSize | null
  isSterilized: boolean
  isVaccinated: boolean
  microchipNumber: string | null
  listingType: ListingType
  price: number | null
  currency: string
  city: string
  contactPhone: string
  description: string | null
  status: ListingStatus
  expiresAt: string
  completedAt: string | null
  blockedAt: string | null
  blockReason: string | null
  withdrawnAt: string | null
  createdAt: string
  photos: MarketplaceListingPhoto[]
}

/** Body of POST marketplace/listings and PUT marketplace/listings/{id}. */
export interface MarketplaceListingRequest {
  petId: number | null
  petName: string
  species: PetSpecies
  breed: string | null
  gender: PetGender
  birthDate: string
  color: string | null
  size: PetSize | null
  isSterilized: boolean
  isVaccinated: boolean
  microchipNumber: string | null
  listingType: ListingType
  price: number | null
  city: string
  contactPhone: string
  description: string | null
}

export interface CompleteMarketplaceListingRequest {
  buyerUserId: number | null
  buyerFullName: string
  buyerPersonalId: string
  buyerPhone: string | null
  buyerAddress: string | null
  transferredAt: string | null
  notes: string | null
}

export interface OwnershipTransfer {
  id: number
  listingId: number
  petId: number | null
  microchipNumber: string | null
  sellerId: number
  buyerUserId: number | null
  buyerFullName: string
  buyerPersonalId: string
  buyerPhone: string | null
  buyerAddress: string | null
  transferType: 'Sale' | 'Gift'
  price: number | null
  currency: string
  status: 'PendingAirsSync' | 'Synced' | 'Rejected'
  transferredAt: string
  airsSyncedAt: string | null
  airsReference: string | null
  processedByUserId: number | null
  processedAt: string | null
  rejectionReason: string | null
  operatorNotes: string | null
  notes: string | null
  createdAt: string
}

export interface CompleteMarketplaceListingResponse {
  listing: MarketplaceListing
  ownershipTransfer: OwnershipTransfer
}

/** Body of POST adoptions/listings/{id}/applications. */
export interface CreateAdoptionApplicationRequest {
  fullName: string
  email: string
  phone: string
  address: string | null
  message: string | null
}

export interface AdoptionApplication {
  id: number
  listingId: number
  shelterId: number
  shelterName: string
  petId: number
  petName: string
  applicantUserId: number
  applicantFullName: string
  fullName: string
  email: string
  phone: string
  address: string | null
  message: string | null
  status: AdoptionApplicationStatus
  reviewedAt: string | null
  reviewedByUserId: number | null
  decisionNote: string | null
  withdrawnAt: string | null
  createdAt: string
  updatedAt: string | null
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
  petId: number
  petName: string
  vaccineName: string
  disease: string | null
  manufacturer: string | null
  manufacturerCountry: string | null
  immunityYears: number | null
  vaccinationType: VaccinationType | null
  isNextDueOverridden: boolean
  batchNumber: string | null
  certificateNumber: string | null
  vaccinatedAt: string
  nextDueAt: string | null
  isOverdue: boolean
  veterinarianName: string | null
  clinicName: string | null
  notes: string | null
}

/** Body of POST and PUT pet/{id}/vaccinations. PUT replaces every field. */
export type VaccinationRequest = Omit<
  Vaccination,
  'id' | 'petId' | 'petName' | 'isNextDueOverridden' | 'isOverdue'
> & {
  overrideNextDueDate: boolean
}

/** A reminder the server has sent (or tried to send) by email. */
export interface Reminder {
  id: number
  petId: number
  petName: string
  vaccineName: string
  dueAt: string
  status: 'Pending' | 'Sent' | 'Failed' | 'Skipped'
}

/** Body of POST pet/{id}/lost. */
export interface ReportLostRequest {
  lastSeenAt: string
  latitude: number
  longitude: number
  lastSeenAddress: string | null
  contactPhone: string | null
}

export interface PublicProfile {
  petId: number
  isEnabled: boolean
  token: string | null
  publicProfileUrl: string | null
}
