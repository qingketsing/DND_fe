# DM Table Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone Next.js App Router frontend in `/home/qingke/dnd_fe` that restores or creates a session, renders Discord-style chat history, and sends messages to the existing Go backend.

**Architecture:** Create a small client-driven Next.js app with page-level state in `app/page.tsx`, typed API and storage helpers in `lib/`, and presentation-focused UI components in `components/`. Use local storage to restore the last `sessionId`, fall back to `POST /sessions`, and always treat backend `history` as authoritative after sends.

**Tech Stack:** Next.js App Router, TypeScript, Tailwind CSS, Vitest, React Testing Library

---

## Preflight Notes

- The current git root resolves to `/home/qingke`, which is unsafe for this project.
- Execute this plan inside a new repo rooted at `/home/qingke/dnd_fe`.
- Do not commit from the parent repo.
- Use `npm` for the first pass to avoid adding package-manager-specific repo metadata before the app exists.

### Task 1: Establish the frontend repo, toolchain, and smoke-test baseline

**Files:**
- Create: `/home/qingke/dnd_fe/.gitignore`
- Create: `/home/qingke/dnd_fe/package.json`
- Create: `/home/qingke/dnd_fe/tsconfig.json`
- Create: `/home/qingke/dnd_fe/next-env.d.ts`
- Create: `/home/qingke/dnd_fe/next.config.ts`
- Create: `/home/qingke/dnd_fe/postcss.config.mjs`
- Create: `/home/qingke/dnd_fe/tailwind.config.ts`
- Create: `/home/qingke/dnd_fe/vitest.config.ts`
- Create: `/home/qingke/dnd_fe/vitest.setup.ts`
- Create: `/home/qingke/dnd_fe/app/layout.tsx`
- Create: `/home/qingke/dnd_fe/app/page.tsx`
- Create: `/home/qingke/dnd_fe/app/globals.css`
- Test: `/home/qingke/dnd_fe/tests/smoke/home-page.test.tsx`

- [ ] **Step 1: Initialize an isolated git repo for the frontend**

Run:

```bash
git init /home/qingke/dnd_fe
git -C /home/qingke/dnd_fe status --short --branch
```

Expected:

- `Initialized empty Git repository` appears once
- branch is empty inside `/home/qingke/dnd_fe`

- [ ] **Step 2: Create the project and test harness configuration**

Write these baseline files:

`/home/qingke/dnd_fe/package.json`

```json
{
  "name": "dm-table-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "next": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "latest",
    "@testing-library/react": "latest",
    "@testing-library/user-event": "latest",
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "@vitejs/plugin-react": "latest",
    "autoprefixer": "latest",
    "jsdom": "latest",
    "postcss": "latest",
    "tailwindcss": "latest",
    "typescript": "latest",
    "vitest": "latest"
  }
}
```

`/home/qingke/dnd_fe/tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "es2022"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

`/home/qingke/dnd_fe/next-env.d.ts`

```ts
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// This file is auto-loaded by Next.js.
```

`/home/qingke/dnd_fe/next.config.ts`

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {}

export default nextConfig
```

`/home/qingke/dnd_fe/postcss.config.mjs`

```js
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
}
```

`/home/qingke/dnd_fe/tailwind.config.ts`

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {}
  },
  plugins: []
}

export default config
```

`/home/qingke/dnd_fe/vitest.config.ts`

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts']
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.')
    }
  }
})
```

`/home/qingke/dnd_fe/vitest.setup.ts`

```ts
import '@testing-library/jest-dom/vitest'
```

`/home/qingke/dnd_fe/.gitignore`

```gitignore
node_modules
.next
coverage
.env
.env.local
dist
```

- [ ] **Step 3: Install dependencies**

Run:

```bash
cd /home/qingke/dnd_fe
npm install
```

Expected:

- `package-lock.json` is created
- install completes without dependency resolution errors

- [ ] **Step 4: Write a failing smoke test for the landing shell**

Create `/home/qingke/dnd_fe/tests/smoke/home-page.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import HomePage from '@/app/page'

describe('HomePage', () => {
  it('renders the DM Table shell labels', () => {
    render(<HomePage />)

    expect(screen.getByText('DM Table')).toBeInTheDocument()
    expect(screen.getAllByText('# dm-table').length).toBeGreaterThan(0)
    expect(screen.getByText('Waiting on the DM')).toBeInTheDocument()
  })
})
```

- [ ] **Step 5: Run the smoke test and verify it fails for the right reason**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/smoke/home-page.test.tsx
```

Expected:

- FAIL because `HomePage` is missing or does not render the expected text

- [ ] **Step 6: Implement the minimal shell page and global styles**

Write these files:

`/home/qingke/dnd_fe/app/layout.tsx`

```tsx
import './globals.css'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'DM Table',
  description: 'Discord-style DM chat client'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

