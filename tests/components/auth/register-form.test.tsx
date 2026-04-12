import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { RegisterForm } from '@/components/auth/register-form'

const registerMock = vi.fn()
const refreshAuthMock = vi.fn()

vi.mock('@/lib/api', () => ({
  register: (...args: unknown[]) => registerMock(...args)
}))

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    refreshAuth: refreshAuthMock
  })
}))

describe('RegisterForm', () => {
  it('submits registration fields and calls success handler', async () => {
    const user = userEvent.setup()
    const onSuccess = vi.fn()

    registerMock.mockResolvedValue({
      success: true,
      message: 'register succeeded',
      user: { id: 'u1', email: 'user@opencumt.org', display_name: 'Qingke' }
    })
    refreshAuthMock.mockResolvedValue(undefined)

    render(<RegisterForm onSuccess={onSuccess} />)

    await user.type(screen.getByLabelText(/display name/i), 'Qingke')
    await user.type(screen.getByLabelText(/^email$/i), 'user@opencumt.org')
    await user.type(screen.getByLabelText(/^password$/i), 'StrongPassword123')
    await user.type(screen.getByLabelText(/confirm password/i), 'StrongPassword123')
    await user.click(screen.getByRole('button', { name: /create account/i }))

    expect(registerMock).toHaveBeenCalledWith({
      email: 'user@opencumt.org',
      password: 'StrongPassword123',
      confirm_password: 'StrongPassword123',
      display_name: 'Qingke'
    })
    expect(refreshAuthMock).toHaveBeenCalled()
    expect(onSuccess).toHaveBeenCalled()
  })
})
