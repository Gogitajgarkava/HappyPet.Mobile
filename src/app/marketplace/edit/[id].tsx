import { useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { apiGet, apiPut } from '@/api/client'
import type { MarketplaceListing, MarketplaceListingRequest } from '@/api/types'
import { MarketplaceForm } from '@/components/marketplaceForm'
import { ErrorState, Loading } from '@/components/ui'
import { refreshListing } from '@/marketplace/queries'

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const queryClient = useQueryClient()
  // Saving replaces every field, so the form must not start from an old copy.
  const listing = useQuery({
    queryKey: ['listing', id],
    queryFn: () => apiGet<MarketplaceListing>(`/api/v1/marketplace/listings/${id}`),
    refetchOnMount: 'always',
  })

  if (!listing.isFetchedAfterMount) return <Loading />
  if (!listing.data) return <ErrorState error={listing.error} onRetry={() => void listing.refetch()} />

  async function update(request: MarketplaceListingRequest) {
    await apiPut<MarketplaceListing>(`/api/v1/marketplace/listings/${id}`, request)
    await refreshListing(queryClient, id)
    router.dismissTo({ pathname: '/marketplace/[id]', params: { id } })
  }

  return <MarketplaceForm listing={listing.data} onSave={update} />
}
