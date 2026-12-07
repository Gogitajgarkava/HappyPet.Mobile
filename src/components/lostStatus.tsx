import { useMutation, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { StyleSheet, Text, View } from 'react-native'
import { apiCreate } from '@/api/client'
import type { Pet } from '@/api/types'
import { localDateTime } from '@/dates'
import { errorMessage } from '@/i18n'
import { refreshPet } from '@/pets/queries'
import { Notice } from './form'
import { Button, styles as ui, useTheme } from './ui'

/** On the owner's pet page: the lost report with "found", or the way to make one. */
export function LostStatus({ pet }: { pet: Pet }) {
  const { t } = useTranslation()
  const theme = useTheme()
  const queryClient = useQueryClient()
  const id = String(pet.id)
  const found = useMutation({
    mutationFn: () => apiCreate(`/api/v1/pet/${id}/found`, {}),
    onSuccess: () => refreshPet(queryClient, id),
  })

  if (pet.isDeceased) return null
  if (!pet.isLost) {
    return (
      <Button
        danger
        title={t('lostPet.report')}
        onPress={() => router.push({ pathname: '/pets/lost/[id]', params: { id } })}
      />
    )
  }

  return (
    <View style={[ui.card, styles.card, { backgroundColor: theme.warningBg, borderColor: theme.warning }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.warning }]}>
        {t('lostPet.banner')}
      </Text>
      {pet.lastSeenAt && (
        <Text style={{ color: theme.fg }}>{t('lost.lastSeen', { date: localDateTime(new Date(pet.lastSeenAt)) })}</Text>
      )}
      {pet.lastSeenAddress && <Text style={{ color: theme.fg }}>{pet.lastSeenAddress}</Text>}
      {pet.contactPhone && <Text style={{ color: theme.fg }}>{pet.contactPhone}</Text>}
      <Button title={t('lostPet.found')} busy={found.isPending} onPress={() => found.mutate()} />
      {found.isError && <Notice tone="danger" text={errorMessage(found.error)} />}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  title: { fontSize: 18, fontWeight: '800' },
})
