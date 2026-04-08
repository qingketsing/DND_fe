import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { MessageInput } from '@/components/message-input'

describe('MessageInput', () => {
  it('submits on Enter and keeps newline on Shift+Enter', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn().mockResolvedValue(true)

    render(<MessageInput disabled={false} error={null} onSubmit={onSubmit} sending={false} />)

    const input = screen.getByPlaceholderText('Send a message to the DM...')

    await user.type(input, 'Scout ahead{shift>}{enter}{/shift}quietly')
    expect(input).toHaveValue('Scout ahead\nquietly')

    await user.type(input, '{enter}')

    expect(onSubmit).toHaveBeenCalledWith('Scout ahead\nquietly')
    expect(input).toHaveValue('')
  })
})
