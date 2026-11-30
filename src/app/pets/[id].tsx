import { useQuery } from '@tanstack/react-query'
import { useLocalSearchParams } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import type { Pet, Vaccination } from '@/api/types'
import { ErrorState, Loading, PetPhoto, styles as ui, useTheme } from '@/components/ui'
import { errorMessage, formatDate } from '@/i18n'

export default function PetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()

  const pet = useQuery({ queryKey: ['pet', id], queryFn: () => apiGet<Pet>(`/api/v1/pet/${id}`) })
  const vaccinations = useQuery({
    queryKey: ['pet', id, 'vaccinations'],
    queryFn: () => apiGet<Vaccination[]>(`/api/v1/pet/${id}/vaccinations`),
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
      {(data.isLost || data.isDeceased) && (
        <Text style={{ color: theme.warning, fontWeight: '700' }}>
          {data.isDeceased ? t('pets.deceased') : t('pets.lost')}
        </Text>
      )}

      <View style={card}>
        {rows.map(([label, value]) => (
          <View key={label}>
            <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
            <Text style={[styles.value, { color: theme.fg }]}>{value}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.section, { color: theme.fg }]}>{t('pet.vaccinations')}</Text>
      {vaccinations.isPending && <Text style={{ color: theme.muted }}>{t('loading')}</Text>}
      {vaccinations.isError && <Text style={{ color: theme.danger }}>{errorMessage(vaccinations.error)}</Text>}
      {vaccinations.data?.length === 0 && <Text style={{ color: theme.muted }}>{t('pet.noVaccinations')}</Text>}
      {vaccinations.data?.map((item) => (
        <View key={item.id} style={card}>
          <Text style={[styles.value, { color: theme.fg }]}>{item.vaccineName}</Text>
          {item.disease && <Text style={{ color: theme.muted }}>{item.disease}</Text>}
          <Text style={{ color: theme.muted }}>{t('pet.done', { date: formatDate(item.vaccinatedAt) })}</Text>
          {item.nextDueAt && (
            <Text style={{ color: item.isOverdue ? theme.danger : theme.muted }}>
              {t('pet.next', { date: formatDate(item.nextDueAt) })}
              {item.isOverdue ? ` · ${t('pet.overdue')}` : ''}
            </Text>
          )}
        </View>
      ))}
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
  section: { fontSize: 18, fontWeight: '700', marginTop: 8 },
})
