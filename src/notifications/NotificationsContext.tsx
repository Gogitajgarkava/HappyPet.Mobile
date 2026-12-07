import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { AppState } from 'react-native'
import { apiGet } from '@/api/client'
import { storage } from '@/api/storage'
import type { PagedResult, Pet, Vaccination } from '@/api/types'
import { useAuth } from '@/auth/AuthContext'
import { formatDate } from '@/i18n'
import { readPermission, requestPermission, supported, syncNotifications, type Permission } from './device'
import { planNotifications } from './plan'

const STORAGE_KEY = 'happypet.notifications'

interface NotificationsValue {
  supported: boolean
  permission: Permission
  /** The user turned reminders on and the system allows them. */
  active: boolean
  scheduled: Date[]
  loading: boolean
  error: unknown
  enable: () => Promise<void>
  disable: () => Promise<void>
  retry: () => void
}

const NotificationsContext = createContext<NotificationsValue | null>(null)

/** What the schedule is built from: due vaccinations, and which pets have died. */
async function loadPlanData(ownerId: number) {
  const due = await apiGet<Vaccination[]>('/api/v1/pet/vaccinations/due?daysAhead=365')
  const deceased = new Set<number>()
  for (let page = 1, pages = 1; page <= pages; page++) {
    const result = await apiGet<PagedResult<Pet>>(`/api/v1/pet/owner/${ownerId}?page=${page}&pageSize=100`)
    result.items.filter((pet) => pet.isDeceased).forEach((pet) => deceased.add(pet.id))
    pages = result.totalPages
  }
  return { due, deceased }
}

/** Keeps the phone's vaccination reminders in step with the data, on every screen. */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { t, i18n } = useTranslation()
  const { status, user } = useAuth()
  const queryClient = useQueryClient()
  const [wanted, setWanted] = useState(() => storage.getSync(STORAGE_KEY) === 'on')
  const [permission, setPermission] = useState<Permission>('undetermined')
  const [scheduled, setScheduled] = useState<Date[]>([])
  const [failure, setFailure] = useState<unknown>(null)
  const [attempt, setAttempt] = useState(0)
  const active = supported && wanted && permission === 'granted'
  const channelName = t('notifications.channel')

  // The key starts with "reminders", so every change to a vaccination refetches it.
  const data = useQuery({
    queryKey: ['reminders', 'plan', user?.id],
    queryFn: () => loadPlanData(user!.id),
    enabled: active && !!user,
  })

  useEffect(() => {
    if (!supported) return
    // Android's permission dialog itself sends the app away and back, and still
    // allows asking again, so a re-read must not erase a refusal.
    const refresh = () =>
      void readPermission().then((next) =>
        setPermission((previous) => (next === 'undetermined' && previous === 'denied' ? previous : next)),
      )
    refresh()
    // Coming back to the app: the system setting or the data may have changed.
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      refresh()
      void queryClient.invalidateQueries({ queryKey: ['reminders'] })
    })
    return () => subscription.remove()
  }, [queryClient])

  useEffect(() => {
    // Signed out or switched off: nothing about a pet stays on the phone.
    const clear = status === 'signedOut' || !wanted
    if (!clear && !(active && data.data)) return
    const planned = clear
      ? []
      : planNotifications(data.data!.due, data.data!.deceased, new Date(), (item) => ({
          title: t('notifications.title', { pet: item.petName }),
          body: t('notifications.body', { vaccine: item.vaccineName, date: formatDate(item.nextDueAt) }),
        }))
    syncNotifications(planned, channelName).then(
      (dates) => {
        setScheduled(dates)
        setFailure(null)
      },
      (cause: unknown) => setFailure(cause),
    )
  }, [status, wanted, active, data.data, i18n.language, channelName, attempt, t])

  const value: NotificationsValue = {
    supported,
    permission,
    active,
    scheduled,
    loading: active && data.isFetching,
    error: failure ?? data.error,
    enable: async () => {
      const result = await requestPermission(channelName)
      setPermission(result)
      if (result !== 'granted') return
      await storage.set(STORAGE_KEY, 'on')
      setWanted(true)
    },
    disable: async () => {
      await storage.remove(STORAGE_KEY)
      setWanted(false)
    },
    retry: () => {
      setAttempt((current) => current + 1)
      void data.refetch()
    },
  }

  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>
}

export function useNotifications() {
  const context = useContext(NotificationsContext)
  if (!context) throw new Error('useNotifications must be used inside NotificationsProvider')
  return context
}
