import Constants from 'expo-constants'
import { storage } from './storage'
import type { Session } from './types'

const REFRESH_KEY = 'happypet.refresh'
const TIMEOUT_MS = 15_000

function resolveBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL
  if (configured) return configured.replace(/\/$/, '')
  // The computer running Expo is also the one running the API.
  const host = Constants.expoConfig?.hostUri?.split(':')[0]
  return `http://${host ?? 'localhost'}:5246`
}

export const API_BASE_URL = resolveBaseUrl()

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly fieldErrors?: Record<string, string[]>,
  ) {
    super(code)
    this.name = 'ApiError'
  }
}

let accessToken: string | null = null
let language: 'ka' | 'en' = 'ka'

/** The API answers errors in the language the app is showing. */
export function setApiLanguage(next: string) {
  language = next === 'en' ? 'en' : 'ka'
}
let refreshing: Promise<Session | null> | null = null
let onSessionExpired: (() => void) | null = null

export function setSessionExpiredHandler(handler: (() => void) | null) {
  onSessionExpired = handler
}

async function send(path: string, init: RequestInit) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        'X-Client': 'mobile',
        'Accept-Language': language,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
    })
  } catch {
    throw new ApiError(0, 'NETWORK')
  } finally {
    clearTimeout(timer)
  }
}

async function toError(response: Response) {
  const body = (await response.json().catch(() => null)) as
    | { code?: string; errors?: Record<string, string[]> | null }
    | null
  return new ApiError(response.status, body?.code ?? `HTTP_${response.status}`, body?.errors ?? undefined)
}

async function store(session: Session) {
  accessToken = session.accessToken
  if (session.refreshToken) await storage.set(REFRESH_KEY, session.refreshToken)
}

async function clear() {
  accessToken = null
  await storage.remove(REFRESH_KEY)
}

export async function login(email: string, password: string) {
  accessToken = null
  const response = await send('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  if (!response.ok) throw await toError(response)
  const session = (await response.json()) as Session
  await store(session)
  return session
}

/**
 * Returns null when there is no valid session. Throws when the server cannot be
 * reached, so being offline never signs the user out. Concurrent callers share
 * one request because the API rotates the token on every use.
 */
export function refreshSession(): Promise<Session | null> {
  refreshing ??= (async () => {
    const refreshToken = await storage.get(REFRESH_KEY)
    if (!refreshToken) return null
    const response = await send('/api/v1/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    })
    if (response.status === 401 || response.status === 403) {
      await clear()
      return null
    }
    if (!response.ok) throw await toError(response)
    const session = (await response.json()) as Session
    await store(session)
    return session
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

export async function logout() {
  const refreshToken = await storage.get(REFRESH_KEY)
  try {
    if (refreshToken) {
      await send('/api/v1/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) })
    }
  } catch {
    // The local session is cleared even if the server cannot be reached.
  }
  await clear()
}

/** For anonymous calls such as registration: a 401 is never retried. */
export async function apiPost(path: string, body: object) {
  const response = await send(path, { method: 'POST', body: JSON.stringify(body) })
  if (!response.ok) throw await toError(response)
}

export async function apiGet<T>(path: string, retry = true): Promise<T> {
  const response = await send(path, {})
  if (response.status === 401 && retry) {
    if (await refreshSession()) return apiGet<T>(path, false)
    onSessionExpired?.()
  }
  if (!response.ok) throw await toError(response)
  return (await response.json()) as T
}
