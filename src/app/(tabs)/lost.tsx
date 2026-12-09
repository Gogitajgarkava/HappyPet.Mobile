import { useTranslation } from 'react-i18next'
import type { LostPet } from '@/api/types'
import { CallButton, PagedList, PhotoCard, primaryPhoto } from '@/components/browse'
import { Intro } from '@/components/ui'
import { formatDate } from '@/i18n'

export default function LostScreen() {
  const { t } = useTranslation()
  return (
    <PagedList<LostPet>
      header={<Intro title={t('intro.lost.title')} text={t('intro.lost.text')} />}
      showCount
      queryKey={['public', 'lost']}
      path="/api/v1/pet/lost"
      emptyText={t('empty.lost')}
      renderItem={(item) => (
        <PhotoCard
          photo={primaryPhoto(item.photos)}
          title={item.name}
          lines={[
            [t(`species.${item.species}`), item.breed, item.color].filter(Boolean).join(', '),
            item.lastSeenAddress,
            item.lastSeenAt && t('lost.lastSeen', { date: formatDate(item.lastSeenAt) }),
            item.distinguishingMarks,
          ]}
        >
          <CallButton accent phone={item.contactPhone} />
        </PhotoCard>
      )}
    />
  )
}
