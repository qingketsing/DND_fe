# Auth and Multi-Session Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the current Next.js chat MVP into a cookie-authenticated frontend with login, register, current-user initialization, session list, session detail, message sending, and baseline error handling.

**Architecture:** Keep the existing Discord-style chat UI and same-origin `/api/*` proxy pattern. Add an auth provider for `/auth/me`, route the app into auth and authenticated page groups, update API helpers to the documented backend contract, and reuse the current chat shell as the `/sessions/[id]` detail page.

**Tech Stack:** Next.js App Router, TypeScript, React, Tailwind CSS, Vitest, React Testing Library

---

## File Map

- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/types.ts`
  - add auth, user, session-list, and corrected send-message types
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/api.ts`
  - add auth/session API calls and normalize `credentials: 'include'`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/server-api.ts`
  - forward `cookie` and `set-cookie`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/error-messages.ts`
  - map backend `error.code` to UI copy
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/auth-context.tsx`
  - current-user provider and auth helpers
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(auth)/layout.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(auth)/login/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(auth)/register/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/layout.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/sessions/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/sessions/[id]/page.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/page.tsx`
  - redirect entry page
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/register/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/login/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/logout/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/me/route.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/sessions/route.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/sessions/[id]/route.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/sessions/[id]/messages/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/auth-card.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/login-form.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/register-form.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/session-list/session-list-shell.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/session-list/session-list.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/session-list/new-session-button.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/user/user-menu.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/channel-sidebar.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/chat-header.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/message-input.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/api.test.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/server-api.test.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/auth-context.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/components/auth/login-form.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/components/auth/register-form.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/login-page.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/register-page.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/sessions-page.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/session-detail-page.test.tsx`

### Task 1: Correct the API contract and cookie proxy layer

**Files:**
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/types.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/api.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/server-api.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/error-messages.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/api.test.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/server-api.test.ts`

- [ ] **Step 1: Write the failing API tests**

Add cases to `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/api.test.ts` for:

```ts
it('sends only content when posting a message', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ id: 'session_1', user_id: 'user_1', title: 'New', channel: 'web', history: [], created_at: '', updated_at: '' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  )

  vi.stubGlobal('fetch', fetchMock)

  await sendMessage('session_1', { content: 'hello' })

  expect(fetchMock).toHaveBeenCalledWith(
    '/api/sessions/session_1/messages',
    expect.objectContaining({
      method: 'POST',
      credentials: 'include',
      body: JSON.stringify({ content: 'hello' })
    })
  )
})

it('includes credentials when requesting current user', async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify({ success: true, message: 'ok', user: { id: 'u1', email: 'a@opencumt.org', display_name: 'Q' } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  )

  vi.stubGlobal('fetch', fetchMock)

  await getCurrentUser()

  expect(fetchMock).toHaveBeenCalledWith(
    '/api/auth/me',
    expect.objectContaining({ credentials: 'include' })
  )
})
```

Add cases to `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/server-api.test.ts` for:

```ts
it('forwards incoming cookie header upstream', async () => {
  const request = new Request('http://localhost/api/auth/me', {
    headers: { cookie: 'session=abc' }
  })

  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }))
  vi.stubGlobal('fetch', fetchMock)

  await proxyJsonRequest(request, '/auth/me')

  expect(fetchMock).toHaveBeenCalledWith(
    expect.any(String),
    expect.objectContaining({
      headers: expect.objectContaining({ cookie: 'session=abc' })
    })
  )
})

it('copies set-cookie from upstream response', async () => {
  const upstream = new Response('{}', { status: 200 })
  upstream.headers.set('set-cookie', 'session=abc; Path=/; HttpOnly')

  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(upstream))

  const response = await proxyJsonRequest(new Request('http://localhost/api/auth/login', { method: 'POST' }), '/auth/login')

  expect(response.headers.get('set-cookie')).toContain('session=abc')
})
```

- [ ] **Step 2: Run the targeted tests and verify they fail**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/lib/api.test.ts tests/lib/server-api.test.ts
```

Expected:

- FAIL because `sendMessage` still posts `user_id` and `user_name`
- FAIL because `credentials: 'include'` is missing on some helper calls
- FAIL because proxy does not forward `cookie` or `set-cookie`

- [ ] **Step 3: Implement the minimal type and helper updates**

Update `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/types.ts` to include:

```ts
export type CurrentUser = {
  id: string
  email: string
  display_name: string
}