`/home/qingke/dnd_fe/app/page.tsx`

```tsx
export default function HomePage() {
  return (
    <main className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="grid min-h-screen grid-cols-[72px_260px_1fr]">
        <aside className="border-r border-[var(--border)] bg-[var(--bg-sidebar)] p-4">
          <div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-center font-semibold">
            DM
          </div>
        </aside>
        <section className="border-r border-[var(--border)] bg-[var(--bg-panel)] p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Campaign
          </p>
          <h1 className="mt-4 text-2xl font-semibold">DM Table</h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">Waiting on the DM</p>
          <p className="mt-6 text-sm text-[var(--text-secondary)]"># dm-table</p>
        </section>
        <section className="bg-[var(--bg-panel-2)] p-6">
          <header className="border-b border-[var(--border)] pb-4">
            <h2 className="text-xl font-semibold"># dm-table</h2>
          </header>
        </section>
      </div>
    </main>
  )
}
```

`/home/qingke/dnd_fe/app/globals.css`

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-app: #1e1f29;
  --bg-sidebar: #171821;
  --bg-panel: #202332;
  --bg-panel-2: #2a2e42;
  --bg-input: #262a3b;
  --text-primary: #f3f4fb;
  --text-secondary: #aeb3c8;
  --text-muted: #7f86a3;
  --accent: #7c5cff;
  --accent-soft: rgba(124, 92, 255, 0.16);
  --border: rgba(255, 255, 255, 0.08);
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100%;
  background: radial-gradient(circle at top, rgba(124, 92, 255, 0.14), transparent 32%),
    var(--bg-app);
  color: var(--text-primary);
  font-family: ui-sans-serif, system-ui, sans-serif;
}
```

- [ ] **Step 7: Run the smoke test and verify it passes**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/smoke/home-page.test.tsx
```

Expected:

- PASS

- [ ] **Step 8: Commit the baseline**

Run:

```bash
cd /home/qingke/dnd_fe
git add .
git commit -m "chore: scaffold nextjs frontend baseline"
```

### Task 2: Add typed backend helpers and storage with unit tests

**Files:**
- Create: `/home/qingke/dnd_fe/lib/types.ts`
- Create: `/home/qingke/dnd_fe/lib/api.ts`
- Create: `/home/qingke/dnd_fe/lib/session-storage.ts`
- Test: `/home/qingke/dnd_fe/tests/lib/api.test.ts`
- Test: `/home/qingke/dnd_fe/tests/lib/session-storage.test.ts`

- [ ] **Step 1: Write the failing storage tests**

Create `/home/qingke/dnd_fe/tests/lib/session-storage.test.ts`:

```ts
import {
  clearStoredSessionId,
  readStoredSessionId,
  writeStoredSessionId
} from '@/lib/session-storage'

describe('session storage helpers', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('reads and writes a session id', () => {
    writeStoredSessionId('session-123')
    expect(readStoredSessionId()).toBe('session-123')
  })

  it('returns null when storage is empty', () => {
    expect(readStoredSessionId()).toBeNull()
  })

  it('clears the stored session id', () => {
    writeStoredSessionId('session-123')
    clearStoredSessionId()
    expect(readStoredSessionId()).toBeNull()
  })
})
```

- [ ] **Step 2: Write the failing API tests**

Create `/home/qingke/dnd_fe/tests/lib/api.test.ts`:

```ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSession, getSession, sendMessage } from '@/lib/api'

const sessionResponse = {
  id: 'sess-1',
  channel: 'dm-table',
  history: [],
  created_at: '2026-04-08T00:00:00Z',
  updated_at: '2026-04-08T00:00:00Z'
}

describe('api helpers', () => {
  const originalFetch = global.fetch

  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_API_BASE_URL', 'http://localhost:8080')
  })

  afterEach(() => {
    global.fetch = originalFetch
    vi.unstubAllEnvs()
  })

  it('creates a session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(createSession()).resolves.toEqual(sessionResponse)
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:8080/sessions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })
  })

  it('restores a session', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(getSession('sess-1')).resolves.toEqual(sessionResponse)
  })

  it('sends a message', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => sessionResponse
    }) as typeof fetch

    await expect(
      sendMessage('sess-1', {
        userId: 'user-1',
        userName: 'Player',
        content: 'Open the door'
      })
    ).resolves.toEqual(sessionResponse)
  })

  it('throws a readable error for non-2xx responses', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
      text: async () => 'boom'
    }) as typeof fetch

    await expect(createSession()).rejects.toThrow('Request failed: 500 Internal Server Error')
  })
})
```

