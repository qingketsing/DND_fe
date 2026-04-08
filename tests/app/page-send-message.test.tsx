import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import HomePage from '@/app/page'
import * as api from '@/lib/api'
import * as storage from '@/lib/session-storage'

vi.mock('@/lib/api')
vi.mock('@/lib/session-storage')

const initialSession = {
  id: 'sess-1',
  channel: 'dm-table',
  history: [],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('HomePage send flow', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('replaces history from the backend response on send', async () => {
    const user = userEvent.setup()

    vi.mocked(storage.readStoredSessionId).mockReturnValue('sess-1')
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

    render(<HomePage />)

    const input = await screen.findByPlaceholderText('Send a message to the DM...')
    await user.type(input, 'Open the door{enter}')

    await waitFor(() => {
      expect(api.sendMessage).toHaveBeenCalledWith('sess-1', {
        userId: 'user-1',
        userName: 'Player',
        content: 'Open the door'
      })
    })

    expect(screen.getByText('The latch gives way.')).toBeInTheDocument()
  })

  it('keeps the draft and shows an error when send fails', async () => {
    const user = userEvent.setup()

    vi.mocked(storage.readStoredSessionId).mockReturnValue('sess-1')
    vi.mocked(api.getSession).mockResolvedValue(initialSession)
    vi.mocked(api.sendMessage).mockRejectedValue(new Error('boom'))

    render(<HomePage />)

    const input = await screen.findByPlaceholderText('Send a message to the DM...')
    await user.type(input, 'Listen at the door{enter}')

    await waitFor(() => {
      expect(screen.getByText('Message failed to send. Try again.')).toBeInTheDocument()
    })

    expect(input).toHaveValue('Listen at the door')
  })
})
