'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageInput } from '@/components/message-input'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'
import { useAuth } from '@/lib/auth-context'
import { getMessageStatus, getSession, sendMessage } from '@/lib/api'
import { getErrorMessage } from '@/lib/error-messages'
import type { HistoryRecord, SessionResponse } from '@/lib/types'

type SessionDetailState = {
  loading: boolean
  sending: boolean
  session: SessionResponse | null
  error: string | null
}

const initialState: SessionDetailState = {
  loading: true,
  sending: false,
  session: null,
  error: null
}

const pollIntervalMs = 1500

function getStatusLabel(state: SessionDetailState): string {
  if (state.loading) return 'Connecting'
  if (state.sending) return 'Thinking'
  if (state.error) return 'Error'
  return 'Connected'
}

function buildOptimisticUserMessage(
  messageId: string,
  content: string,
  session: SessionResponse,
  userName: string,
  userId: string
): HistoryRecord {
  const lastSequence = session.history.at(-1)?.sequence ?? 0
  const createdAt = new Date().toISOString()

  return {
    id: messageId,
    user: {
      id: userId,
      name: userName
    },
    message: {
      content
    },
    sequence: lastSequence + 1,
    source: 'user',
    created_at: createdAt
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

export default function SessionDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { authenticated, initialized, user } = useAuth()
  const [state, setState] = useState<SessionDetailState>(initialState)
  const mountedRef = useRef(false)
  const pollTokenRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true

    return () => {
      mountedRef.current = false
      pollTokenRef.current += 1
    }
  }, [])

  useEffect(() => {
    if (!initialized) {
      return
    }

    if (!authenticated) {
      router.replace('/login')
      return
    }

    let active = true
    pollTokenRef.current += 1

    async function loadSession() {
      try {
        const session = await getSession(params.id)
        if (!active || !mountedRef.current) return

        setState({
          loading: false,
          sending: false,
          session,
          error: null
        })
      } catch (loadError) {
        if (!active || !mountedRef.current) return

        const message =
          typeof loadError === 'object' && loadError !== null && 'message' in loadError
            ? (loadError as { message?: string }).message
            : undefined

        setState({
          loading: false,
          sending: false,
          session: null,
          error: getErrorMessage(undefined, message)
        })
      }
    }

    void loadSession()

    return () => {
      active = false
    }
  }, [authenticated, initialized, params.id, router])

  async function pollMessageUntilSettled(sessionId: string, messageId: string, pollToken: number) {
    while (mountedRef.current && pollTokenRef.current === pollToken) {
      try {
        const result = await getMessageStatus(messageId)
        if (!mountedRef.current || pollTokenRef.current !== pollToken) {
          return
        }

        if (result.status === 'completed') {
          const session = await getSession(sessionId)
          if (!mountedRef.current || pollTokenRef.current !== pollToken) {
            return
          }

          setState((current) => ({
            ...current,
            sending: false,
            session,
            error: null
          }))
          return
        }

        if (result.status === 'failed') {
          setState((current) => ({
            ...current,
            sending: false,
            error: 'Message processing failed. Reload the session and try again.'
          }))
          return
        }
      } catch {
        if (!mountedRef.current || pollTokenRef.current !== pollToken) {
          return
        }

        setState((current) => ({
          ...current,
          sending: false,
          error: 'Message status refresh failed. Reload the session.'
        }))
        return
      }

      await delay(pollIntervalMs)
    }
  }

  async function handleSubmit(content: string): Promise<boolean> {
    if (!state.session || state.sending || !user) {
      return false
    }

    const trimmed = content.trim()
    if (!trimmed) {
      return false
    }

    setState((current) => ({
      ...current,
      sending: true,
      error: null
    }))

    try {
      const response = await sendMessage(state.session.id, {
        content: trimmed
      })

      const optimisticMessage = buildOptimisticUserMessage(
        response.message_id,
        trimmed,
        state.session,
        user.display_name,
        user.id
      )
      const pollToken = pollTokenRef.current + 1
      pollTokenRef.current = pollToken

      setState((current) => {
        if (!current.session) {
          return current
        }

        return {
          ...current,
          sending: true,
          session: {
            ...current.session,
            history: [...current.session.history, optimisticMessage],
            updated_at: optimisticMessage.created_at
          },
          error: null
        }
      })

      void pollMessageUntilSettled(state.session.id, response.message_id, pollToken)

      return true
    } catch {
      setState((current) => ({
        ...current,
        sending: false,
        error: 'Message failed to send. Try again.'
      }))

      return false
    }
  }

  const sessionTitle = state.session?.title ?? 'Loading Session'
  const subtitle = 'Ask rules, lore, and actions in-character.'

  return (
    <AppShell
      rail={<ServerRail />}
      sidebar={
        <ChannelSidebar
          channelName="# dm-table"
          sessionId={state.session?.id ?? null}
          statusLabel={getStatusLabel(state)}
          subtitle={subtitle}
          title={sessionTitle}
        />
      }
      header={
        <ChatHeader
          statusLabel={getStatusLabel(state)}
          subtitle={subtitle}
          title={state.session ? `# ${state.session.title}` : '# dm-table'}
        />
      }
      messages={<MessageList history={state.session?.history ?? []} />}
      composer={
        <MessageInput
          disabled={state.loading || !state.session}
          error={state.error}
          onSubmit={handleSubmit}
          sending={state.sending}
        />
      }
    />
  )
}
