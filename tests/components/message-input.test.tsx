import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'

import { MessageInput } from '@/components/message-input'

describe('MessageInput', () => {
  it('renders a slimmer raised composer card with a visible text input surface', () => {
    render(<MessageInput disabled={false} error={null} onSubmit={() => true} sending={false} />)

    const input = screen.getByPlaceholderText('Send a message to the DM...')
    const textboxSurface = screen.getByTestId('composer-textbox')
    const composerCard = textboxSurface.parentElement?.parentElement

    expect(composerCard?.className).toContain('rounded-[24px]')
    expect(composerCard).toHaveStyle({ backgroundColor: 'rgba(37, 43, 56, 0.97)' })
    expect(input).toHaveAttribute('aria-label', 'Message input')
    expect(input).toHaveAttribute('rows', '2')
    expect(input.className).toContain('min-h-[56px]')
    expect(textboxSurface.className).toContain('rounded-[16px]')
    expect(textboxSurface.className).toContain('border')
    expect(screen.queryByText('Message')).not.toBeInTheDocument()
  })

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
