import { useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { apiGet, apiPut } from '@/api/client'
import type { Pet, PetRequest } from '@/api/types'
import { PetForm } from '@/components/petForm'
import { ErrorState, Loading } from '@/components/ui'
import { refreshPet } from '@/pets/queries'

export default function EditPetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const queryClient = useQueryClient()
  // Saving replaces every field, so the form must not start from an old copy.
  const pet = useQuery({
    queryKey: ['pet', id],
    queryFn: () => apiGet<Pet>(`/api/v1/pet/${id}`),
    refetchOnMount: 'always',
  })

  if (!pet.isFetchedAfterMount) return <Loading />
  if (!pet.data) return <ErrorState error={pet.error} onRetry={() => void pet.refetch()} />

  async function update(request: PetRequest) {
    await apiPut<Pet>(`/api/v1/pet/${id}`, request)
    await refreshPet(queryClient, id)
    router.dismissTo({ pathname: '/pets/[id]', params: { id } })
  }

  return <PetForm pet={pet.data} onSave={update} />
}
