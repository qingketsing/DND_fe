import { render, screen } from '@testing-library/react'

import { MessageList } from '@/components/message-list'
import type { HistoryRecord } from '@/lib/types'

const history: HistoryRecord[] = [
  {
    id: '1',
    user: { id: 'u1', name: 'Player' },
    message: { content: 'Open the door' },
    sequence: 1,
    source: 'user',
    created_at: '2026-04-08T00:00:00Z'
  },
  {
    id: '2',
    user: { id: 'dm', name: 'DM Agent' },
    message: { content: 'The hinges groan in protest.' },
    sequence: 2,
    source: 'agent',
    created_at: '2026-04-08T00:00:05Z'
  }
]

describe('MessageList', () => {
  it('renders user and agent messages in a channel-style feed', () => {
    render(<MessageList history={history} />)

    expect(screen.getByText('Player')).toBeInTheDocument()
    expect(screen.getByText('DM Agent')).toBeInTheDocument()
    expect(screen.getByText('Open the door')).toBeInTheDocument()
    expect(screen.getByText('The hinges groan in protest.')).toBeInTheDocument()
  })
})
