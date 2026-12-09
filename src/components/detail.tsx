import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import type { Photo } from '@/api/types'
import { Gallery } from './gallery'
import { ErrorState, Loading, useTheme } from './ui'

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

export function Hero({ photos, title, subtitle }: { photos: Photo[]; title: string; subtitle?: string }) {
  const theme = useTheme()
  return (
    <>
      <Gallery photos={photos} />
      <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
      {subtitle ? <Text style={{ color: theme.muted }}>{subtitle}</Text> : null}
    </>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 12 },
  title: { fontSize: 28, fontWeight: '800' },
})
