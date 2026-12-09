import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import type { PagedResult, Photo } from '@/api/types'
import { radius } from '@/theme'
import { Button, EmptyState, ErrorState, Loading, PetPhoto, Pill, styles as ui, useTheme, type IconName, type PillTone } from './ui'

export const primaryPhoto = (photos: Photo[]) => (photos.find((photo) => photo.isPrimary) ?? photos[0])?.url

/**
 * A paged list from the API with pull to refresh and infinite scrolling.
 * `params` are sent as query parameters; empty ones are left out.
 * `header` scrolls away with the list, so filters do not take up the screen.
 */
export function PagedList<T extends { id: number }>({
  queryKey,
  path,
  params = {},
  header,
  showCount,
  columns = 1,
  onRefresh,
  emptyText,
  emptyIcon = 'paw-outline',
  onClearFilters,
  renderItem,
}: {
  queryKey: unknown[]
  path: string
  params?: Record<string, string>
  header?: ReactElement
  showCount?: boolean
  /** Two shows a photo grid. */
  columns?: 1 | 2
  /** For anything in the header that should reload with the list. */
  onRefresh?: () => void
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

  const total = list.data?.pages[0]?.totalCount
  const items = list.data?.pages.flatMap((page) => page.items) ?? []
  // An odd last row gets an empty cell, so its card is as wide as the others instead of stretching.
  const rows: (T | null)[] = columns > 1 && items.length % columns ? [...items, null] : items

  return (
    <FlatList
      numColumns={columns}
      data={rows}
      keyExtractor={(item, position) => (item ? String(item.id) : `spacer-${position}`)}
      contentContainerStyle={[styles.list, { paddingBottom: 16 + insets.bottom }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReached={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage()
      }}
      refreshControl={
        <RefreshControl
          refreshing={list.isRefetching}
          onRefresh={() => {
            void list.refetch()
            onRefresh?.()
          }}
          tintColor={theme.brand}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          {header}
          {showCount && total ? (
            <Text style={[styles.count, { color: theme.muted }]}>{t('found', { total })}</Text>
          ) : null}
        </View>
      }
      ListEmptyComponent={
        list.isPending ? (
          <Loading />
        ) : !list.data ? (
          <ErrorState error={list.error} onRetry={() => void list.refetch()} />
        ) : onClearFilters ? (
          <EmptyState
            icon="search-outline"
            text={t('nothingFound')}
            action={<Button secondary title={t('clearFilters')} onPress={onClearFilters} />}
          />
        ) : (
          <EmptyState icon={emptyIcon} text={emptyText} />
        )
      }
      columnWrapperStyle={columns > 1 ? styles.columns : undefined}
      renderItem={({ item }) => (
        <View style={columns > 1 ? styles.column : styles.item}>{item ? renderItem(item) : null}</View>
      )}
    />
  )
}

/** The web's listing card: framed photo, name and price, short facts, labels. */
export function PhotoCard({
  photo,
  title,
  highlight,
  lines,
  pills = [],
  onPress,
  children,
}: {
  photo?: string
  title: string
  highlight?: string
  lines: (string | null | undefined)[]
  pills?: ({ text: string; tone: PillTone } | false | null | undefined)[]
  onPress?: () => void
  /** Actions under the facts, such as calling the owner. */
  children?: ReactNode
}) {
  const theme = useTheme()
  const labels = pills.filter(Boolean) as { text: string; tone: PillTone }[]
  return (
    <View style={[styles.photoCard, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      >
        <PetPhoto url={photo} style={styles.cover} />
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text numberOfLines={1} style={[styles.name, styles.info, { color: theme.fg }]}>
              {title}
            </Text>
            {highlight ? <Text style={[styles.highlight, { color: theme.fg }]}>{highlight}</Text> : null}
          </View>
          {lines.filter(Boolean).map((line, index) => (
            <Text key={index} style={[styles.line, { color: theme.muted }]}>
              {line}
            </Text>
          ))}
          {labels.length > 0 && (
            <View style={styles.pills}>
              {labels.map((label) => (
                <Pill key={label.text} {...label} />
              ))}
            </View>
          )}
        </View>
      </Pressable>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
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
          {badge ? <Pill text={badge} tone="accent" /> : null}
        </View>
        {onPress ? <Ionicons name="chevron-forward" size={20} color={theme.muted} /> : null}
      </Pressable>
      {children}
    </View>
  )
}

/** Short facts sit two to a row; long text takes the whole width. */
export function Details({ rows }: { rows: [string, string | null | undefined][] }) {
  const theme = useTheme()
  return (
    <View style={[ui.card, styles.facts, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      {rows
        .filter(([, value]) => Boolean(value))
        .map(([label, value]) => (
          <View key={label} style={String(value).length > 18 ? styles.wide : styles.half}>
            <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
            <Text style={[styles.value, { color: theme.fg }]}>{value}</Text>
          </View>
        ))}
    </View>
  )
}

export function CallButton({ phone, accent }: { phone: string | null | undefined; accent?: boolean }) {
  const { t } = useTranslation()
  if (!phone) return null
  return (
    <Button
      accent={accent}
      icon="call"
      title={`${t('call')} ${phone}`}
      onPress={() => void Linking.openURL(`tel:${phone}`)}
    />
  )
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, paddingBottom: 16, gap: 12 },
  header: { gap: 12 },
  count: { paddingHorizontal: 16, fontSize: 13 },
  item: { paddingHorizontal: 16 },
  columns: { paddingHorizontal: 16, gap: 12 },
  // Equal shares of what is left after the gap; minWidth 0 lets long titles wrap instead of widening a column.
  column: { flex: 1, minWidth: 0 },
  card: { gap: 10 },
  photoCard: { borderWidth: 1, borderRadius: radius.soft, padding: 12 },
  cover: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16 },
  body: { paddingTop: 12, paddingHorizontal: 2, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  highlight: { fontSize: 15, fontWeight: '800' },
  line: { fontSize: 14, lineHeight: 20 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  actions: { marginTop: 12 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  thumbnail: { width: 92, height: 92, borderRadius: 16 },
  info: { flex: 1, gap: 3 },
  name: { fontSize: 18, fontWeight: '700' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  half: { width: '50%', paddingRight: 8 },
  wide: { width: '100%' },
  label: { fontSize: 12, marginBottom: 2 },
  value: { fontSize: 15, fontWeight: '600' },
})
