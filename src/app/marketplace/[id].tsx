import { useMutation, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { apiDelete } from '@/api/client'
import type { MarketplaceListing } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { CallButton, Details, primaryPhoto } from '@/components/browse'
import { DetailPage, Hero } from '@/components/detail'
import { Notice } from '@/components/form'
import { Button, DeleteButton } from '@/components/ui'
import { errorMessage, formatDate } from '@/i18n'
import { refreshListing } from '@/marketplace/queries'
import { listingStatus } from '@/marketplace/status'

export default function ListingScreen() {
  const { id, completed } = useLocalSearchParams<{ id: string; completed?: string }>()
  const { t } = useTranslation()
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const withdraw = useMutation({
    mutationFn: () => apiDelete(`/api/v1/marketplace/listings/${id}`),
    onSuccess: async () => {
      await refreshListing(queryClient, id)
      router.replace('/marketplace/my')
    },
  })

  return (
    <DetailPage<MarketplaceListing> path={`/api/v1/marketplace/listings/${id}`}>
      {(item) => {
        const mine = user?.id === item.sellerId
        const status = listingStatus(item)
        return (
          <>
            {completed && <Notice tone="success" text={t('marketplace.completed')} />}
            <Hero
              photo={primaryPhoto(item.photos)}
              title={item.petName}
              subtitle={
                item.listingType === 'Sale'
                  ? `${item.price ?? '—'} ${item.currency}`
                  : t('listing.free')
              }
            />
            <Details
              rows={[
                [t('marketplace.statusLabel'), t(`marketplace.status.${status}`)],
                [t('listing.kind'), [t(`species.${item.species}`), item.breed].filter(Boolean).join(' · ')],
                [t('pet.gender'), t(`gender.${item.gender}`)],
                [t('pet.birthDate'), formatDate(item.birthDate)],
                [t('pet.size'), item.size && t(`size.${item.size}`)],
                [t('pet.color'), item.color],
                [t('pet.sterilized'), item.isSterilized ? t('pet.yes') : t('pet.no')],
                [t('listing.vaccinated'), item.isVaccinated ? t('pet.yes') : t('pet.no')],
                [t('listing.city'), item.city],
                [t('marketplace.expires'), formatDate(item.expiresAt)],
                [t('listing.description'), item.description],
              ]}
            />
            {status === 'Active' ? (
              <CallButton phone={item.contactPhone} />
            ) : (
              <Notice tone="muted" text={t('marketplace.inactive')} />
            )}
            {mine && status === 'Active' && (
              <>
                <Button
                  title={t('edit')}
                  onPress={() => router.push({ pathname: '/marketplace/edit/[id]', params: { id } })}
                />
                <Button
                  secondary
                  title={t('marketplace.complete')}
                  onPress={() => router.push({ pathname: '/marketplace/complete/[id]', params: { id } })}
                />
                <DeleteButton
                  title={t('marketplace.withdraw')}
                  question={t('marketplace.withdrawQuestion')}
                  confirmTitle={t('marketplace.confirmWithdraw')}
                  busy={withdraw.isPending}
                  onConfirm={() => withdraw.mutate()}
                />
                {withdraw.isError && <Notice tone="danger" text={errorMessage(withdraw.error)} />}
              </>
            )}
          </>
        )
      }}
    </DetailPage>
  )
}
