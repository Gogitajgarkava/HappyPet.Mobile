import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { RefreshControl, ScrollView, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { DueVaccinations, PhoneReminders, ReminderHistory } from '@/components/reminders'
import { useTheme } from '@/components/ui'

export default function RemindersScreen() {
  const theme = useTheme()
  const insets = useSafeAreaInsets()
  const queryClient = useQueryClient()
  const [refreshing, setRefreshing] = useState(false)

  const refresh = () => {
    setRefreshing(true)
    void queryClient.invalidateQueries({ queryKey: ['reminders'] }).finally(() => setRefreshing(false))
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.content, { paddingBottom: 16 + insets.bottom }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={theme.brand} />}
    >
      <PhoneReminders />
      <DueVaccinations />
      <ReminderHistory />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
})
