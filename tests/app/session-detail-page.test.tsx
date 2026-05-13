import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import SessionDetailPage from '@/app/(app)/sessions/[id]/page'

const pushMock = vi.fn()
const replaceMock = vi.fn()
const routerMock = {
  push: pushMock,
  replace: replaceMock
}
const getSessionMock = vi.fn()
const sendMessageMock = vi.fn()
const getMessageStatusMock = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => routerMock,
  useParams: () => ({
    id: 's1'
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
  getSession: (...args: unknown[]) => getSessionMock(...args),
  sendMessage: (...args: unknown[]) => sendMessageMock(...args),
  getMessageStatus: (...args: unknown[]) => getMessageStatusMock(...args)
}))

describe('SessionDetailPage', () => {
  it('loads a session and renders its title', async () => {
    getSessionMock.mockResolvedValue({
      id: 's1',
      user_id: 'u1',
      title: 'Rules Q&A',
      channel: 'web',
      history: [],
      created_at: '',
      updated_at: ''
    })
    sendMessageMock.mockResolvedValue({
      message_id: 'm1',
      job_id: 'job-1',
      session_id: 's1',
      status: 'queued'
    })

    render(<SessionDetailPage />)

    expect(await screen.findByText('Rules Q&A')).toBeInTheDocument()
  })
})
