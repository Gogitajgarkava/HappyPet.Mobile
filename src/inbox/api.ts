import { apiGet, apiPostNoBody } from '@/api/client'
import type { PagedResult } from '@/api/types'

export type InboxType =
  | 'AdoptionApplicationSubmitted'
  | 'AdoptionApplicationReceived'
  | 'AdoptionApplicationApproved'
  | 'AdoptionApplicationRejected'
  | 'AdoptionApplicationCompleted'

export interface InboxItem {
  id: number
  type: InboxType
  title: string
  body: string
  referenceId: number | null
  isRead: boolean
  createdAt: string
}

export const getInbox = (page: number) =>
  apiGet<PagedResult<InboxItem>>(`/api/v1/notifications?page=${page}&pageSize=20`)
export const getUnreadCount = () => apiGet<{ count: number }>('/api/v1/notifications/unread-count')
export const markRead = (id: number) => apiPostNoBody<void>(`/api/v1/notifications/${id}/read`)
export const markAllRead = () => apiPostNoBody<void>('/api/v1/notifications/read-all')
