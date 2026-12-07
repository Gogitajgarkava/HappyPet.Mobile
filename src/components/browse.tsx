import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import type { PagedResult, Photo } from '@/api/types'
import { Button, EmptyState, ErrorState, Loading, PetPhoto, styles as ui, useTheme, type IconName } from './ui'

export const primaryPhoto = (photos: Photo[]) => (photos.find((photo) => photo.isPrimary) ?? photos[0])?.url

/**
 * A paged list from the API with pull to refresh and infinite scrolling.
 * `params` are sent as query parameters; empty ones are left out.
 */
export function PagedList<T extends { id: number }>({
  queryKey,
  path,
  params = {},
  emptyText,
  emptyIcon = 'paw-outline',
  onClearFilters,
  renderItem,
}: {
  queryKey: unknown[]
  path: string
  params?: Record<string, string>
  emptyText: string
  emptyIcon?: IconName
  /** Given when filters are active, so an empty result can offer to reset them. */
  onClearFilters?: () => void
  renderItem: (item: T) => ReactNode
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const filters = Object.entries(params)
    .filter(([, value]) => value)
    .map(([key, value]) => `&${key}=${encodeURIComponent(value)}`)
    .join('')

  const list = useInfiniteQuery({
    queryKey: [...queryKey, filters],
    queryFn: ({ pageParam }) => apiGet<PagedResult<T>>(`${path}?page=${pageParam}&pageSize=20${filters}`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    // Keeps the current results on screen while a new filter loads.
    placeholderData: keepPreviousData,
  })

  if (list.isPending) return <Loading />
  if (!list.data) return <ErrorState error={list.error} onRetry={() => void list.refetch()} />

  return (
    <FlatList
      data={list.data.pages.flatMap((page) => page.items)}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={[styles.list, { paddingBottom: 16 + insets.bottom }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReached={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage()
      }}
      refreshControl={
        <RefreshControl refreshing={list.isRefetching} onRefresh={() => void list.refetch()} tintColor={theme.brand} />
      }
      ListEmptyComponent={
        onClearFilters ? (
          <EmptyState
            icon="search-outline"
            text={t('nothingFound')}
            action={<Button secondary title={t('clearFilters')} onPress={onClearFilters} />}
          />
        ) : (
          <EmptyState icon={emptyIcon} text={emptyText} />
        )
      }
      renderItem={({ item }) => <>{renderItem(item)}</>}
    />
  )
}

function Badge({ text }: { text: string }) {
  const theme = useTheme()
  return <Text style={[styles.badge, { color: theme.warning, backgroundColor: theme.warningBg }]}>{text}</Text>
}

/** Large photo card for public listings. */
export function PhotoCard({
  photo,
  title,
  highlight,
  lines,
  badge,
  onPress,
}: {
  photo?: string
  title: string
  highlight?: string
  lines: (string | null | undefined)[]
  badge?: string | false
  onPress: () => void
}) {
  const theme = useTheme()
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.photoCard,
        { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <PetPhoto url={photo} style={styles.cover} />
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={[styles.name, styles.info, { color: theme.fg }]}>{title}</Text>
          {highlight ? <Text style={[styles.highlight, { color: theme.brand }]}>{highlight}</Text> : null}
        </View>
        {lines.filter(Boolean).map((line, index) => (
          <Text key={index} style={{ color: theme.muted }}>
            {line}
          </Text>
        ))}
        {badge ? <Badge text={badge} /> : null}
      </View>
    </Pressable>
  )
}

export function PetRow({
  photo,
  title,
  lines,
  badge,
  onPress,
  children,
}: {
  photo?: string
  title: string
  lines: (string | null | undefined)[]
  badge?: string | false
  onPress?: () => void
  children?: ReactNode
}) {
  const theme = useTheme()
  return (
    <View style={[ui.card, styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
      >
        <PetPhoto url={photo} style={styles.thumbnail} />
        <View style={styles.info}>
          <Text style={[styles.name, { color: theme.fg }]}>{title}</Text>
          {lines.filter(Boolean).map((line, index) => (
            <Text key={index} style={{ color: theme.muted }}>
              {line}
            </Text>
          ))}
          {badge ? <Badge text={badge} /> : null}
        </View>
      </Pressable>
      {children}
    </View>
  )
}

export function Details({ rows }: { rows: [string, string | null | undefined][] }) {
  const theme = useTheme()
  return (
    <View style={[ui.card, styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {rows
        .filter(([, value]) => Boolean(value))
        .map(([label, value]) => (
          <View key={label}>
            <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
            <Text style={[styles.value, { color: theme.fg }]}>{value}</Text>
          </View>
        ))}
    </View>
  )
}

export function CallButton({ phone }: { phone: string | null | undefined }) {
  const { t } = useTranslation()
  if (!phone) return null
  return <Button title={`${t('call')} ${phone}`} onPress={() => void Linking.openURL(`tel:${phone}`)} />
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: 16, gap: 12 },
  card: { gap: 10 },
  photoCard: { borderWidth: 1, borderRadius: 24, padding: 12 },
  cover: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16 },
  body: { paddingTop: 12, paddingHorizontal: 2, gap: 2 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  highlight: { fontSize: 16, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  thumbnail: { width: 72, height: 72, borderRadius: 12 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 18, fontWeight: '700' },
  label: { fontSize: 12 },
  value: { fontSize: 16, fontWeight: '600' },
  badge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    fontWeight: '700',
    fontSize: 12,
  },
})
