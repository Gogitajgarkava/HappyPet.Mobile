import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import type { Shelter } from '@/api/types'
import { CallButton, Details } from '@/components/browse'
import { DetailPage } from '@/components/detail'

export default function ShelterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()

  return (
    <DetailPage<Shelter> path={`/api/v1/shelters/${id}`}>
      {(item) => (
        <>
          <Details
            rows={[
              [t('shelter.title'), item.organizationName],
              [t('listing.city'), item.city],
              [t('shelter.address'), item.address],
              [t('login.email'), item.email],
              [t('shelter.website'), item.website],
              [t('listing.description'), item.description],
            ]}
          />
          <CallButton phone={item.phoneNumber} />
        </>
      )}
    </DetailPage>
  )
}
