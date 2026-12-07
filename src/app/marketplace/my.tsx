import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { MarketplaceListing } from '@/api/types'
import { PagedList, PetRow, primaryPhoto } from '@/components/browse'
import { Button, Intro } from '@/components/ui'
import { formatDate } from '@/i18n'

export default function MyListingsScreen() {
  const { t } = useTranslation()

  return (
    <View style={{ flex: 1 }}>
      <Intro title={t('marketplace.myTitle')} text={t('marketplace.mySubtitle')} />
      <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
        <Button title={t('marketplace.new')} onPress={() => router.push('/marketplace/new')} />
      </View>
      <PagedList<MarketplaceListing>
        queryKey={['marketplace', 'my']}
        path="/api/v1/marketplace/my"
        emptyText={t('marketplace.myEmpty')}
        emptyIcon="pricetag-outline"
        renderItem={(item) => {
          const expired = item.status === 'Active' && new Date(item.expiresAt) <= new Date()
          const status = expired ? 'Expired' : item.status
          return (
            <PetRow
              photo={primaryPhoto(item.photos)}
              title={item.petName}
              lines={[
                t(`marketplace.status.${status}`),
                [item.city, formatDate(item.expiresAt)].join(' · '),
                item.listingType === 'Sale' ? `${item.price ?? '—'} ${item.currency}` : t('listing.free'),
              ]}
              badge={status !== 'Active' ? t(`marketplace.status.${status}`) : false}
              onPress={
                status === 'Active' || status === 'Completed'
                  ? () => router.push({ pathname: '/marketplace/[id]', params: { id: String(item.id) } })
                  : undefined
              }
            />
          )
        }}
      />
    </View>
  )
}
