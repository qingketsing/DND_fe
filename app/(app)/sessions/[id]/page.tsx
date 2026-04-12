'use client'

import { useParams, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageInput } from '@/components/message-input'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'
import { useAuth } from '@/lib/auth-context'
import { getSession, sendMessage } from '@/lib/api'
import { getErrorMessage } from '@/lib/error-messages'
import type { SessionResponse } from '@/lib/types'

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

function getStatusLabel(state: SessionDetailState): string {
  if (state.loading) return 'Connecting'
  if (state.sending) return 'Thinking'
  if (state.error) return 'Error'
  return 'Connected'
}

export default function SessionDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const { authenticated, initialized } = useAuth()
  const [state, setState] = useState<SessionDetailState>(initialState)

  useEffect(() => {
    if (!initialized) {
      return
    }

    if (!authenticated) {
      router.replace('/login')
      return
    }

    let active = true

    async function loadSession() {
      try {
        const session = await getSession(params.id)
        if (!active) return

        setState({
          loading: false,
          sending: false,
          session,
          error: null
        })
      } catch (loadError) {
        if (!active) return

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

  async function handleSubmit(content: string): Promise<boolean> {
    if (!state.session || state.sending) {
      return false
    }

    setState((current) => ({
      ...current,
      sending: true,
      error: null
    }))

    try {
      const response = await sendMessage(state.session.id, {
        content: content.trim()
      })

      setState((current) => ({
        ...current,
        sending: false,
        session: response,
        error: null
      }))

      return true
    } catch (sendError) {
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