- [ ] **Step 3: Run the lib tests to verify they fail**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/lib/api.test.ts tests/lib/session-storage.test.ts
```

Expected:

- FAIL because helper modules do not exist yet

- [ ] **Step 4: Implement the typed helpers**

Write `/home/qingke/dnd_fe/lib/types.ts`:

```ts
export type HistoryRecord = {
  id: string
  user: {
    id: string
    name: string
  }
  message: {
    content: string
  }
  sequence: number
  source: 'user' | 'agent' | 'system'
  created_at: string
}

export type SessionResponse = {
  id: string
  channel: string
  history: HistoryRecord[]
  created_at: string
  updated_at: string
}

export type SendMessageInput = {
  userId: string
  userName: string
  content: string
}
```

Write `/home/qingke/dnd_fe/lib/session-storage.ts`:

```ts
const STORAGE_KEY = 'dm-table.session-id'

export function readStoredSessionId(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function writeStoredSessionId(sessionId: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, sessionId)
  } catch {
    // Ignore storage errors in the MVP.
  }
}

export function clearStoredSessionId(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors in the MVP.
  }
}
```

Write `/home/qingke/dnd_fe/lib/api.ts`:

```ts
import type { SendMessageInput, SessionResponse } from '@/lib/types'

function getBaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_API_BASE_URL
  if (!value) {
    throw new Error('NEXT_PUBLIC_API_BASE_URL is not configured')
  }
  return value.replace(/\/$/, '')
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${getBaseUrl()}${path}`, {
    headers: {
      'Content-Type': 'application/json'
    },
    ...init
  })

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText}`)
  }

  return response.json() as Promise<T>
}

export function createSession(): Promise<SessionResponse> {
  return request<SessionResponse>('/sessions', {
    method: 'POST'
  })
}

export function getSession(sessionId: string): Promise<SessionResponse> {
  return request<SessionResponse>(`/sessions/${sessionId}`)
}

export function sendMessage(
  sessionId: string,
  input: SendMessageInput
): Promise<SessionResponse> {
  return request<SessionResponse>(`/sessions/${sessionId}/messages`, {
    method: 'POST',
    body: JSON.stringify(input)
  })
}
```

- [ ] **Step 5: Run the lib tests and verify they pass**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/lib/api.test.ts tests/lib/session-storage.test.ts
```

Expected:

- PASS

- [ ] **Step 6: Commit the helper layer**

Run:

```bash
cd /home/qingke/dnd_fe
git add .
git commit -m "feat: add typed api and storage helpers"
```

### Task 3: Build the app shell, visual components, and message formatting

**Files:**
- Create: `/home/qingke/dnd_fe/components/app-shell.tsx`
- Create: `/home/qingke/dnd_fe/components/server-rail.tsx`
- Create: `/home/qingke/dnd_fe/components/channel-sidebar.tsx`
- Create: `/home/qingke/dnd_fe/components/chat-header.tsx`
- Create: `/home/qingke/dnd_fe/components/message-list.tsx`
- Create: `/home/qingke/dnd_fe/lib/message-view-model.ts`
- Test: `/home/qingke/dnd_fe/tests/components/message-list.test.tsx`
- Test: `/home/qingke/dnd_fe/tests/components/channel-sidebar.test.tsx`

- [ ] **Step 1: Write the failing component tests**

Create `/home/qingke/dnd_fe/tests/components/channel-sidebar.test.tsx`:

```tsx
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

    expect(screen.getByText('# dm-table')).toBeInTheDocument()
    expect(screen.getByText('sess-1')).toBeInTheDocument()
    expect(screen.getByText('Connected')).toBeInTheDocument()
  })
})
```

Create `/home/qingke/dnd_fe/tests/components/message-list.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run the component tests and verify they fail**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/components/channel-sidebar.test.tsx tests/components/message-list.test.tsx
```

Expected:

- FAIL because the visual components do not exist yet

- [ ] **Step 3: Implement the formatting helpers and presentational components**

Write `/home/qingke/dnd_fe/lib/message-view-model.ts`:

```ts
export function getAvatarInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?'
}

export function formatMessageTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit'
  }).format(new Date(iso))
}
```

Write `/home/qingke/dnd_fe/components/app-shell.tsx`:

