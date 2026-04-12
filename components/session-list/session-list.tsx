'use client'

import type { SessionListItem } from '@/lib/types'

export function SessionList({
  items,
  onSelect
}: {
  items: SessionListItem[]
  onSelect: (sessionId: string) => void
}) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <button
          key={item.id}
          className="block w-full rounded-[18px] border border-white/10 bg-white/5 px-4 py-4 text-left transition hover:bg-white/10"
          onClick={() => onSelect(item.id)}
          type="button"
        >
          <p className="text-sm font-semibold text-[var(--text-primary)]">{item.title}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{item.updated_at}</p>
        </button>
      ))}
    </div>
  )
}
