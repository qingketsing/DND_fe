import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { LoginForm } from '@/components/auth/login-form'

const loginMock = vi.fn()
const refreshAuthMock = vi.fn()

vi.mock('@/lib/api', () => ({
  login: (...args: unknown[]) => loginMock(...args)
}))

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    refreshAuth: refreshAuthMock
  })
}))

describe('LoginForm', () => {
  it('submits email and password, then refreshes auth', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()

    loginMock.mockResolvedValue({
      success: true,
      message: 'login succeeded',
      user: { id: 'u1', email: 'user@opencumt.org', display_name: 'Qingke' }
    })
    refreshAuthMock.mockResolvedValue(undefined)

    render(<LoginForm onSuccess={onSuccess} />)

    await user.type(screen.getByLabelText(/email/i), 'user@opencumt.org')
    await user.type(screen.getByLabelText(/password/i), 'StrongPassword123')
    await user.click(screen.getByRole('button', { name: /login/i }))

    expect(loginMock).toHaveBeenCalledWith({
      email: 'user@opencumt.org',
      password: 'StrongPassword123'
    })
    expect(refreshAuthMock).toHaveBeenCalled()
    expect(onSuccess).toHaveBeenCalled()
  })
})