```tsx
import type { ReactNode } from 'react'

export function AppShell({
  rail,
  sidebar,
  header,
  messages,
  composer
}: {
  rail: ReactNode
  sidebar: ReactNode
  header: ReactNode
  messages: ReactNode
  composer: ReactNode
}) {
  return (
    <main className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[72px_260px_1fr]">
        <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-sidebar)] md:block">
          {rail}
        </aside>
        <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-panel)] md:block">
          {sidebar}
        </aside>
        <section className="flex min-h-screen flex-col bg-[var(--bg-panel-2)]">
          {header}
          <div className="flex-1 overflow-hidden">{messages}</div>
          {composer}
        </section>
      </div>
    </main>
  )
}
```

Write `/home/qingke/dnd_fe/components/server-rail.tsx`:

```tsx
export function ServerRail() {
  return (
    <div className="flex h-full flex-col items-center gap-4 p-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] font-semibold text-white">
        DM
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-sm text-[var(--text-primary)]">
        C
      </div>
      <div className="h-10 w-1 rounded-full bg-[var(--accent)]" />
    </div>
  )
}
```

Write `/home/qingke/dnd_fe/components/channel-sidebar.tsx`:

```tsx
export function ChannelSidebar({
  sessionId,
  subtitle,
  statusLabel
}: {
  sessionId: string | null
  subtitle: string
  statusLabel: string
}) {
  return (
    <div className="flex h-full flex-col p-6">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Campaign</p>
      <h1 className="mt-4 text-2xl font-semibold">DM Table</h1>
      <p className="mt-3 text-sm text-[var(--text-secondary)]"># dm-table</p>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</p>
      <div className="mt-8 rounded-2xl border border-[var(--border)] bg-black/10 p-4">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Session</p>
        <p className="mt-2 break-all text-sm text-[var(--text-primary)]">{sessionId ?? 'Pending'}</p>
        <p className="mt-4 text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Status</p>
        <p className="mt-2 text-sm text-[var(--text-primary)]">{statusLabel}</p>
      </div>
    </div>
  )
}
```

Write `/home/qingke/dnd_fe/components/chat-header.tsx`:

```tsx
export function ChatHeader({ statusLabel }: { statusLabel: string }) {
  return (
    <header className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
      <div>
        <h2 className="text-lg font-semibold"># dm-table</h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Ask rules, lore, and actions in-character.
        </p>
      </div>
      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
        <span>{statusLabel}</span>
      </div>
    </header>
  )
}
```

Write `/home/qingke/dnd_fe/components/message-list.tsx`:

```tsx
import { useEffect, useRef } from 'react'
import { formatMessageTime, getAvatarInitial } from '@/lib/message-view-model'
import type { HistoryRecord } from '@/lib/types'

export function MessageList({ history }: { history: HistoryRecord[] }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = containerRef.current
    if (node) {
      node.scrollTop = node.scrollHeight
    }
  }, [history])

  return (
    <div ref={containerRef} className="h-full overflow-y-auto px-6 py-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        {history.map((entry) => {
          const isAgent = entry.source === 'agent'
          const isSystem = entry.source === 'system'

          return (
            <article
              key={entry.id}
              className={[
                'rounded-2xl px-4 py-3',
                isAgent ? 'border border-[var(--border)] bg-[var(--accent-soft)]/80' : '',
                isSystem ? 'text-sm text-[var(--text-muted)]' : 'bg-transparent'
              ].join(' ')}
            >
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/20 text-sm font-semibold">
                  {getAvatarInitial(entry.user.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[var(--text-primary)]">{entry.user.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatMessageTime(entry.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--text-secondary)]">
                    {entry.message.content}
                  </p>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Update the home page to use the new shell components**

Write `/home/qingke/dnd_fe/app/page.tsx`:

```tsx
'use client'

import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'

const previewHistory = [
  {
    id: 'preview-1',
    user: { id: 'user-1', name: 'Player' },
    message: { content: 'Is there any trace left on the altar?' },
    sequence: 1,
    source: 'user' as const,
    created_at: '2026-04-08T00:00:00Z'
  },
  {
    id: 'preview-2',
    user: { id: 'dm', name: 'DM Agent' },
    message: { content: 'A thin layer of ash suggests a ritual ended only hours ago.' },
    sequence: 2,
    source: 'agent' as const,
    created_at: '2026-04-08T00:00:05Z'
  }
]

export default function HomePage() {
  return (
    <AppShell
      rail={<ServerRail />}
      sidebar={
        <ChannelSidebar
          sessionId={null}
          subtitle="Ask rules, lore, and actions in-character."
          statusLabel="Waiting on the DM"
        />
      }
      header={<ChatHeader statusLabel="Waiting on the DM" />}
      messages={<MessageList history={previewHistory} />}
      composer={<div className="border-t border-[var(--border)] px-6 py-5 text-sm text-[var(--text-muted)]">Composer pending</div>}
    />
  )
}
```

- [ ] **Step 5: Run the component tests and smoke test**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/components/channel-sidebar.test.tsx tests/components/message-list.test.tsx tests/smoke/home-page.test.tsx
```

