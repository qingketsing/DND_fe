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
    <div
      className="w-full rounded-[24px] border border-white/10 p-[10px] shadow-[0_24px_50px_rgba(15,23,42,0.45)] backdrop-blur-[16px]"
      style={{
        backgroundColor: 'rgba(37, 43, 56, 0.97)',
        boxShadow:
          '0 24px 50px rgba(15, 23, 42, 0.45), inset 0 0 0 1px rgba(255,255,255,0.03)'
      }}
    >
      {error ? (
        <div className="mb-3 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <div
        className="rounded-[18px] px-3 py-3"
        style={{ backgroundColor: 'rgba(73, 82, 104, 0.66)' }}
      >
        <div
          className="rounded-[16px] border px-4 py-[10px]"
          data-testid="composer-textbox"
          style={{
            borderColor: 'rgba(255, 255, 255, 0.14)',
            backgroundColor: 'rgba(10, 14, 24, 0.52)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04)'
          }}
        >
          <textarea
            className="min-h-[56px] w-full resize-none border-0 bg-transparent text-[15px] leading-6 outline-none placeholder:text-[var(--text-muted)]"
            aria-label="Message input"
            disabled={disabled}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Send a message to the DM..."
            rows={2}
            style={{ color: '#e2e8f0' }}
            value={draft}
          />
        </div>
        <div className="mt-3 flex items-center justify-between gap-4">
          <p className="text-xs" style={{ color: '#94a3b8' }}>
            Enter to send, Shift+Enter for newline
          </p>
          <button
            className="rounded-[14px] px-4 py-[9px] text-[13px] font-bold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled || sending || draft.trim().length === 0}
            onClick={() => void submit()}
            style={{ background: 'linear-gradient(135deg, #fb7185, #ec4899)' }}
            type="button"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
