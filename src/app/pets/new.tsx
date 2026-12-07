import { useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { apiCreate } from '@/api/client'
import type { Pet, PetRequest } from '@/api/types'
import { PetForm } from '@/components/petForm'

export default function NewPetScreen() {
  const queryClient = useQueryClient()

  async function create(request: PetRequest) {
    const pet = await apiCreate<Pet>('/api/v1/pet/add-pet', request)
    void queryClient.invalidateQueries({ queryKey: ['pets'] })
    // Replaces the form, so "back" returns to the list. Photos are added on the pet's page.
    router.replace({ pathname: '/pets/[id]', params: { id: String(pet.id) } })
  }

  return <PetForm onSave={create} />
}