Expected:

- PASS

- [ ] **Step 6: Commit the visual shell**

Run:

```bash
cd /home/qingke/dnd_fe
git add .
git commit -m "feat: build discord-style chat shell"
```

### Task 4: Implement session restore and create flows in the page

**Files:**
- Modify: `/home/qingke/dnd_fe/app/page.tsx`
- Test: `/home/qingke/dnd_fe/tests/app/page-session-init.test.tsx`

- [ ] **Step 1: Write the failing page initialization tests**

Create `/home/qingke/dnd_fe/tests/app/page-session-init.test.tsx`:

```tsx
import { render, screen, waitFor } from '@testing-library/react'
import HomePage from '@/app/page'
import * as api from '@/lib/api'
import * as storage from '@/lib/session-storage'
import { vi } from 'vitest'

vi.mock('@/lib/api')
vi.mock('@/lib/session-storage')

const sessionResponse = {
  id: 'sess-1',
  channel: 'dm-table',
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

describe('HomePage session initialization', () => {
  it('restores a saved session on load', async () => {
    vi.mocked(storage.readStoredSessionId).mockReturnValue('sess-1')
    vi.mocked(api.getSession).mockResolvedValue(sessionResponse)

    render(<HomePage />)

    await waitFor(() => {
      expect(screen.getByText('Connected')).toBeInTheDocument()
    })

    expect(api.getSession).toHaveBeenCalledWith('sess-1')
    expect(screen.getByText('The hall is silent.')).toBeInTheDocument()
  })

  it('creates a new session when restore fails', async () => {
    vi.mocked(storage.readStoredSessionId).mockReturnValue('stale-session')
    vi.mocked(api.getSession).mockRejectedValue(new Error('not found'))
    vi.mocked(api.createSession).mockResolvedValue(sessionResponse)

    render(<HomePage />)

    await waitFor(() => {
      expect(api.createSession).toHaveBeenCalled()
    })

    expect(storage.clearStoredSessionId).toHaveBeenCalled()
    expect(storage.writeStoredSessionId).toHaveBeenCalledWith('sess-1')
  })
})
```

- [ ] **Step 2: Run the page initialization test and verify it fails**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/app/page-session-init.test.tsx
```

Expected:

- FAIL because the page does not initialize state or call the helpers yet

- [ ] **Step 3: Implement the page state and init flow**

Replace `/home/qingke/dnd_fe/app/page.tsx` with:

```tsx
'use client'

import { useEffect, useState } from 'react'
import { createSession, getSession } from '@/lib/api'
import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'
import { clearStoredSessionId, readStoredSessionId, writeStoredSessionId } from '@/lib/session-storage'
import type { HistoryRecord } from '@/lib/types'

type ChatPageState = {
  sessionId: string | null
  history: HistoryRecord[]
  creatingSession: boolean
  sendingMessage: boolean
  initialized: boolean
  error: string | null
}

const initialState: ChatPageState = {
  sessionId: null,
  history: [],
  creatingSession: true,
  sendingMessage: false,
  initialized: false,
  error: null
}

function getStatusLabel(state: ChatPageState): string {
  if (state.creatingSession) return 'Connecting'
  if (state.sendingMessage) return 'Thinking'
  if (state.error && state.initialized) return 'Error'
  return 'Connected'
}

export default function HomePage() {
  const [state, setState] = useState<ChatPageState>(initialState)

  useEffect(() => {
    let active = true

    async function initialize() {
      const savedSessionId = readStoredSessionId()

      if (savedSessionId) {
        try {
          const restored = await getSession(savedSessionId)
          if (!active) return

          setState({
            sessionId: restored.id,
            history: restored.history,
            creatingSession: false,
            sendingMessage: false,
            initialized: true,
            error: null
          })
          return
        } catch {
          clearStoredSessionId()
        }
      }

      try {
        const created = await createSession()
        if (!active) return

        writeStoredSessionId(created.id)
        setState({
          sessionId: created.id,
          history: created.history,
          creatingSession: false,
          sendingMessage: false,
          initialized: true,
          error: null
        })
      } catch {
        if (!active) return

        setState((current) => ({
          ...current,
          creatingSession: false,
          initialized: false,
          error: 'Could not start a session. Check the backend connection.'
        }))
      }
    }

    initialize()

    return () => {
      active = false
    }
  }, [])

  return (
    <AppShell
      rail={<ServerRail />}
      sidebar={
        <ChannelSidebar
          sessionId={state.sessionId}
          subtitle="Ask rules, lore, and actions in-character."
          statusLabel={getStatusLabel(state)}
        />
      }
      header={<ChatHeader statusLabel={getStatusLabel(state)} />}
      messages={<MessageList history={state.history} />}
      composer={<div className="border-t border-[var(--border)] px-6 py-5 text-sm text-[var(--text-muted)]">Composer pending</div>}
    />
  )
}
```

- [ ] **Step 4: Re-run the initialization tests**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/app/page-session-init.test.tsx
```

