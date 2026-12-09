import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import { petFacts } from '@/pets/facts'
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
      <PagedList<AdoptionListing>
        header={
          <>
            <Intro title={t('intro.adoptions.title')} text={t('intro.adoptions.text')} />
            {user && (
              <View style={{ paddingHorizontal: 16 }}>
                <Button secondary title={t('adoption.my')} onPress={() => router.push('/adoptions/my-applications')} />
              </View>
            )}
            <FilterBar filters={filters} />
          </>
        }
        showCount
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
            highlight={item.adoptionFee ? `${item.adoptionFee} ${item.currency}` : t('listing.free')}
            lines={[petFacts(t, item), [item.shelter.organizationName, item.city].filter(Boolean).join(', ')]}
            pills={[item.isUrgent && { text: t('listing.urgent'), tone: 'accent' }]}
            onPress={() => router.push({ pathname: '/adoptions/[id]', params: { id: String(item.id) } })}
          />
        )}
      />
  )
}
