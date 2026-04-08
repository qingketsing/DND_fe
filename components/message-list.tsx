import { useEffect, useRef } from 'react'

import { formatMessageTime, getAvatarInitial } from '@/lib/message-view-model'
import type { HistoryRecord } from '@/lib/types'

export function MessageList({ history }: { history: HistoryRecord[] }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = containerRef.current
    if (node) {
      node.scrollTop = node.scrollHeight
    }
  }, [history])

  if (history.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 py-10">
        <div className="max-w-md rounded-3xl border border-[var(--border)] bg-black/10 px-6 py-8 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Channel Ready</p>
          <h3 className="mt-3 text-xl font-semibold text-[var(--text-primary)]">The table is quiet.</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            Start the scene with a question, an action, or a rules lookup.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="h-full overflow-y-auto px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        {history.map((entry) => {
          const isAgent = entry.source === 'agent'
          const isSystem = entry.source === 'system'

          return (
            <article
              key={entry.id}
              className={[
                'rounded-2xl px-4 py-3',
                isAgent
                  ? 'border border-[var(--border)] bg-[var(--accent-soft)]/80 shadow-[inset_3px_0_0_var(--accent)]'
                  : '',
                isSystem ? 'text-sm text-[var(--text-muted)]' : 'bg-transparent'
              ].join(' ')}
            >
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/20 text-sm font-semibold">
                  {getAvatarInitial(entry.user.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[var(--text-primary)]">{entry.user.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatMessageTime(entry.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--text-secondary)]">
                    {entry.message.content}
                  </p>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
