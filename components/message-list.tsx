import { useEffect, useRef, type CSSProperties } from 'react'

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

  return (
    <div
      data-testid="message-feed-scroll"
      ref={containerRef}
      className="h-full overflow-y-auto px-4 pt-[18px] pb-[190px] md:px-6"
    >
      <div className="mx-auto flex min-h-full max-w-4xl flex-col">
        {history.length === 0 ? (
          <div className="flex min-h-full items-center justify-center py-10">
            <div className="max-w-md rounded-[28px] border border-[var(--border)] bg-black/10 px-6 py-8 text-center shadow-[0_24px_60px_rgba(0,0,0,0.22)]">
              <p className="text-xs uppercase tracking-[0.22em] text-[var(--text-muted)]">
                Channel Ready
              </p>
              <h3 className="mt-3 text-xl font-semibold text-[var(--text-primary)]">
                The table is quiet.
              </h3>
              <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                Start the scene with a question, an action, or a rules lookup.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-[18px] mt-3 text-xs uppercase tracking-[0.16em]" style={{ color: '#64748b' }}>
              Tonight&apos;s session
            </div>
            <div className="space-y-2">
              {history.map((entry) => {
                const isAgent = entry.source === 'agent'
                const isSystem = entry.source === 'system'

                const articleClassName = [
                  'group grid grid-cols-[46px_minmax(0,1fr)] gap-[14px] rounded-[18px] px-4 py-[14px] transition-colors duration-150',
                  isSystem ? 'bg-white/[0.03]' : 'hover:bg-white/[0.03]'
                ]
                  .filter(Boolean)
                  .join(' ')

                const articleStyle: CSSProperties | undefined = isAgent
                  ? {
                      backgroundColor: 'rgba(244, 114, 182, 0.08)',
                      boxShadow: 'inset 3px 0 0 var(--accent)'
                    }
                  : undefined

                const avatarStyle: CSSProperties = {
                  background: isAgent
                    ? 'linear-gradient(135deg, var(--avatar-dm-start), var(--avatar-dm-end))'
                    : 'linear-gradient(135deg, var(--avatar-player-start), var(--avatar-player-end))'
                }

                return (
                  <article key={entry.sequence} className={articleClassName} style={articleStyle}>
                    <div
                      className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-[14px] text-sm font-bold text-white"
                      style={avatarStyle}
                    >
                      {getAvatarInitial(entry.user.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-[10px]">
                        <span className="font-medium text-[15px] text-[var(--text-primary)]">
                          {entry.user.name}
                        </span>
                        <span className="text-xs text-[var(--text-muted)]">
                          {formatMessageTime(entry.created_at)}
                        </span>
                      </div>
                      <p
                        className={[
                          'mt-[6px] whitespace-pre-wrap text-sm leading-[1.7]',
                          isSystem ? 'text-[var(--text-muted)]' : 'text-[var(--text-secondary)]'
                        ].join(' ')}
                      >
                        {entry.message.content}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
