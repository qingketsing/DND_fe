import { render, screen } from '@testing-library/react'

import { ChannelSidebar } from '@/components/channel-sidebar'

describe('ChannelSidebar', () => {
  it('renders channel metadata and status', () => {
    render(
      <ChannelSidebar
        sessionId="sess-1"
        subtitle="Ask rules, lore, and actions in-character."
        statusLabel="Connected"
      />
    )

    expect(screen.getByText('Campaign').className).toContain('tracking-[0.16em]')
    expect(screen.getByText('# dm-table')).toBeInTheDocument()
    expect(screen.getByText('sess-1')).toBeInTheDocument()
    expect(screen.getByText('Connected')).toBeInTheDocument()
  })
})
