import Ionicons from '@expo/vector-icons/Ionicons'
import { useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useTranslation } from 'react-i18next'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useAuth } from '@/auth/AuthContext'
import { useTheme } from '@/components/ui'
import { getUnreadCount } from './api'

/** Bell with an unread badge; opens the notifications screen. Hidden when signed out. */
export function NotificationBell() {
  const { t } = useTranslation()
  const theme = useTheme()
  const { status } = useAuth()
  const signedIn = status === 'signedIn'
  const unread = useQuery({
    queryKey: ['inbox', 'unread'],
    queryFn: getUnreadCount,
    enabled: signedIn,
    refetchInterval: 30_000,
  })
  if (!signedIn) return null
  const count = unread.data?.count ?? 0

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={count > 0 ? t('inbox.bellUnread', { count }) : t('inbox.title')}
      onPress={() => router.push('/notifications')}
      style={styles.button}
    >
      <Ionicons name="notifications-outline" size={24} color={theme.fg} />
      {count > 0 && (
        <View style={[styles.badge, { backgroundColor: theme.danger }]}>
          <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
        </View>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  badge: {
    position: 'absolute',
    top: 6,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
})
