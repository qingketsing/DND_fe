import { render, screen } from '@testing-library/react'

import { AppShell } from '@/components/app-shell'

describe('AppShell', () => {
  it('renders a dedicated chat stage with the composer layered above the feed', () => {
    render(
      <AppShell
        rail={<div>Rail</div>}
        sidebar={<div>Sidebar</div>}
        header={<div>Header</div>}
        messages={<div>Messages</div>}
        composer={<div>Composer</div>}
      />
    )

    const shellGrid = screen.getByTestId('app-shell-grid')
    const scrollRegion = screen.getByTestId('chat-scroll-region')
    const composerLayer = screen.getByTestId('chat-composer-layer')
    const composerWrapper = screen.getByText('Composer').parentElement
    const railAside = screen.getByText('Rail').parentElement
    const sidebarAside = screen.getByText('Sidebar').parentElement
    const chatSection = scrollRegion.closest('section')
    const shellViewport = shellGrid?.parentElement

    expect(shellGrid?.className).toContain('grid-cols-[72px_250px_minmax(0,1fr)]')
    expect(shellGrid?.className).toContain('h-full')
    expect(railAside?.className).not.toContain('hidden')
    expect(sidebarAside?.className).not.toContain('hidden')
    expect(railAside?.className).toContain('z-20')
    expect(sidebarAside?.className).toContain('z-20')
    expect(chatSection?.className).toContain('z-10')
    expect(chatSection?.className).toContain('w-full')
    expect(shellViewport?.className).toContain('h-screen')
    expect(scrollRegion.className).toContain('relative')
    expect(scrollRegion.className).toContain('overflow-hidden')
    expect(scrollRegion.className).toContain('w-full')
    expect(composerLayer.className).toContain('absolute')
    expect(composerLayer.className).toContain('bottom-[22px]')
    expect(composerLayer.className).toContain('left-0')
    expect(composerLayer.className).toContain('right-0')
    expect(composerLayer.className).toContain('z-30')
    expect(composerLayer.className).toContain('pointer-events-none')
    expect(composerLayer.className).toContain('w-full')
    expect(composerLayer.parentElement).toBe(scrollRegion)
    expect(composerWrapper?.className).toContain('w-full')
    expect(composerWrapper?.className).toContain('min-w-full')
    expect(composerWrapper?.className).not.toContain('mx-auto')
    expect(composerWrapper?.className).not.toContain('max-w-4xl')
  })
})
