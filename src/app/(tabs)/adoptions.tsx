import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { AdoptionListing } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { PagedList, PhotoCard, primaryPhoto } from '@/components/browse'
import { FilterBar, useListingFilters } from '@/components/filters'
import { Button, Intro } from '@/components/ui'

export default function AdoptionsScreen() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const filters = useListingFilters()
  return (
    <View style={{ flex: 1 }}>
      <Intro title={t('intro.adoptions.title')} text={t('intro.adoptions.text')} />
      {user && (
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <Button secondary title={t('adoption.my')} onPress={() => router.push('/adoptions/my-applications')} />
        </View>
      )}
      <FilterBar filters={filters} />
      <PagedList<AdoptionListing>
        queryKey={['public', 'adoptions']}
        path="/api/v1/adoptions/listings"
        params={filters.params}
        emptyText={t('empty.adoptions')}
        emptyIcon="heart-outline"
        onClearFilters={filters.active ? filters.clear : undefined}
        renderItem={(item) => (
          <PhotoCard
            photo={primaryPhoto(item.photos)}
            title={item.petName}
            lines={[[t(`species.${item.species}`), item.breed].filter(Boolean).join(' · '), item.city]}
            badge={item.isUrgent && t('listing.urgent')}
            onPress={() => router.push({ pathname: '/adoptions/[id]', params: { id: String(item.id) } })}
          />
        )}
      />
    </View>
  )
}
