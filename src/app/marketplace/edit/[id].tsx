import { useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { apiGet, apiPut } from '@/api/client'
import type { MarketplaceListing, MarketplaceListingRequest } from '@/api/types'
import { FormScreen, Notice } from '@/components/form'
import { MarketplaceForm } from '@/components/marketplaceForm'
import { ErrorState, Loading } from '@/components/ui'
import { refreshListing } from '@/marketplace/queries'
import { listingStatus } from '@/marketplace/status'

export default function EditListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const queryClient = useQueryClient()
  const { t } = useTranslation()
  // Saving replaces every field, so the form must not start from an old copy:
  // nothing is cached, and a failed load shows the error instead of stale data.
  const listing = useQuery({
    queryKey: ['listing', id, 'edit'],
    queryFn: () => apiGet<MarketplaceListing>(`/api/v1/marketplace/listings/${id}`),
    gcTime: 0,
  })

  if (listing.isPending) return <Loading />
  if (!listing.data) return <ErrorState error={listing.error} onRetry={() => void listing.refetch()} />
  if (listingStatus(listing.data) !== 'Active') {
    return (
      <FormScreen title={t('marketplace.editTitle')} subtitle={t('marketplace.editSubtitle')}>
        <Notice tone="danger" text={t('marketplace.inactive')} />
      </FormScreen>
    )
  }

  async function update(request: MarketplaceListingRequest) {
    await apiPut<MarketplaceListing>(`/api/v1/marketplace/listings/${id}`, request)
    await refreshListing(queryClient, id)
    router.dismissTo({ pathname: '/marketplace/[id]', params: { id } })
  }

  return <MarketplaceForm listing={listing.data} onSave={update} />
}
