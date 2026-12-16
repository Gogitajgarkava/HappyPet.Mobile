import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { EmptyState, ErrorState, Loading, useTheme } from '@/components/ui'
import { getInbox, markAllRead, markRead, type InboxItem } from '@/inbox/api'
import { radius } from '@/theme'

export default function NotificationsScreen() {
  const { t } = useTranslation()
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const queryClient = useQueryClient()

  const list = useQuery({ queryKey: ['inbox', 'list'], queryFn: () => getInbox(1) })
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['inbox'] })
  const readOne = useMutation({ mutationFn: markRead, onSuccess: refresh })
  const readAll = useMutation({ mutationFn: markAllRead, onSuccess: refresh })

  function open(item: InboxItem) {
    if (!item.isRead) readOne.mutate(item.id)
    // Shelters manage applications on the web; applicants can open theirs here.
    if (item.type !== 'AdoptionApplicationReceived' && item.referenceId) {
      router.push({ pathname: '/adoptions/application/[id]', params: { id: String(item.referenceId) } })
    }
  }

  if (list.isLoading) return <Loading />
  if (list.isError) return <ErrorState error={list.error} onRetry={() => void list.refetch()} />

  const items = list.data?.items ?? []
  const hasUnread = items.some((item) => !item.isRead)

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}
      refreshControl={<RefreshControl refreshing={list.isRefetching} onRefresh={() => void list.refetch()} tintColor={theme.brand} />}
      ListHeaderComponent={
        hasUnread ? (
          <Pressable onPress={() => readAll.mutate()} accessibilityRole="button" style={styles.markAll}>
            <Text style={{ color: theme.brand, fontWeight: '700' }}>{t('inbox.markAllRead')}</Text>
          </Pressable>
        ) : undefined
      }
      ListEmptyComponent={<EmptyState icon="notifications-outline" text={t('inbox.empty')} />}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => open(item)}
          style={[
            styles.card,
            { backgroundColor: item.isRead ? theme.surface : theme.brandSubtle, borderColor: theme.line },
          ]}
        >
          <View style={styles.row}>
            {!item.isRead && <View style={[styles.dot, { backgroundColor: theme.brand }]} />}
            <Text style={[styles.title, { color: theme.fg }]}>{item.title}</Text>
          </View>
          <Text style={{ color: theme.muted }}>{item.body}</Text>
          <Text style={[styles.time, { color: theme.muted }]}>{new Date(item.createdAt).toLocaleString()}</Text>
        </Pressable>
      )}
    />
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 10 },
  markAll: { alignSelf: 'flex-end', paddingVertical: 6 },
  card: { borderWidth: 1, borderRadius: radius.card, padding: 14, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  title: { fontSize: 15, fontWeight: '800', flexShrink: 1 },
  time: { fontSize: 11, marginTop: 2 },
})
