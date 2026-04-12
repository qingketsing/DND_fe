'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { NewSessionButton } from '@/components/session-list/new-session-button'
import { SessionList } from '@/components/session-list/session-list'
import { SessionListShell } from '@/components/session-list/session-list-shell'
import { UserMenu } from '@/components/user/user-menu'
import { useAuth } from '@/lib/auth-context'
import { createSession, getSessions } from '@/lib/api'
import { getErrorMessage } from '@/lib/error-messages'
import type { SessionListItem } from '@/lib/types'

export default function SessionsPage() {
  const router = useRouter()
  const { authenticated, initialized, loading, logout, user } = useAuth()
  const [items, setItems] = useState<SessionListItem[]>([])
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!initialized) {
      return
    }

    if (!authenticated) {
      router.replace('/login')
      return
    }

    let active = true

    async function loadSessions() {
      try {
        const response = await getSessions()
        if (!active) return
        setItems(response.items)
      } catch (loadError) {
        if (!active) return
        const message =
          typeof loadError === 'object' && loadError !== null && 'message' in loadError
            ? (loadError as { message?: string }).message
            : undefined
        setError(getErrorMessage(undefined, message))
      }
    }

    void loadSessions()

    return () => {
      active = false
    }
  }, [authenticated, initialized, router])

  async function handleCreateSession() {
    setCreating(true)
    setError(null)

    try {
      const session = await createSession()
      router.push(`/sessions/${session.id}`)
    } catch (createError) {
      const message =
        typeof createError === 'object' && createError !== null && 'message' in createError
          ? (createError as { message?: string }).message
          : undefined
      setError(getErrorMessage(undefined, message))
    } finally {
      setCreating(false)
    }
  }

  if (!initialized || loading) {
    return <p className="p-6 text-[var(--text-secondary)]">Loading sessions...</p>
  }

  if (!authenticated || !user) {
    return null
  }

  return (
    <SessionListShell
      sidebar={<UserMenu displayName={user.display_name} onLogout={async () => {
        await logout()
        router.push('/login')
      }} />}
    >
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--text-muted)]">Sessions</p>
            <h1 className="mt-3 text-3xl font-semibold">DM Table</h1>
          </div>
          <NewSessionButton creating={creating} onCreate={handleCreateSession} />
        </div>
        {error ? <p className="mt-6 text-sm text-red-300">{error}</p> : null}
        <div className="mt-8">
          {items.length === 0 ? (
            <div className="rounded-[22px] border border-white/10 bg-white/5 px-6 py-8 text-[var(--text-secondary)]">
              No sessions yet. Create one to start chatting with the DM.
            </div>
          ) : (
            <SessionList items={items} onSelect={(sessionId) => router.push(`/sessions/${sessionId}`)} />
          )}
        </div>
      </div>
    </SessionListShell>
  )
}
