import { useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { apiCreate } from '@/api/client'
import type { MarketplaceListing, MarketplaceListingRequest } from '@/api/types'
import { MarketplaceForm } from '@/components/marketplaceForm'

export default function NewListingScreen() {
  const queryClient = useQueryClient()

  async function create(request: MarketplaceListingRequest) {
    const listing = await apiCreate<MarketplaceListing>('/api/v1/marketplace/listings', request)
    void queryClient.invalidateQueries({ queryKey: ['marketplace'] })
    void queryClient.invalidateQueries({ queryKey: ['public'] })
    // Photos are added on the edit screen, which also shows the listing's status.
    router.replace({ pathname: '/marketplace/edit/[id]', params: { id: String(listing.id) } })
  }

  return <MarketplaceForm onSave={create} />
}
