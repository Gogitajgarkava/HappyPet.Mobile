import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router, useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiDelete, apiGet } from '@/api/client'
import type { Pet } from '@/api/types'
import { Notice } from '@/components/form'
import { LostStatus } from '@/components/lostStatus'
import { PetPhotos } from '@/components/photos'
import { PublicProfileSection } from '@/components/publicProfile'
import { ReminderHistory } from '@/components/reminders'
import { Button, DeleteButton, ErrorState, Loading, PetPhoto, styles as ui, useTheme } from '@/components/ui'
import { Vaccinations } from '@/components/vaccinations'
import { errorMessage, formatDate } from '@/i18n'

export default function PetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()

  const pet = useQuery({ queryKey: ['pet', id], queryFn: () => apiGet<Pet>(`/api/v1/pet/${id}`) })
  const queryClient = useQueryClient()
  const remove = useMutation({
    mutationFn: () => apiDelete(`/api/v1/pet/${id}`),
    onSuccess: () => {
      router.dismissTo('/my-pets')
      // Dropped, not refetched: the pet is gone.
      queryClient.removeQueries({ queryKey: ['pet', id] })
      void queryClient.invalidateQueries({ queryKey: ['pets'] })
      void queryClient.invalidateQueries({ queryKey: ['reminders'] })
      void queryClient.invalidateQueries({ queryKey: ['public'] })
    },
  })

  if (pet.isPending) return <Loading />
  if (!pet.data) return <ErrorState error={pet.error} onRetry={() => void pet.refetch()} />

  const data = pet.data
  const card = [ui.card, styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]
  const rows = [
    [t('pet.microchip'), data.microchipNumber || '—'],
    [t('pet.gender'), t(`gender.${data.gender}`)],
    [t('pet.birthDate'), formatDate(data.birthDate)],
    [t('pet.size'), data.size ? t(`size.${data.size}`) : '—'],
    [t('pet.color'), data.color || '—'],
    [t('pet.sterilized'), data.isSterilized ? t('pet.yes') : t('pet.no')],
    [t('pet.marks'), data.distinguishingMarks || '—'],
  ]

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}>
      <PetPhoto url={(data.photos.find((photo) => photo.isPrimary) ?? data.photos[0])?.url} style={styles.photo} />
      <Text style={[styles.name, { color: theme.fg }]}>{data.name}</Text>
      <Text style={{ color: theme.muted }}>
        {[t(`species.${data.species}`), data.breed].filter(Boolean).join(' · ')}
      </Text>
      {data.isDeceased && <Text style={{ color: theme.warning, fontWeight: '700' }}>{t('pets.deceased')}</Text>}

      <LostStatus pet={data} />

      <View style={card}>
        {rows.map(([label, value]) => (
          <View key={label}>
            <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
            <Text style={[styles.value, { color: theme.fg }]}>{value}</Text>
          </View>
        ))}
      </View>

      <Button
        secondary
        title={t('petForm.editTitle')}
        onPress={() => router.push({ pathname: '/pets/edit/[id]', params: { id } })}
      />

      <PetPhotos petId={id} name={data.name} photos={data.photos} />
      <Vaccinations petId={id} canAdd={!data.isDeceased} />
      <ReminderHistory petId={id} />
      <PublicProfileSection petId={id} name={data.name} />

      <DeleteButton
        title={t('petForm.delete')}
        question={t('petForm.deleteQuestion', { name: data.name })}
        busy={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
      {remove.isError && <Notice tone="danger" text={errorMessage(remove.error)} />}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16 },
  name: { fontSize: 26, fontWeight: '800' },
  card: { gap: 10 },
  label: { fontSize: 12 },
  value: { fontSize: 16, fontWeight: '600' },
})
