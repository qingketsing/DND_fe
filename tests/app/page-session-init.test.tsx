import { render, screen, waitFor } from '@testing-library/react'
import { vi } from 'vitest'

import SessionDetailPage from '@/app/(app)/sessions/[id]/page'
import * as api from '@/lib/api'

const routerMock = {
  push: vi.fn(),
  replace: vi.fn()
}

vi.mock('@/lib/api')
vi.mock('next/navigation', () => ({
  useRouter: () => routerMock,
  useParams: () => ({
    id: 'sess-1'
  })
}))

vi.mock('@/lib/auth-context', () => ({
  useAuth: () => ({
    initialized: true,
    authenticated: true,
    user: { id: 'user-1', email: 'user@opencumt.org', display_name: 'Player' },
    logout: vi.fn()
  })
}))

const sessionResponse = {
  id: 'sess-1',
  user_id: 'user-1',
  title: 'Rules Q&A',
  channel: 'web',
  history: [
    {
      id: 'msg-1',
      user: { id: 'dm', name: 'DM Agent' },
      message: { content: 'The hall is silent.' },
      sequence: 1,
      source: 'agent' as const,
      created_at: '2026-04-08T00:00:00Z'
    }
  ],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('SessionDetailPage session initialization', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('loads the requested session on mount', async () => {
    vi.mocked(api.getSession).mockResolvedValue(sessionResponse)

    render(<SessionDetailPage />)

    await waitFor(() => {
      expect(screen.getAllByText('Connected').length).toBeGreaterThan(0)
    })

    expect(api.getSession).toHaveBeenCalledWith('sess-1')
    expect(screen.getByText('The hall is silent.')).toBeInTheDocument()
  })

  it('shows an error when loading the session fails', async () => {
    vi.mocked(api.getSession).mockRejectedValue(new Error('not found'))

    render(<SessionDetailPage />)

    await waitFor(() => {
      expect(screen.getByText('not found')).toBeInTheDocument()
    })
  })
})
