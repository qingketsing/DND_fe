'use client'

import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'

const previewHistory = [
  {
    id: 'preview-1',
    user: { id: 'user-1', name: 'Player' },
    message: { content: 'Is there any trace left on the altar?' },
    sequence: 1,
    source: 'user' as const,
    created_at: '2026-04-08T00:00:00Z'
  },
  {
    id: 'preview-2',
    user: { id: 'dm', name: 'DM Agent' },
    message: { content: 'A thin layer of ash suggests a ritual ended only hours ago.' },
    sequence: 2,
    source: 'agent' as const,
    created_at: '2026-04-08T00:00:05Z'
  }
]

export default function HomePage() {
  return (
    <AppShell
      rail={<ServerRail />}
      sidebar={
        <ChannelSidebar
          sessionId={null}
          subtitle="Ask rules, lore, and actions in-character."
          statusLabel="Waiting on the DM"
        />
      }
      header={<ChatHeader statusLabel="Waiting on the DM" />}
      messages={<MessageList history={previewHistory} />}
      composer={
        <div className="border-t border-[var(--border)] px-6 py-5 text-sm text-[var(--text-muted)]">
          Composer pending
        </div>
      }
    />
  )
}