export type AuthSuccessResponse = {
  success: true
  message: string
  user: CurrentUser
}

export type LogoutSuccessResponse = {
  success: true
  message: string
}

export type ApiErrorResponse = {
  error: {
    code: string
    message: string
  }
}

export type SessionListItem = {
  id: string
  title: string
  channel: string
  updated_at: string
}

export type SessionListResponse = {
  items: SessionListItem[]
}

export type SessionResponse = {
  id: string
  user_id: string
  title: string
  channel: string
  history: HistoryRecord[]
  created_at: string
  updated_at: string
}

export type SendMessageInput = {
  content: string
}
```

Update `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/api.ts` with auth/session helpers:

```ts
function buildInit(init?: RequestInit): RequestInit {
  return {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...init
  }
}

export function getCurrentUser(): Promise<AuthSuccessResponse> {
  return request('/api/auth/me', buildInit())
}

export function login(input: { email: string; password: string }): Promise<AuthSuccessResponse> {
  return request('/api/auth/login', buildInit({ method: 'POST', body: JSON.stringify(input) }))
}

export function register(input: {
  email: string
  password: string
  confirm_password: string
  display_name: string
}): Promise<AuthSuccessResponse> {
  return request('/api/auth/register', buildInit({ method: 'POST', body: JSON.stringify(input) }))
}

export function logout(): Promise<LogoutSuccessResponse> {
  return request('/api/auth/logout', buildInit({ method: 'POST' }))
}

export function getSessions(): Promise<SessionListResponse> {
  return request('/api/sessions', buildInit())
}

export function sendMessage(sessionId: string, input: SendMessageInput): Promise<SessionResponse> {
  return request(`/api/sessions/${sessionId}/messages`, buildInit({
    method: 'POST',
    body: JSON.stringify({ content: input.content })
  }))
}
```

Update `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/server-api.ts` to forward cookies:

```ts
function copyRequestHeaders(request: Request): Headers {
  const headers = new Headers()
  const contentType = request.headers.get('content-type')
  const cookie = request.headers.get('cookie')

  if (contentType) headers.set('content-type', contentType)
  if (cookie) headers.set('cookie', cookie)

  return headers
}

const setCookie = upstream.headers.get('set-cookie')
if (setCookie) responseHeaders.set('set-cookie', setCookie)
```

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/error-messages.ts`:

```ts
const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: 'Invalid email or password.',
  email_already_registered: 'This email is already registered.',
  weak_password: 'Password does not meet the requirements.',
  password_mismatch: 'Passwords do not match.',
  unauthorized: 'Please log in again.',
  session_not_found: 'This session does not exist.',
  session_forbidden: 'You do not have access to this session.',
  internal_error: 'Something went wrong. Try again.'
}

export function getErrorMessage(code?: string, fallback?: string): string {
  if (code && ERROR_MESSAGES[code]) return ERROR_MESSAGES[code]
  return fallback ?? 'Something went wrong. Try again.'
}
```

- [ ] **Step 4: Run the targeted tests and verify they pass**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/lib/api.test.ts tests/lib/server-api.test.ts
```

Expected:

- PASS

- [ ] **Step 5: Commit the contract and proxy update**

```bash
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp add lib/types.ts lib/api.ts lib/server-api.ts lib/error-messages.ts tests/lib/api.test.ts tests/lib/server-api.test.ts
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp commit -m "Add auth and cookie-aware API helpers"
```

### Task 2: Add auth state initialization and auth proxy routes

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/auth-context.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/register/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/login/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/logout/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/auth/me/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/auth-context.test.tsx`

- [ ] **Step 1: Write the failing auth-context test**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/auth-context.test.tsx`:

```tsx
it('hydrates authenticated user from /auth/me', async () => {
  vi.mock('@/lib/api', () => ({
    getCurrentUser: vi.fn().mockResolvedValue({
      success: true,
      message: 'ok',
      user: { id: 'u1', email: 'u@opencumt.org', display_name: 'Qingke' }
    }),
    logout: vi.fn().mockResolvedValue({ success: true, message: 'ok' })
  }))

  render(
    <AuthProvider>
      <AuthConsumerProbe />
    </AuthProvider>
  )

  expect(await screen.findByText('Qingke')).toBeInTheDocument()
})

