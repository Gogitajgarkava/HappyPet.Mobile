import { useInfiniteQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { apiGet } from '@/api/client'
import type { PagedResult, Pet } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { Button, ErrorState, Loading, PetPhoto, styles as ui, useTheme } from '@/components/ui'

export default function PetsScreen() {
  const { user, logout } = useAuth()
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()

  const pets = useInfiniteQuery({
    queryKey: ['pets', user?.id],
    queryFn: ({ pageParam }) =>
      apiGet<PagedResult<Pet>>(`/api/v1/pet/owner/${user!.id}?page=${pageParam}&pageSize=20`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
    enabled: user !== null,
  })

  if (pets.isPending) return <Loading />
  if (!pets.data) return <ErrorState error={pets.error} onRetry={() => void pets.refetch()} />

  return (
    <FlatList
      data={pets.data.pages.flatMap((page) => page.items)}
      keyExtractor={(pet) => String(pet.id)}
      contentContainerStyle={[styles.list, { paddingBottom: 16 + insets.bottom }]}
      onEndReached={() => {
        if (pets.hasNextPage && !pets.isFetchingNextPage) void pets.fetchNextPage()
      }}
      refreshControl={
        <RefreshControl refreshing={pets.isRefetching} onRefresh={() => void pets.refetch()} tintColor={theme.brand} />
      }
      ListEmptyComponent={<Text style={[ui.message, { color: theme.muted }]}>{t('pets.empty')}</Text>}
      ListFooterComponent={<Button title={t('pets.logout')} onPress={() => void logout()} />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/pets/[id]', params: { id: String(item.id) } })}
          style={({ pressed }) => [
            ui.card,
            styles.row,
            { backgroundColor: theme.surface, borderColor: theme.line, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <PetPhoto url={(item.photos.find((photo) => photo.isPrimary) ?? item.photos[0])?.url} style={styles.photo} />
          <View style={styles.info}>
            <Text style={[styles.name, { color: theme.fg }]}>{item.name}</Text>
            <Text style={{ color: theme.muted }}>
              {[t(`species.${item.species}`), item.breed].filter(Boolean).join(' · ')}
            </Text>
            {(item.isLost || item.isDeceased) && (
              <Text style={[styles.badge, { color: theme.warning, backgroundColor: theme.warningBg }]}>
                {item.isDeceased ? t('pets.deceased') : t('pets.lost')}
              </Text>
            )}
          </View>
        </Pressable>
      )}
    />
  )
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  photo: { width: 64, height: 64, borderRadius: 12 },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 18, fontWeight: '700' },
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
