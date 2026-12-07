import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { LostPet } from '@/api/types'
import { CallButton, PagedList, PetRow, primaryPhoto } from '@/components/browse'
import { Intro } from '@/components/ui'
import { formatDate } from '@/i18n'

export default function LostScreen() {
  const { t } = useTranslation()
  return (
    <View style={{ flex: 1 }}>
      <Intro title={t('intro.lost.title')} text={t('intro.lost.text')} />
      <PagedList<LostPet>
      queryKey={['public', 'lost']}
      path="/api/v1/pet/lost"
      emptyText={t('empty.lost')}
      renderItem={(item) => (
        <PetRow
          photo={primaryPhoto(item.photos)}
          title={item.name}
          lines={[
            [t(`species.${item.species}`), item.breed, item.color].filter(Boolean).join(' · '),
            item.lastSeenAt && t('lost.lastSeen', { date: formatDate(item.lastSeenAt) }),
            item.lastSeenAddress,
            item.distinguishingMarks,
          ]}
        >
          <CallButton phone={item.contactPhone} />
        </PetRow>
      )}
      />
    </View>
  )
}
