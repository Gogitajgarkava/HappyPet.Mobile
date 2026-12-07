import { router, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import type { AdoptionListing } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { CallButton, Details, primaryPhoto } from '@/components/browse'
import { DetailPage, Hero } from '@/components/detail'
import { Notice } from '@/components/form'
import { Button } from '@/components/ui'

export default function AdoptionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const { user } = useAuth()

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
              [t('application.statusLabel'), t(`adoption.status.${item.status}`)],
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
          {item.status === 'Active' ? (
            user ? (
              <>
                <Button
                  title={t('adoption.apply')}
                  onPress={() => router.push({ pathname: '/adoptions/apply/[id]', params: { id } })}
                />
                <Button
                  secondary
                  title={t('adoption.my')}
                  onPress={() => router.push('/adoptions/my-applications')}
                />
              </>
            ) : (
              <Button title={t('login.submit')} onPress={() => router.push('/login')} />
            )
          ) : (
            <Notice tone="muted" text={t('adoption.notAccepting')} />
          )}
          <Button
            secondary
            title={t('shelter.view')}
            onPress={() => router.push({ pathname: '/shelters/[id]', params: { id: String(item.shelterId) } })}
          />
        </>
      )}
    </DetailPage>
  )
}