it('treats unauthorized /auth/me as logged-out state', async () => {
  vi.mock('@/lib/api', () => ({
    getCurrentUser: vi.fn().mockRejectedValue({ code: 'unauthorized', status: 401 }),
    logout: vi.fn()
  }))

  render(
    <AuthProvider>
      <AuthConsumerProbe />
    </AuthProvider>
  )

  expect(await screen.findByText('guest')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run the auth-context test and verify it fails**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/lib/auth-context.test.tsx
```

Expected:

- FAIL because `AuthProvider` and `useAuth` do not exist yet

- [ ] **Step 3: Implement auth provider and auth proxy routes**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/auth-context.tsx`:

```tsx
'use client'

const AuthContext = createContext<{
  initialized: boolean
  loading: boolean
  user: CurrentUser | null
  authenticated: boolean
  refreshAuth: () => Promise<void>
  logout: () => Promise<void>
} | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState({ initialized: false, loading: true, user: null as CurrentUser | null })

  const refreshAuth = useCallback(async () => {
    try {
      const response = await getCurrentUser()
      setState({ initialized: true, loading: false, user: response.user })
    } catch (error) {
      const unauthorized = typeof error === 'object' && error && 'status' in error && (error as { status?: number }).status === 401
      if (unauthorized) {
        setState({ initialized: true, loading: false, user: null })
        return
      }
      setState((current) => ({ ...current, initialized: true, loading: false }))
    }
  }, [])

  useEffect(() => {
    void refreshAuth()
  }, [refreshAuth])

  const handleLogout = useCallback(async () => {
    await logout()
    setState({ initialized: true, loading: false, user: null })
  }, [])

  return (
    <AuthContext.Provider
      value={{
        initialized: state.initialized,
        loading: state.loading,
        user: state.user,
        authenticated: Boolean(state.user),
        refreshAuth,
        logout: handleLogout
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
```

Create each auth route handler as:

```ts
import { proxyJsonRequest } from '@/lib/server-api'

export async function POST(request: Request) {
  return proxyJsonRequest(request, '/auth/login')
}
```

and:

```ts
export async function GET(request: Request) {
  return proxyJsonRequest(request, '/auth/me')
}
```

- [ ] **Step 4: Run the auth-context test and verify it passes**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/lib/auth-context.test.tsx
```

Expected:

- PASS

- [ ] **Step 5: Commit auth state initialization**

```bash
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp add lib/auth-context.tsx app/api/auth tests/lib/auth-context.test.tsx
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp commit -m "Add auth provider and auth proxy routes"
```

### Task 3: Build login and register pages

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(auth)/layout.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(auth)/login/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(auth)/register/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/auth-card.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/login-form.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/register-form.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/components/auth/login-form.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/components/auth/register-form.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/login-page.test.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/register-page.test.tsx`

- [ ] **Step 1: Write the failing auth-form tests**

Create login test with:

```tsx
it('submits email and password, then refreshes auth', async () => {
  const onSuccess = vi.fn()
  render(<LoginForm onSuccess={onSuccess} />)

  await user.type(screen.getByLabelText(/email/i), 'user@opencumt.org')
  await user.type(screen.getByLabelText(/password/i), 'StrongPassword123')
  await user.click(screen.getByRole('button', { name: /login/i }))

  expect(onSuccess).toHaveBeenCalled()
})
```

Create register test with:

```tsx
it('submits registration fields and calls success handler', async () => {
  const onSuccess = vi.fn()
  render(<RegisterForm onSuccess={onSuccess} />)

  await user.type(screen.getByLabelText(/display name/i), 'Qingke')
  await user.type(screen.getByLabelText(/^email$/i), 'user@opencumt.org')
  await user.type(screen.getByLabelText(/^password$/i), 'StrongPassword123')
  await user.type(screen.getByLabelText(/confirm password/i), 'StrongPassword123')
  await user.click(screen.getByRole('button', { name: /create account/i }))

  expect(onSuccess).toHaveBeenCalled()
})
```

- [ ] **Step 2: Run the auth-form tests and verify they fail**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/components/auth/login-form.test.tsx tests/components/auth/register-form.test.tsx
```

Expected:

- FAIL because the auth components and pages do not exist yet

- [ ] **Step 3: Implement auth UI and page flows**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/auth/auth-card.tsx`:

```tsx
export function AuthCard({ title, subtitle, children }: PropsWithChildren<{ title: string; subtitle: string }>) {
  return (
    <div className="w-full max-w-md rounded-[28px] border border-white/10 bg-[rgba(27,29,36,0.94)] p-6 shadow-[0_24px_60px_rgba(15,23,42,0.45)]">
      <p className="text-xs uppercase tracking-[0.18em] text-[var(--text-muted)]">DM Table</p>
      <h1 className="mt-4 text-3xl font-semibold text-[var(--text-primary)]">{title}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{subtitle}</p>
      <div className="mt-6">{children}</div>
    </div>
  )
}
```

Create login/register forms that:

- use `login()` / `register()`
- call `refreshAuth()` from auth context
- map backend errors through `getErrorMessage()`
- call `router.push('/sessions')` on success

Create auth layout:

```tsx
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-6" style={{ backgroundColor: 'var(--bg-app)' }}>
      {children}
    </div>
  )
}
```

- [ ] **Step 4: Run auth page/form tests and verify they pass**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/components/auth/login-form.test.tsx tests/components/auth/register-form.test.tsx tests/app/login-page.test.tsx tests/app/register-page.test.tsx
```

Expected:

- PASS

- [ ] **Step 5: Commit auth pages**

```bash
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp add app/'(auth)' components/auth tests/components/auth tests/app/login-page.test.tsx tests/app/register-page.test.tsx
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp commit -m "Add login and register pages"
```

### Task 4: Build authenticated app shell and session list page

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/layout.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/sessions/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/session-list/session-list-shell.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/session-list/session-list.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/session-list/new-session-button.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/user/user-menu.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/page.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/sessions-page.test.tsx`

- [ ] **Step 1: Write the failing session-list page test**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/sessions-page.test.tsx`:

```tsx
it('renders session titles and navigates after creating a session', async () => {
  vi.mock('@/lib/api', () => ({
    getSessions: vi.fn().mockResolvedValue({
      items: [{ id: 's1', title: 'First Session', channel: 'web', updated_at: '2026-04-12T12:00:00Z' }]
    }),
    createSession: vi.fn().mockResolvedValue({
      id: 's2', user_id: 'u1', title: 'New Session', channel: 'web', history: [], created_at: '', updated_at: ''
    })
  }))

  render(<SessionsPage />)

  expect(await screen.findByText('First Session')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /new session/i })).toBeInTheDocument()
})
```

- [ ] **Step 2: Run the session-list test and verify it fails**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/app/sessions-page.test.tsx
```

Expected:

- FAIL because the authenticated app routes and list components do not exist yet

- [ ] **Step 3: Implement the authenticated shell and list page**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/layout.tsx`:

```tsx
'use client'

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>
}
```

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/page.tsx` as redirect entry:

