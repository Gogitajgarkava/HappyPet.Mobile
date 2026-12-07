import { router, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import type { AdoptionListing } from '@/api/types'
import { CallButton, Details, primaryPhoto } from '@/components/browse'
import { DetailPage, Hero } from '@/components/detail'
import { Button } from '@/components/ui'

export default function AdoptionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()

  return (
    <DetailPage<AdoptionListing> path={`/api/v1/adoptions/listings/${id}`}>
      {(item) => (
        <>
          <Hero
            photo={primaryPhoto(item.photos)}
            title={item.petName}
            subtitle={[t(`species.${item.species}`), item.breed].filter(Boolean).join(' · ')}
          />
          <Details
            rows={[
              [t('pet.gender'), t(`gender.${item.gender}`)],
              [t('pet.size'), item.size && t(`size.${item.size}`)],
              [t('pet.color'), item.color],
              [t('pet.sterilized'), item.isSterilized ? t('pet.yes') : t('pet.no')],
              [t('listing.city'), item.city],
              [t('listing.fee'), item.adoptionFee ? `${item.adoptionFee} ${item.currency}` : t('listing.free')],
              [t('listing.description'), item.description],
              [t('shelter.title'), item.shelter.organizationName],
            ]}
          />
          <CallButton phone={item.shelter.phoneNumber} />
          <Button
            title={t('shelter.view')}
            onPress={() => router.push({ pathname: '/shelters/[id]', params: { id: String(item.shelterId) } })}
          />
        </>
      )}
    </DetailPage>
  )
}
