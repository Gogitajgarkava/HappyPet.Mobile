import type { TFunction } from 'i18next'
import type { Animal } from '@/api/types'

/** "Dog, mixed, female" - the one-line summary the web cards use. */
export function petFacts(t: TFunction, pet: Animal) {
  return [t(`species.${pet.species}`), pet.breed, pet.gender && t(`gender.${pet.gender}`)].filter(Boolean).join(', ')
}