```tsx
'use client'

export default function HomePage() {
  const { initialized, authenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!initialized) return
    router.replace(authenticated ? '/sessions' : '/login')
  }, [initialized, authenticated, router])

  return null
}
```

Create session-list components and page that:

- wait for `useAuth().initialized`
- redirect to `/login` if unauthenticated
- fetch `getSessions()`
- render empty state when `items.length === 0`
- call `createSession()` then `router.push(`/sessions/${session.id}`)`
- render a `UserMenu` with logout action

- [ ] **Step 4: Run the session-list tests and verify they pass**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/app/sessions-page.test.tsx tests/smoke/home-page.test.tsx
```

Expected:

- PASS

- [ ] **Step 5: Commit the session-list app shell**

```bash
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp add app/'(app)' app/page.tsx components/session-list components/user tests/app/sessions-page.test.tsx tests/smoke/home-page.test.tsx
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp commit -m "Add authenticated session list flow"
```

### Task 5: Convert the current chat MVP into the session detail page

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/sessions/[id]/page.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/channel-sidebar.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/chat-header.tsx`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/message-input.tsx`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/session-detail-page.test.tsx`

- [ ] **Step 1: Write the failing session-detail page test**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/app/session-detail-page.test.tsx`:

```tsx
it('loads a session and redraws history after sending a message', async () => {
  vi.mock('@/lib/api', () => ({
    getSession: vi.fn().mockResolvedValue({
      id: 's1',
      user_id: 'u1',
      title: 'Rules Q&A',
      channel: 'web',
      history: [],
      created_at: '',
      updated_at: ''
    }),
    sendMessage: vi.fn().mockResolvedValue({
      id: 's1',
      user_id: 'u1',
      title: 'Rules Q&A',
      channel: 'web',
      history: [
        {
          id: 'm1',
          user: { id: 'u1', name: 'Qingke' },
          message: { content: 'How does prepared casting work?' },
          sequence: 1,
          source: 'user',
          created_at: '2026-04-12T12:00:00Z'
        }
      ],
      created_at: '',
      updated_at: ''
    })
  }))

  render(<SessionDetailPage params={Promise.resolve({ id: 's1' })} />)

  expect(await screen.findByText('Rules Q&A')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run the session-detail test and verify it fails**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/app/session-detail-page.test.tsx
```

Expected:

- FAIL because the session detail page does not exist yet

- [ ] **Step 3: Implement the session detail page with reused chat UI**

Create `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/(app)/sessions/[id]/page.tsx` that:

- reads route `id`
- waits for auth initialization
- redirects to `/login` on unauthenticated access
- fetches `getSession(id)`
- treats `401` as forced logout/redirect
- treats `403` and `404` as page-local error states
- reuses:
  - `AppShell`
  - `ServerRail`
  - `ChannelSidebar`
  - `ChatHeader`
  - `MessageList`
  - `MessageInput`

Use this session-detail state:

```ts
type SessionDetailState = {
  loading: boolean
  sending: boolean
  session: SessionResponse | null
  error: string | null
}
```

Update `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/components/message-input.tsx` so `onSubmit` now receives:

```ts
onSubmit: (value: string) => Promise<boolean> | boolean
```

and the page sends:

```ts
await sendMessage(session.id, { content: value })
```

- [ ] **Step 4: Run the detail-page and existing chat tests**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test -- tests/app/session-detail-page.test.tsx tests/app/page-send-message.test.tsx tests/components/message-input.test.tsx tests/components/message-list.test.tsx
```

Expected:

- PASS

- [ ] **Step 5: Commit the session detail page**

```bash
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp add app/'(app)'/sessions/'[id]' components/channel-sidebar.tsx components/chat-header.tsx components/message-input.tsx tests/app/session-detail-page.test.tsx tests/app/page-send-message.test.tsx tests/components/message-input.test.tsx tests/components/message-list.test.tsx
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp commit -m "Reuse chat MVP as session detail page"
```

### Task 6: End-to-end verification and cleanup

**Files:**
- Modify as needed based on verification failures

- [ ] **Step 1: Run the full test suite**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm test
```

Expected:

- all tests PASS

- [ ] **Step 2: Run the production build**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
npm run build
```

Expected:

- Next build completes successfully

- [ ] **Step 3: Rebuild the frontend container for manual verification**

Run:

```bash
cd /home/qingke/dnd_fe/.worktrees/dm-table-mvp
docker compose --env-file .env.docker -f compose.frontend.yaml up -d --build
```

Expected:

- frontend container rebuilds
- app is reachable at `http://localhost:3000`

- [ ] **Step 4: Manual verification checklist**

Verify manually:

- unauthenticated `/` redirects to `/login`
- login success lands on `/sessions`
- register success lands on `/sessions`
- `/sessions` loads list or empty state
- creating a session opens `/sessions/[id]`
- session detail renders the existing Discord-style chat UI
- sending a message redraws history
- logout returns to `/login`

- [ ] **Step 5: Commit any verification fixes**

```bash
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp add -A
git -C /home/qingke/dnd_fe/.worktrees/dm-table-mvp commit -m "Finalize auth and multi-session frontend flow"
```

## Self-Review

- Spec coverage:
  - login/register: Task 3
  - current user initialization: Task 2
  - session list: Task 4
  - session detail: Task 5
  - send message: Tasks 1 and 5
  - cookie auth requests: Tasks 1 and 2
  - baseline error handling: Tasks 1, 3, 4, and 5
- Placeholder scan:
  - no `TODO`, `TBD`, or “implement later” markers remain
- Type consistency:
  - send-message payload uses only `content`
  - session list/detail/auth types match the approved spec

