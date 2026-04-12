import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { AuthProvider, useAuth } from '@/lib/auth-context'

const getCurrentUserMock = vi.fn()
const logoutMock = vi.fn()

vi.mock('@/lib/api', () => ({
  getCurrentUser: (...args: unknown[]) => getCurrentUserMock(...args),
  logout: (...args: unknown[]) => logoutMock(...args)
}))

function AuthConsumerProbe() {
  const { initialized, user } = useAuth()

  if (!initialized) {
    return <p>loading</p>
  }

  return <p>{user ? user.display_name : 'guest'}</p>
}

describe('auth context', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('hydrates authenticated user from /auth/me', async () => {
    getCurrentUserMock.mockResolvedValue({
      success: true,
      message: 'ok',
      user: { id: 'u1', email: 'u@opencumt.org', display_name: 'Qingke' }
    })
    logoutMock.mockResolvedValue({ success: true, message: 'ok' })

    render(
      <AuthProvider>
        <AuthConsumerProbe />
      </AuthProvider>
    )

    expect(await screen.findByText('Qingke')).toBeInTheDocument()
  })

  it('treats unauthorized /auth/me as logged-out state', async () => {
    getCurrentUserMock.mockRejectedValue({ code: 'unauthorized', status: 401 })
    logoutMock.mockResolvedValue({ success: true, message: 'ok' })

    render(
      <AuthProvider>
        <AuthConsumerProbe />
      </AuthProvider>
    )

    expect(await screen.findByText('guest')).toBeInTheDocument()
  })
})
