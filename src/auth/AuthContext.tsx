import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import * as api from '@/api/client'
import type { User } from '@/api/types'

type Status = 'loading' | 'offline' | 'signedOut' | 'signedIn'

interface AuthValue {
  status: Status
  user: User | null
  error: unknown
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<User | null>
  retry: () => void
}

const AuthContext = createContext<AuthValue | null>(null)

// The login response has no user id, which the pet list needs.
const loadUser = (email: string) => api.apiGet<User>(`/api/v1/user/${encodeURIComponent(email)}`)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<Status>('loading')
  const [user, setUser] = useState<User | null>(null)
  const [error, setError] = useState<unknown>(null)

  const signedOut = useCallback(() => {
    // Only private data: public lists may be loading at the same time.
    queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== 'public' })
    setUser(null)
    setStatus('signedOut')
  }, [queryClient])

  const email = user?.email
  const refreshUser = useCallback(async () => {
    if (!email) return null
    const next = await loadUser(email)
    setUser(next)
    return next
  }, [email])

  // State is only set once the server has answered, never during the effect itself.
  const restore = useCallback(
    () =>
      api
        .refreshSession()
        .then(async (session) => {
          if (!session) return signedOut()
          setUser(await loadUser(session.email))
          setStatus('signedIn')
        })
        .catch((cause: unknown) => {
          setError(cause)
          setStatus('offline')
        }),
    [signedOut],
  )

  useEffect(() => {
    api.setSessionExpiredHandler(signedOut)
    void restore()
    return () => api.setSessionExpiredHandler(null)
  }, [restore, signedOut])

  const value = useMemo<AuthValue>(
    () => ({
      status,
      user,
      error,
      login: async (email, password) => {
        const session = await api.login(email, password)
        setUser(await loadUser(session.email))
        setStatus('signedIn')
      },
      logout: async () => {
        await api.logout()
        signedOut()
      },
      refreshUser,
      retry: () => {
        setStatus('loading')
        void restore()
      },
    }),
    [status, user, error, restore, signedOut, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
