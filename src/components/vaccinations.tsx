import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { apiDelete, apiGet } from '@/api/client'
import type { Vaccination } from '@/api/types'
import { errorMessage, formatDate } from '@/i18n'
import { refreshPet } from '@/pets/queries'
import { Notice } from './form'
import { Button, DeleteButton, styles as ui, useTheme } from './ui'

export const vaccinationsQuery = (petId: string) => ({
  queryKey: ['pet', petId, 'vaccinations'],
  queryFn: () => apiGet<Vaccination[]>(`/api/v1/pet/${petId}/vaccinations`),
})

function Entry({ petId, item }: { petId: string; item: Vaccination }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const queryClient = useQueryClient()
  const remove = useMutation({
    mutationFn: () => apiDelete(`/api/v1/pet/${petId}/vaccinations/${item.id}`),
    onSuccess: () => refreshPet(queryClient, petId),
  })

  return (
    <View style={[ui.card, styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Text style={[styles.name, { color: theme.fg }]}>{item.vaccineName}</Text>
      {item.disease && <Text style={{ color: theme.muted }}>{item.disease}</Text>}
      <Text style={{ color: theme.muted }}>{t('pet.done', { date: formatDate(item.vaccinatedAt) })}</Text>
      {item.nextDueAt && (
        <Text style={{ color: item.isOverdue ? theme.danger : theme.muted }}>
          {t('pet.next', { date: formatDate(item.nextDueAt) })}
          {item.isOverdue ? ` · ${t('pet.overdue')}` : ''}
        </Text>
      )}
      <Button
        secondary
        title={t('edit')}
        accessibilityLabel={t('vaccination.editLabel', { name: item.vaccineName })}
        onPress={() =>
          router.push({
            pathname: '/pets/vaccination/[petId]',
            params: { petId, vaccinationId: String(item.id) },
          })
        }
      />
      <DeleteButton
        title={t('delete')}
        accessibilityLabel={t('vaccination.deleteLabel', { name: item.vaccineName })}
        question={t('vaccination.deleteQuestion', { name: item.vaccineName })}
        busy={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
      {remove.isError && <Notice tone="danger" text={errorMessage(remove.error)} />}
    </View>
  )
}

/** Vaccination history of the user's own pet. A deceased pet gets no new records. */
export function Vaccinations({ petId, canAdd }: { petId: string; canAdd: boolean }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const list = useQuery(vaccinationsQuery(petId))

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.fg }]}>
        {t('pet.vaccinations')}
      </Text>
      {list.isPending && <Text style={{ color: theme.muted }}>{t('loading')}</Text>}
      {list.isError && (
        <>
          <Notice tone="danger" text={errorMessage(list.error)} />
          <Button secondary title={t('retry')} onPress={() => void list.refetch()} />
        </>
      )}
      {list.data?.length === 0 && <Text style={{ color: theme.muted }}>{t('pet.noVaccinations')}</Text>}
      {list.data?.map((item) => <Entry key={item.id} petId={petId} item={item} />)}
      {canAdd && (
        <Button
          title={t('vaccination.add')}
          onPress={() => router.push({ pathname: '/pets/vaccination/[petId]', params: { petId } })}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  section: { gap: 10, marginTop: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  card: { gap: 8 },
  name: { fontSize: 16, fontWeight: '600' },
})
