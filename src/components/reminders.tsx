import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native'
import { apiGet } from '@/api/client'
import type { PagedResult, Reminder, Vaccination } from '@/api/types'
import { errorMessage, formatDate } from '@/i18n'
import { useNotifications } from '@/notifications/NotificationsContext'
import { Notice } from './form'
import { Button, styles as ui, useTheme } from './ui'

const DUE_DAYS = 30

function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme()
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.fg }]}>
        {title}
      </Text>
      {children}
    </View>
  )
}

/** Loading, failure with retry, and empty, for either list. */
function State({
  query,
  empty,
}: {
  query: { isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown }
  empty: string | false
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  if (query.isPending) return <Text style={{ color: theme.muted }}>{t('loading')}</Text>
  if (query.isError) {
    return (
      <>
        <Notice tone="danger" text={errorMessage(query.error)} />
        <Button secondary title={t('retry')} onPress={() => void query.refetch()} />
      </>
    )
  }
  return empty ? <Text style={{ color: theme.muted }}>{empty}</Text> : null
}

function Card({
  petName,
  vaccineName,
  dueAt,
  status,
  overdue,
  onPress,
}: {
  petName: string
  vaccineName: string
  dueAt: string | null
  status: string
  overdue: boolean
  onPress?: () => void
}) {
  const { t } = useTranslation()
  const theme = useTheme()
  const due = t('reminders.due', { date: formatDate(dueAt) })
  return (
    <Pressable
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[vaccineName, petName, due, status, overdue && t('pet.overdue')].filter(Boolean).join(', ')}
      disabled={!onPress}
      onPress={onPress}
      style={[ui.card, styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}
    >
      <Text style={[styles.name, { color: theme.fg }]}>{vaccineName}</Text>
      <Text style={{ color: theme.muted }}>{petName}</Text>
      <Text style={{ color: overdue ? theme.danger : theme.muted }}>
        {due}
        {overdue ? ` · ${t('pet.overdue')}` : ''}
      </Text>
      <Text style={{ color: theme.muted }}>{status}</Text>
    </Pressable>
  )
}

/** Vaccinations due soon or already overdue, across all of the user's pets. */
export function DueVaccinations() {
  const { t } = useTranslation()
  const query = useQuery({
    queryKey: ['reminders', 'due'],
    queryFn: () => apiGet<Vaccination[]>(`/api/v1/pet/vaccinations/due?daysAhead=${DUE_DAYS}`),
  })

  return (
    <Section title={t('reminders.dueTitle', { days: DUE_DAYS })}>
      <State query={query} empty={query.data?.length === 0 && t('reminders.noDue')} />
      {query.data?.map((item) => (
        <Card
          key={item.id}
          petName={item.petName}
          vaccineName={item.vaccineName}
          dueAt={item.nextDueAt}
          status={t(item.isOverdue ? 'reminders.needed' : 'reminders.upcoming')}
          overdue={item.isOverdue}
          onPress={() => router.push({ pathname: '/pets/[id]', params: { id: String(item.petId) } })}
        />
      ))}
    </Section>
  )
}

/** The reminders the server has sent: for one pet, or for all of the user's pets. */
export function ReminderHistory({ petId }: { petId?: string }) {
  const { t } = useTranslation()
  const path = petId ? `/api/v1/pet/${petId}/reminders` : '/api/v1/reminders'
  const query = useInfiniteQuery({
    queryKey: ['reminders', 'sent', petId ?? 'mine'],
    queryFn: ({ pageParam }) => apiGet<PagedResult<Reminder>>(`${path}?page=${pageParam}&pageSize=20`),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.totalPages ? last.page + 1 : undefined),
  })
  const items = query.data?.pages.flatMap((page) => page.items) ?? []
  // The API compares whole UTC days.
  const today = new Date().toISOString().slice(0, 10)

  return (
    <Section title={t('reminders.sentTitle')}>
      <State query={query} empty={!!query.data && items.length === 0 && t('reminders.noSent')} />
      {items.map((item) => (
        <Card
          key={item.id}
          petName={item.petName}
          vaccineName={item.vaccineName}
          dueAt={item.dueAt}
          status={t(`reminders.status.${item.status}`)}
          overdue={item.dueAt.slice(0, 10) < today}
        />
      ))}
      {query.hasNextPage && (
        <Button
          secondary
          title={t('reminders.more')}
          busy={query.isFetchingNextPage}
          onPress={() => void query.fetchNextPage()}
        />
      )}
    </Section>
  )
}

/** Turns on-phone reminders on and off, and says what is scheduled. */
export function PhoneReminders() {
  const { t } = useTranslation()
  const theme = useTheme()
  const notifications = useNotifications()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const toggle = (action: () => Promise<void>) => {
    setBusy(true)
    setFailed(false)
    void action()
      .catch(() => setFailed(true))
      .finally(() => setBusy(false))
  }

  const text = { color: theme.muted }
  return (
    <Section title={t('notifications.heading')}>
      {!notifications.supported ? (
        <Text style={text}>{t('notifications.unsupported')}</Text>
      ) : (
        <>
          <Text style={text}>{t('notifications.explanation')}</Text>
          {notifications.active ? (
            <>
              <Notice
                tone="success"
                text={
                  notifications.scheduled.length
                    ? t('notifications.scheduled', {
                        total: notifications.scheduled.length,
                        date: formatDate(notifications.scheduled[0].toISOString()),
                      })
                    : t(notifications.loading ? 'loading' : 'notifications.none')
                }
              />
              <Button secondary title={t('notifications.disable')} busy={busy} onPress={() => toggle(notifications.disable)} />
            </>
          ) : (
            <Button title={t('notifications.enable')} busy={busy} onPress={() => toggle(notifications.enable)} />
          )}
          {notifications.permission === 'denied' && (
            <>
              <Notice tone="danger" text={t('notifications.denied')} />
              <Button secondary title={t('openSettings')} onPress={() => void Linking.openSettings()} />
            </>
          )}
          {(failed || (notifications.active && !!notifications.error)) && (
            <>
              <Notice tone="danger" text={t('notifications.failed')} />
              <Button secondary title={t('retry')} onPress={notifications.retry} />
            </>
          )}
        </>
      )}
    </Section>
  )
}

const styles = StyleSheet.create({
  section: { gap: 10, marginTop: 8 },
  title: { fontSize: 18, fontWeight: '700' },
  card: { gap: 4 },
  name: { fontSize: 16, fontWeight: '600' },
})
