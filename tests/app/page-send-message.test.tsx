import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

const initialSession = {
  id: 'sess-1',
  user_id: 'user-1',
  title: 'Rules Q&A',
  channel: 'web',
  history: [],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('Session detail send flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('replaces history from the backend response on send', async () => {
    const user = userEvent.setup()

    vi.mocked(api.getSession).mockResolvedValue(initialSession)
    vi.mocked(api.sendMessage).mockResolvedValue({
      ...initialSession,
      history: [
        {
          id: 'm1',
          user: { id: 'user-1', name: 'Player' },
          message: { content: 'Open the door' },
          sequence: 1,
          source: 'user' as const,
          created_at: '2026-04-08T00:00:00Z'
        },
        {
          id: 'm2',
          user: { id: 'dm', name: 'DM Agent' },
          message: { content: 'The latch gives way.' },
          sequence: 2,
          source: 'agent' as const,
          created_at: '2026-04-08T00:00:05Z'
        }
      ]
    })

    render(<SessionDetailPage />)

    await screen.findByText('Rules Q&A')
    const input = screen.getByPlaceholderText('Send a message to the DM...')
    await user.type(input, 'Open the door{enter}')

    await waitFor(() => {
      expect(api.sendMessage).toHaveBeenCalledWith('sess-1', { content: 'Open the door' })
    })

    expect(await screen.findByText('The latch gives way.')).toBeInTheDocument()
  })

  it('keeps the draft and shows an error when send fails', async () => {
    const user = userEvent.setup()

    vi.mocked(api.getSession).mockResolvedValue(initialSession)
    vi.mocked(api.sendMessage).mockRejectedValue(new Error('boom'))

    render(<SessionDetailPage />)

    await screen.findByText('Rules Q&A')
    const input = screen.getByPlaceholderText('Send a message to the DM...')
    await user.type(input, 'Listen at the door{enter}')

    await waitFor(() => {
      expect(screen.getByText('Message failed to send. Try again.')).toBeInTheDocument()
    })

    expect(input).toHaveValue('Listen at the door')
  })
})
