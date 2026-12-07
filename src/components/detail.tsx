import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import { ErrorState, Loading, PetPhoto, useTheme } from './ui'

/** Loads one record and shows it in a scrolling page. */
export function DetailPage<T>({ path, children }: { path: string; children: (data: T) => ReactNode }) {
  const insets = useSafeAreaInsets()
  const query = useQuery({ queryKey: ['public', path], queryFn: () => apiGet<T>(path) })

  if (query.isPending) return <Loading />
  if (!query.data) return <ErrorState error={query.error} onRetry={() => void query.refetch()} />

  return (
    <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}>
      {children(query.data)}
    </ScrollView>
  )
}

export function Hero({ photo, title, subtitle }: { photo?: string; title: string; subtitle?: string }) {
  const theme = useTheme()
  return (
    <>
      <PetPhoto url={photo} style={styles.photo} />
      <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
      {subtitle ? <Text style={{ color: theme.muted }}>{subtitle}</Text> : null}
    </>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16 },
  title: { fontSize: 26, fontWeight: '800' },
})
