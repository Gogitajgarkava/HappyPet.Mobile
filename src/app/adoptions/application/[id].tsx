import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet, apiPostNoBody } from '@/api/client'
import type { AdoptionApplication } from '@/api/types'
import { Details } from '@/components/browse'
import { Notice } from '@/components/form'
import { DeleteButton, ErrorState, Loading, useTheme } from '@/components/ui'
import { errorMessage, formatDate } from '@/i18n'

export default function ApplicationScreen() {
  const { id, sent } = useLocalSearchParams<{ id: string; sent?: string }>()
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const queryClient = useQueryClient()
  const application = useQuery({
    queryKey: ['application', id],
    queryFn: () => apiGet<AdoptionApplication>(`/api/v1/adoptions/applications/${id}`),
  })
  const withdraw = useMutation({
    mutationFn: () => apiPostNoBody<AdoptionApplication>(`/api/v1/adoptions/applications/${id}/withdraw`),
    onSuccess: async (updated) => {
      queryClient.setQueryData(['application', id], updated)
      await queryClient.invalidateQueries({ queryKey: ['applications'] })
    },
  })

  if (application.isPending) return <Loading />
  if (!application.data) {
    return <ErrorState error={application.error} onRetry={() => void application.refetch()} />
  }

  const item = application.data
  const canWithdraw = item.status === 'Pending' || item.status === 'Approved'

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 24 + insets.bottom }]}>
      {sent && <Notice tone="success" text={t('adoption.sent')} />}
      <Text style={[styles.title, { color: theme.fg }]}>{item.petName}</Text>
      <Text style={{ color: theme.muted }}>{item.shelterName}</Text>
      <Details
        rows={[
          [t('application.statusLabel'), t(`application.status.${item.status}`)],
          [t('application.created'), formatDate(item.createdAt)],
          [t('adoption.fullName'), item.fullName],
          [t('adoption.email'), item.email],
          [t('adoption.phone'), item.phone],
          [t('adoption.address'), item.address],
          [t('adoption.message'), item.message],
          [t('application.reviewed'), item.reviewedAt && formatDate(item.reviewedAt)],
          [t('application.decisionNote'), item.decisionNote],
        ]}
      />
      {withdraw.isError && <Notice tone="danger" text={errorMessage(withdraw.error)} />}
      {canWithdraw && (
        <DeleteButton
          title={t('adoption.withdraw')}
          question={t('adoption.withdrawQuestion')}
          confirmTitle={t('adoption.confirmWithdraw')}
          busy={withdraw.isPending}
          onConfirm={() => withdraw.mutate()}
        />
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  title: { fontSize: 26, fontWeight: '800' },
})
