import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import type { PublicPet } from '@/api/types'
import { CallButton, Details } from '@/components/browse'
import { DetailPage, Hero } from '@/components/detail'
import { formatDate } from '@/i18n'

/** The profile behind a collar QR code. */
export default function PublicPetScreen() {
  const { token } = useLocalSearchParams<{ token: string }>()
  const { t } = useTranslation()

  return (
    <DetailPage<PublicPet> path={`/api/v1/public/pets/${encodeURIComponent(token)}`}>
      {(item) => (
        <>
          <Hero
            photo={(item.photos.find((photo) => photo.isPrimary) ?? item.photos[0])?.url}
            title={item.name}
            subtitle={item.isDeceased ? t('pets.deceased') : item.isLost ? t('pets.lost') : undefined}
          />
          <Details
            rows={[
              [t('listing.kind'), [t(`species.${item.species}`), item.breed].filter(Boolean).join(' · ')],
              [t('pet.gender'), t(`gender.${item.gender}`)],
              [t('pet.birthDate'), item.birthDate && formatDate(item.birthDate)],
              [t('pet.color'), item.color],
              [t('pet.marks'), item.distinguishingMarks],
              [t('lost.address'), item.isLost ? item.lastSeenAddress : null],
            ]}
          />
          <CallButton phone={item.contactPhone} />
        </>
      )}
    </DetailPage>
  )
}
