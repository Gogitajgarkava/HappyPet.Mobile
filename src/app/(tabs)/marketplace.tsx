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

type TypeFilter = 'all' | 'Sale' | 'Giveaway'

export default function MarketplaceScreen() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const filters = useListingFilters()
  const [type, setType] = useState<TypeFilter>('all')
  const active = filters.active || type !== 'all'

  return (
    <View style={{ flex: 1 }}>
      <Intro title={t('intro.marketplace.title')} text={t('intro.marketplace.text')} />
      {user && (
        <View style={{ paddingHorizontal: 16, paddingTop: 12, gap: 8 }}>
          <Button title={t('marketplace.new')} onPress={() => router.push('/marketplace/new')} />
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
      <PagedList<MarketplaceListing>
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
            lines={[[t(`species.${item.species}`), item.breed].filter(Boolean).join(' · '), item.city]}
            onPress={() => router.push({ pathname: '/marketplace/[id]', params: { id: String(item.id) } })}
          />
        )}
      />
    </View>
  )
}
