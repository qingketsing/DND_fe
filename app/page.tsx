'use client'

import { useEffect, useState } from 'react'

import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageInput } from '@/components/message-input'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'
import { createSession, getSession, sendMessage } from '@/lib/api'
import { clearStoredSessionId, readStoredSessionId, writeStoredSessionId } from '@/lib/session-storage'
import type { HistoryRecord } from '@/lib/types'

type ChatPageState = {
  sessionId: string | null
  history: HistoryRecord[]
  creatingSession: boolean
  sendingMessage: boolean
  initialized: boolean
  error: string | null
}

const initialState: ChatPageState = {
  sessionId: null,
  history: [],
  creatingSession: true,
  sendingMessage: false,
  initialized: false,
  error: null
}

function getStatusLabel(state: ChatPageState): string {
  if (state.creatingSession) return 'Connecting'
  if (state.sendingMessage) return 'Thinking'
  if (state.error && state.initialized) return 'Error'
  return 'Connected'
}

export default function HomePage() {
  const [state, setState] = useState<ChatPageState>(initialState)

  useEffect(() => {
    let active = true

    async function initialize() {
      const savedSessionId = readStoredSessionId()

      if (savedSessionId) {
        try {
          const restored = await getSession(savedSessionId)
          if (!active) return

          setState({
            sessionId: restored.id,
            history: restored.history,
            creatingSession: false,
            sendingMessage: false,
            initialized: true,
            error: null
          })
          return
        } catch {
          clearStoredSessionId()
        }
      }

      try {
        const created = await createSession()
        if (!active) return

        writeStoredSessionId(created.id)
        setState({
          sessionId: created.id,
          history: created.history,
          creatingSession: false,
          sendingMessage: false,
          initialized: true,
          error: null
        })
      } catch {
        if (!active) return

        setState((current) => ({
          ...current,
          creatingSession: false,
          initialized: false,
          error: 'Could not start a session. Check the backend connection.'
        }))
      }
    }

    void initialize()

    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(content: string): Promise<boolean> {
    if (!state.sessionId || !state.initialized || state.sendingMessage) {
      return false
    }

    setState((current) => ({
      ...current,
      sendingMessage: true,
      error: null
    }))

    try {
      const response = await sendMessage(state.sessionId, {
        userId: 'user-1',
        userName: 'Player',
        content: content.trim()
      })

      setState((current) => ({
        ...current,
        history: response.history,
        sendingMessage: false,
        error: null
      }))

      return true
    } catch {
      setState((current) => ({
        ...current,
        sendingMessage: false,
        error: 'Message failed to send. Try again.'
      }))

      return false
    }
  }

  return (
    <AppShell
      rail={<ServerRail />}
      sidebar={
        <ChannelSidebar
          sessionId={state.sessionId}
          subtitle="Ask rules, lore, and actions in-character."
          statusLabel={getStatusLabel(state)}
        />
      }
      header={<ChatHeader statusLabel={getStatusLabel(state)} />}
      messages={<MessageList history={state.history} />}
      composer={
        <MessageInput
          disabled={!state.initialized || state.creatingSession}
          error={state.error}
          onSubmit={handleSubmit}
          sending={state.sendingMessage}
        />
      }
    />
  )
}
