'use client'

import { useState, type FormEvent } from 'react'

import { useAuth } from '@/lib/auth-context'
import { register } from '@/lib/api'
import { getErrorMessage } from '@/lib/error-messages'

export function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const { refreshAuth } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await register({
        email,
        password,
        confirm_password: confirmPassword,
        display_name: displayName
      })
      await refreshAuth()
      onSuccess()
    } catch (submitError) {
      const errorCode =
        typeof submitError === 'object' && submitError !== null && 'code' in submitError
          ? (submitError as { code?: string }).code
          : undefined
      const errorMessage =
        typeof submitError === 'object' && submitError !== null && 'message' in submitError
          ? (submitError as { message?: string }).message
          : undefined

      setError(getErrorMessage(errorCode, errorMessage))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <label className="block">
        <span className="mb-2 block text-sm text-[var(--text-secondary)]">Display Name</span>
        <input
          className="w-full rounded-2xl border border-white/10 bg-[var(--bg-panel)] px-4 py-3 text-[var(--text-primary)] outline-none"
          onChange={(event) => setDisplayName(event.target.value)}
          type="text"
          value={displayName}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm text-[var(--text-secondary)]">Email</span>
        <input
          className="w-full rounded-2xl border border-white/10 bg-[var(--bg-panel)] px-4 py-3 text-[var(--text-primary)] outline-none"
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          value={email}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm text-[var(--text-secondary)]">Password</span>
        <input
          className="w-full rounded-2xl border border-white/10 bg-[var(--bg-panel)] px-4 py-3 text-[var(--text-primary)] outline-none"
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          value={password}
        />
      </label>
      <label className="block">
        <span className="mb-2 block text-sm text-[var(--text-secondary)]">Confirm Password</span>
        <input
          className="w-full rounded-2xl border border-white/10 bg-[var(--bg-panel)] px-4 py-3 text-[var(--text-primary)] outline-none"
          onChange={(event) => setConfirmPassword(event.target.value)}
          type="password"
          value={confirmPassword}
        />
      </label>
      {error ? <p className="text-sm text-red-300">{error}</p> : null}
      <button
        className="w-full rounded-2xl px-4 py-3 font-semibold text-white disabled:opacity-50"
        disabled={submitting}
        style={{ background: 'linear-gradient(135deg, #fb7185, #ec4899)' }}
        type="submit"
      >
        {submitting ? 'Creating account...' : 'Create Account'}
      </button>
    </form>
  )
}
