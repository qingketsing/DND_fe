import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import SessionsPage from '@/app/(app)/sessions/page'

const pushMock = vi.fn()
const getSessionsMock = vi.fn()
const createSessionMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: pushMock
  })
}))

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    initialized: true,
    authenticated: true,
    user: { id: 'u1', email: 'user@opencumt.org', display_name: 'Qingke' },
    logout: vi.fn()
  })
}))

vi.mock('@/lib/api', () => ({
  getSessions: (...args: unknown[]) => getSessionsMock(...args),
  createSession: (...args: unknown[]) => createSessionMock(...args)
}))

describe('SessionsPage', () => {
  it('renders session titles and a new-session action', async () => {
    getSessionsMock.mockResolvedValue({
      items: [
        {
          id: 's1',
          title: 'First Session',
          channel: 'web',
          updated_at: '2026-04-12T12:00:00Z'
        }
      ]
    })
    createSessionMock.mockResolvedValue({
      id: 's2',
      user_id: 'u1',
      title: 'New Session',
      channel: 'web',
      history: [],
      created_at: '',
      updated_at: ''
    })

    render(<SessionsPage />)

    expect(await screen.findByText('First Session')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /new session/i })).toBeInTheDocument()
  })
})
