import { router } from 'expo-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { MarketplaceListing } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { PagedList, PhotoCard, primaryPhoto } from '@/components/browse'
import { ChipRow } from '@/components/controls'
import { FilterBar, useListingFilters } from '@/components/filters'
import { Button, Intro } from '@/components/ui'
import { petFacts } from '@/pets/facts'

type TypeFilter = 'all' | 'Sale' | 'Giveaway'

export default function MarketplaceScreen() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const filters = useListingFilters()
  const [type, setType] = useState<TypeFilter>('all')
  const active = filters.active || type !== 'all'

  return (
      <PagedList<MarketplaceListing>
        header={
          <>
            <Intro title={t('intro.marketplace.title')} text={t('intro.marketplace.text')} />
            {user && (
              <View style={{ paddingHorizontal: 16, gap: 8 }}>
                <Button icon="add" title={t('marketplace.new')} onPress={() => router.push('/marketplace/new')} />
                <Button secondary title={t('marketplace.my')} onPress={() => router.push('/marketplace/my')} />
              </View>
            )}
            <FilterBar filters={filters}>
              <ChipRow<TypeFilter>
                value={type}
                onChange={setType}
                options={[
                  { value: 'all', label: t('all') },
                  { value: 'Sale', label: t('listing.sale') },
                  { value: 'Giveaway', label: t('listing.free') },
                ]}
              />
            </FilterBar>
          </>
        }
        showCount
        queryKey={['public', 'marketplace']}
        path="/api/v1/marketplace/listings"
        params={{ ...filters.params, listingType: type === 'all' ? '' : type }}
        emptyText={t('empty.marketplace')}
        emptyIcon="pricetag-outline"
        onClearFilters={
          active
            ? () => {
                filters.clear()
                setType('all')
              }
            : undefined
        }
        renderItem={(item) => (
          <PhotoCard
            photo={primaryPhoto(item.photos)}
            title={item.petName}
            highlight={item.listingType === 'Sale' ? `${item.price ?? '—'} ${item.currency}` : t('listing.free')}
            lines={[petFacts(t, item), item.city]}
            pills={[
              item.listingType === 'Sale'
                ? { text: t('listing.sale'), tone: 'brand' }
                : { text: t('listing.free'), tone: 'brand' },
            ]}
            onPress={() => router.push({ pathname: '/marketplace/[id]', params: { id: String(item.id) } })}
          />
        )}
      />
  )
}
