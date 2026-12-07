import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { View } from 'react-native'
import type { AdoptionApplication } from '@/api/types'
import { PagedList, PetRow } from '@/components/browse'
import { Intro } from '@/components/ui'
import { formatDate } from '@/i18n'

export default function MyApplicationsScreen() {
  const { t } = useTranslation()

  return (
    <View style={{ flex: 1 }}>
      <Intro title={t('adoption.myTitle')} text={t('adoption.mySubtitle')} />
      <PagedList<AdoptionApplication>
        queryKey={['applications', 'my']}
        path="/api/v1/adoptions/applications/my"
        emptyText={t('adoption.myEmpty')}
        emptyIcon="document-text-outline"
        renderItem={(item) => (
          <PetRow
            title={item.petName}
            lines={[item.shelterName, formatDate(item.createdAt)]}
            badge={t(`application.status.${item.status}`)}
            onPress={() =>
              router.push({ pathname: '/adoptions/application/[id]', params: { id: String(item.id) } })
            }
          />
        )}
      />
    </View>
  )
}
