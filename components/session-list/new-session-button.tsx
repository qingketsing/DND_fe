'use client'

export function NewSessionButton({
  creating,
  onCreate
}: {
  creating: boolean
  onCreate: () => Promise<void> | void
}) {
  return (
    <button
      className="rounded-[16px] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
      disabled={creating}
      onClick={() => void onCreate()}
      style={{ background: 'linear-gradient(135deg, #fb7185, #ec4899)' }}
      type="button"
    >
      {creating ? 'Creating...' : 'New Session'}
    </button>
  )
}
