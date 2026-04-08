import { useState, type KeyboardEvent } from 'react'

export function MessageInput({
  disabled,
  error,
  onSubmit,
  sending
}: {
  disabled: boolean
  error: string | null
  onSubmit: (value: string) => Promise<boolean> | boolean
  sending: boolean
}) {
  const [draft, setDraft] = useState('')

  async function submit() {
    const value = draft.trim()
    if (!value || disabled || sending) return

    const didSend = await onSubmit(draft)
    if (didSend) {
      setDraft('')
    }
  }

  async function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      await submit()
    }
  }

  return (
    <div className="border-t border-[var(--border)] px-6 py-5">
      {error ? (
        <div className="mb-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--bg-input)] p-3">
        <textarea
          className="min-h-28 w-full resize-none border-0 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Send a message to the DM..."
          value={draft}
        />
        <div className="mt-3 flex items-center justify-end">
          <button
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled || sending || draft.trim().length === 0}
            onClick={() => void submit()}
            type="button"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