Expected:

- PASS

- [ ] **Step 5: Commit the session initialization flow**

Run:

```bash
cd /home/qingke/dnd_fe
git add .
git commit -m "feat: restore or create chat sessions on load"
```

### Task 5: Implement the message composer and send-message behavior

**Files:**
- Create: `/home/qingke/dnd_fe/components/message-input.tsx`
- Modify: `/home/qingke/dnd_fe/app/page.tsx`
- Test: `/home/qingke/dnd_fe/tests/components/message-input.test.tsx`
- Test: `/home/qingke/dnd_fe/tests/app/page-send-message.test.tsx`

- [ ] **Step 1: Write the failing input keyboard test**

Create `/home/qingke/dnd_fe/tests/components/message-input.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MessageInput } from '@/components/message-input'
import { vi } from 'vitest'

describe('MessageInput', () => {
  it('submits on Enter and keeps newline on Shift+Enter', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    render(<MessageInput disabled={false} error={null} onSubmit={onSubmit} sending={false} />)

    const input = screen.getByPlaceholderText('Send a message to the DM...')

    await user.type(input, 'Scout ahead{shift>}{enter}{/shift}quietly')
    expect(input).toHaveValue('Scout ahead\nquietly')

    await user.type(input, '{enter}')

    expect(onSubmit).toHaveBeenCalledWith('Scout ahead\nquietly')
    expect(input).toHaveValue('')
  })
})
```

- [ ] **Step 2: Write the failing page send-message tests**

Create `/home/qingke/dnd_fe/tests/app/page-send-message.test.tsx`:

```tsx
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import HomePage from '@/app/page'
import * as api from '@/lib/api'
import * as storage from '@/lib/session-storage'
import { vi } from 'vitest'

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
```

- [ ] **Step 3: Run the send-flow tests and verify they fail**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/components/message-input.test.tsx tests/app/page-send-message.test.tsx
```

Expected:

- FAIL because the composer does not exist and the page cannot send messages

- [ ] **Step 4: Implement the message composer**

Write `/home/qingke/dnd_fe/components/message-input.tsx`:

```tsx
import { useState, type KeyboardEvent } from 'react'

