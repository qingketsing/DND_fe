'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react'

import { getCurrentUser, logout as logoutRequest } from '@/lib/api'
import type { CurrentUser } from '@/lib/types'

type AuthContextValue = {
  initialized: boolean
  loading: boolean
  user: CurrentUser | null
  authenticated: boolean
  refreshAuth: () => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initialized, setInitialized] = useState(false)
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<CurrentUser | null>(null)

  const refreshAuth = useCallback(async () => {
    setLoading(true)

    try {
      const response = await getCurrentUser()
      setUser(response.user)
    } catch (error) {
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? (error as { status?: number }).status
          : undefined

      if (status === 401) {
        setUser(null)
      } else {
        setUser(null)
      }
    } finally {
      setInitialized(true)
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    await logoutRequest()
    setUser(null)
    setInitialized(true)
    setLoading(false)
  }, [])

  useEffect(() => {
    void refreshAuth()
  }, [refreshAuth])

  const value = useMemo<AuthContextValue>(
    () => ({
      initialized,
      loading,
      user,
      authenticated: Boolean(user),
      refreshAuth,
      logout
    }),
    [initialized, loading, user, refreshAuth, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}
