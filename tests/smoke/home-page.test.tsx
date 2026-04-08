import { render, screen } from '@testing-library/react'

import HomePage from '@/app/page'

describe('HomePage', () => {
  it('renders the DM Table shell labels', () => {
    render(<HomePage />)

    expect(screen.getByText('DM Table')).toBeInTheDocument()
    expect(screen.getAllByText('# dm-table').length).toBeGreaterThan(0)
  })

  it('renders the message composer placeholder', () => {
    render(<HomePage />)

    expect(screen.getByPlaceholderText('Send a message to the DM...')).toBeInTheDocument()
  })
})