export function MessageInput({
  disabled,
  error,
  onSubmit,
  sending
}: {
  disabled: boolean
  error: string | null
  onSubmit: (value: string) => Promise<boolean> | boolean
  sending: boolean
}) {
  const [draft, setDraft] = useState('')

  async function submit() {
    const value = draft.trim()
    if (!value || disabled || sending) return

    const didSend = await onSubmit(draft)
    if (didSend) {
      setDraft('')
    }
  }

  async function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      await submit()
    }
  }

  return (
    <div className="border-t border-[var(--border)] px-6 py-5">
      {error ? (
        <div className="mb-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-2 text-sm text-red-200">
          {error}
        </div>
      ) : null}
      <div className="rounded-[24px] border border-[var(--border)] bg-[var(--bg-input)] p-3">
        <textarea
          className="min-h-28 w-full resize-none border-0 bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
          disabled={disabled}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Send a message to the DM..."
          value={draft}
        />
        <div className="mt-3 flex items-center justify-end">
          <button
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
            disabled={disabled || sending || draft.trim().length === 0}
            onClick={() => void submit()}
            type="button"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Wire send-message behavior into the page**

Update `/home/qingke/dnd_fe/app/page.tsx`:

```tsx
'use client'

import { useEffect, useState } from 'react'
import { createSession, getSession, sendMessage } from '@/lib/api'
import { AppShell } from '@/components/app-shell'
import { ChannelSidebar } from '@/components/channel-sidebar'
import { ChatHeader } from '@/components/chat-header'
import { MessageInput } from '@/components/message-input'
import { MessageList } from '@/components/message-list'
import { ServerRail } from '@/components/server-rail'
import { clearStoredSessionId, readStoredSessionId, writeStoredSessionId } from '@/lib/session-storage'
import type { HistoryRecord } from '@/lib/types'

type ChatPageState = {
  sessionId: string | null
  history: HistoryRecord[]
  creatingSession: boolean
  sendingMessage: boolean
  initialized: boolean
  error: string | null
}

const initialState: ChatPageState = {
  sessionId: null,
  history: [],
  creatingSession: true,
  sendingMessage: false,
  initialized: false,
  error: null
}

function getStatusLabel(state: ChatPageState): string {
  if (state.creatingSession) return 'Connecting'
  if (state.sendingMessage) return 'Thinking'
  if (state.error && state.initialized) return 'Error'
  return 'Connected'
}

export default function HomePage() {
  const [state, setState] = useState<ChatPageState>(initialState)

  useEffect(() => {
    let active = true

    async function initialize() {
      const savedSessionId = readStoredSessionId()

      if (savedSessionId) {
        try {
          const restored = await getSession(savedSessionId)
          if (!active) return

          setState({
            sessionId: restored.id,
            history: restored.history,
            creatingSession: false,
            sendingMessage: false,
            initialized: true,
            error: null
          })
          return
        } catch {
          clearStoredSessionId()
        }
      }

      try {
        const created = await createSession()
        if (!active) return

        writeStoredSessionId(created.id)
        setState({
          sessionId: created.id,
          history: created.history,
          creatingSession: false,
          sendingMessage: false,
          initialized: true,
          error: null
        })
      } catch {
        if (!active) return

        setState((current) => ({
          ...current,
          creatingSession: false,
          initialized: false,
          error: 'Could not start a session. Check the backend connection.'
        }))
      }
    }

    initialize()

    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(content: string): Promise<boolean> {
    if (!state.sessionId || !state.initialized || state.sendingMessage) {
      return false
    }

    setState((current) => ({
      ...current,
      sendingMessage: true,
      error: null
    }))

    try {
      const response = await sendMessage(state.sessionId, {
        userId: 'user-1',
        userName: 'Player',
        content: content.trim()
      })

      setState((current) => ({
        ...current,
        history: response.history,
        sendingMessage: false,
        error: null
      }))

      return true
    } catch {
      setState((current) => ({
        ...current,
        sendingMessage: false,
        error: 'Message failed to send. Try again.'
      }))
      return false
    }
  }

  return (
    <AppShell
      rail={<ServerRail />}
      sidebar={
        <ChannelSidebar
          sessionId={state.sessionId}
          subtitle="Ask rules, lore, and actions in-character."
          statusLabel={getStatusLabel(state)}
        />
      }
      header={<ChatHeader statusLabel={getStatusLabel(state)} />}
      messages={<MessageList history={state.history} />}
      composer={
        <MessageInput
          disabled={!state.initialized || state.creatingSession}
          error={state.error}
          onSubmit={handleSubmit}
          sending={state.sendingMessage}
        />
      }
    />
  )
}
```

- [ ] **Step 6: Run the send-flow tests and verify they pass**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/components/message-input.test.tsx tests/app/page-send-message.test.tsx
```

Expected:

- PASS

- [ ] **Step 7: Commit the send flow**

Run:

```bash
cd /home/qingke/dnd_fe
git add .
git commit -m "feat: send chat messages from the dm table"
```

### Task 6: Polish responsiveness, error presentation, and final verification

**Files:**
- Modify: `/home/qingke/dnd_fe/app/globals.css`
- Modify: `/home/qingke/dnd_fe/components/app-shell.tsx`
- Modify: `/home/qingke/dnd_fe/components/message-list.tsx`
- Modify: `/home/qingke/dnd_fe/components/server-rail.tsx`
- Test: `/home/qingke/dnd_fe/tests/smoke/home-page.test.tsx`

- [ ] **Step 1: Write a failing smoke assertion for mobile-first accessibility**

Update `/home/qingke/dnd_fe/tests/smoke/home-page.test.tsx`:

```tsx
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
```

- [ ] **Step 2: Run the smoke test and verify the new assertion fails if the composer is missing**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test -- tests/smoke/home-page.test.tsx
```

Expected:

- PASS if Task 5 is complete
- otherwise FAIL because the composer is not rendered yet

- [ ] **Step 3: Tighten the final responsive and visual styling**

Update `/home/qingke/dnd_fe/components/app-shell.tsx`:

```tsx
import type { ReactNode } from 'react'

export function AppShell({
  rail,
  sidebar,
  header,
  messages,
  composer
}: {
  rail: ReactNode
  sidebar: ReactNode
  header: ReactNode
  messages: ReactNode
  composer: ReactNode
}) {
  return (
    <main className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <div className="grid min-h-screen grid-cols-1 md:grid-cols-[72px_260px_1fr]">
        <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-sidebar)] md:block">
          {rail}
        </aside>
        <aside className="hidden border-r border-[var(--border)] bg-[var(--bg-panel)] md:block">
          {sidebar}
        </aside>
        <section className="flex min-h-screen min-w-0 flex-col bg-[var(--bg-panel-2)]">
          {header}
          <div className="min-h-0 flex-1 overflow-hidden">{messages}</div>
          {composer}
        </section>
      </div>
    </main>
  )
}
```

Update `/home/qingke/dnd_fe/components/server-rail.tsx`:

```tsx
export function ServerRail() {
  return (
    <div className="flex h-full flex-col items-center gap-4 p-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)] font-semibold text-white shadow-[0_10px_35px_rgba(124,92,255,0.35)]">
        DM
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-white/5 text-sm text-[var(--text-primary)]">
        C
      </div>
      <div className="h-10 w-1 rounded-full bg-[var(--accent)]" />
    </div>
  )
}
```

Update `/home/qingke/dnd_fe/components/message-list.tsx` to add a friendly empty state:

```tsx
import { useEffect, useRef } from 'react'
import { formatMessageTime, getAvatarInitial } from '@/lib/message-view-model'
import type { HistoryRecord } from '@/lib/types'

export function MessageList({ history }: { history: HistoryRecord[] }) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = containerRef.current
    if (node) {
      node.scrollTop = node.scrollHeight
    }
  }, [history])

  if (history.length === 0) {
    return (
      <div className="flex h-full items-center justify-center px-6 py-10">
        <div className="max-w-md rounded-3xl border border-[var(--border)] bg-black/10 px-6 py-8 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">Channel Ready</p>
          <h3 className="mt-3 text-xl font-semibold text-[var(--text-primary)]">The table is quiet.</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
            Start the scene with a question, an action, or a rules lookup.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div ref={containerRef} className="h-full overflow-y-auto px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto flex max-w-4xl flex-col gap-4">
        {history.map((entry) => {
          const isAgent = entry.source === 'agent'
          const isSystem = entry.source === 'system'

          return (
            <article
              key={entry.id}
              className={[
                'rounded-2xl px-4 py-3',
                isAgent ? 'border border-[var(--border)] bg-[var(--accent-soft)]/80 shadow-[inset_3px_0_0_var(--accent)]' : '',
                isSystem ? 'text-sm text-[var(--text-muted)]' : 'bg-transparent'
              ].join(' ')}
            >
              <div className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/20 text-sm font-semibold">
                  {getAvatarInitial(entry.user.name)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-[var(--text-primary)]">{entry.user.name}</span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {formatMessageTime(entry.created_at)}
                    </span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--text-secondary)]">
                    {entry.message.content}
                  </p>
                </div>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
```

Update `/home/qingke/dnd_fe/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --bg-app: #1e1f29;
  --bg-sidebar: #171821;
  --bg-panel: #202332;
  --bg-panel-2: #2a2e42;
  --bg-input: #262a3b;
  --text-primary: #f3f4fb;
  --text-secondary: #aeb3c8;
  --text-muted: #7f86a3;
  --accent: #7c5cff;
  --accent-hover: #9277ff;
  --accent-soft: rgba(124, 92, 255, 0.16);
  --border: rgba(255, 255, 255, 0.08);
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100%;
  background:
    radial-gradient(circle at top, rgba(124, 92, 255, 0.14), transparent 32%),
    linear-gradient(180deg, #25283a 0%, #1e1f29 42%, #171821 100%);
  color: var(--text-primary);
  font-family: ui-sans-serif, system-ui, sans-serif;
}

body {
  overflow: hidden;
}

textarea::placeholder {
  color: var(--text-muted);
}
```

- [ ] **Step 4: Run the full test suite**

Run:

```bash
cd /home/qingke/dnd_fe
npm run test
```

Expected:

- all tests PASS

- [ ] **Step 5: Run the production build**

Run:

```bash
cd /home/qingke/dnd_fe
npm run build
```

Expected:

- Next.js production build completes successfully

- [ ] **Step 6: Commit the MVP**

Run:

```bash
cd /home/qingke/dnd_fe
git add .
git commit -m "feat: complete dm table frontend mvp"
```

## Self-Review

- Spec coverage: the plan covers repo setup, Next.js scaffold, shell UI, typed API helpers, session restoration, session creation fallback, send-message flow, keyboard behavior, error states, and final verification.
- Placeholder scan: there are no `TODO`, `TBD`, or deferred implementation markers.
- Type consistency: `SessionResponse`, `HistoryRecord`, `SendMessageInput`, page state fields, and `MessageInput` props are consistent across tasks.

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-04-08-dm-table-frontend.md`. Two execution options:

**1. Subagent-Driven (recommended)** - I dispatch a fresh subagent per task, review between tasks, fast iteration

**2. Inline Execution** - Execute tasks in this session using executing-plans, batch execution with checkpoints

**Which approach?**
