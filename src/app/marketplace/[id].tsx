import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import type { MarketplaceListing } from '@/api/types'
import { CallButton, Details, primaryPhoto } from '@/components/browse'
import { DetailPage, Hero } from '@/components/detail'
import { formatDate } from '@/i18n'

export default function ListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()

  return (
    <DetailPage<MarketplaceListing> path={`/api/v1/marketplace/listings/${id}`}>
      {(item) => (
        <>
          <Hero
            photo={primaryPhoto(item.photos)}
            title={item.petName}
            subtitle={item.listingType === 'Sale' ? `${item.price ?? '—'} ${item.currency}` : t('listing.free')}
          />
          <Details
            rows={[
              [t('listing.kind'), [t(`species.${item.species}`), item.breed].filter(Boolean).join(' · ')],
              [t('pet.gender'), t(`gender.${item.gender}`)],
              [t('pet.birthDate'), formatDate(item.birthDate)],
              [t('pet.size'), item.size && t(`size.${item.size}`)],
              [t('pet.color'), item.color],
              [t('pet.sterilized'), item.isSterilized ? t('pet.yes') : t('pet.no')],
              [t('listing.vaccinated'), item.isVaccinated ? t('pet.yes') : t('pet.no')],
              [t('listing.city'), item.city],
              [t('listing.description'), item.description],
            ]}
          />
          <CallButton phone={item.contactPhone} />
        </>
      )}
    </DetailPage>
  )
}
