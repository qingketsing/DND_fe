'use client'

import { useState, type FormEvent } from 'react'

import { useAuth } from '@/lib/auth-context'
import { login } from '@/lib/api'
import { getErrorMessage } from '@/lib/error-messages'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const { refreshAuth } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      await login({ email, password })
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
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="name@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
      </div>
      {error ? <p className="text-sm font-medium text-destructive">{error}</p> : null}
      <Button
        className="w-full"
        type="submit"
        disabled={submitting}
      >
        {submitting ? 'Logging in...' : 'Login'}
      </Button>
    </form>
  )
}
