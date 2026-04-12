# Auth and Multi-Session Frontend Design

## Overview

This document defines the next implementation phase for the existing Next.js frontend in `/home/qingke/dnd_fe/.worktrees/dm-table-mvp`.

The current project already contains:

- a Discord-inspired chat shell
- a chat message list
- a floating composer
- a same-origin `/api/*` proxy approach

This phase extends that MVP into a cookie-authenticated application with:

- login page
- register page
- current-user initialization
- session list page
- session detail page
- send-message flow
- baseline error handling
- cookie-based authenticated requests

The existing chat UI remains the visual basis for the session detail page.

## Confirmed Decisions

- Continue in the current Next.js project rather than starting over
- Keep the current chat UI style and reuse it for session detail
- Unauthenticated users should be redirected to `/login`
- Successful register should redirect to `/sessions`
- Use the documented backend contract in `/home/qingke/DND-AI-BOT/docs/frontend-api.md`
- Authentication is cookie-based only; no frontend token storage
- Continue using same-origin Next.js proxy routes instead of browser-direct backend calls

## Goals

- Add a complete auth and session navigation flow on top of the existing frontend
- Preserve the current Discord-style visual language for the chat experience
- Use cookie-authenticated requests consistently across all pages
- Keep state management small and explicit
- Create clean boundaries between auth state, page data, and presentational components

## Non-Goals

- Password reset
- Profile editing
- Session rename/delete UI
- Multi-tab sync
- Message drafts across sessions
- Markdown upgrades or rich message rendering changes
- Streaming responses
- Admin-only views

## Backend Contract

The frontend uses the documented backend API from:

- [frontend-api.md](/home/qingke/DND-AI-BOT/docs/frontend-api.md)

Important contract points:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /sessions`
- `GET /sessions`
- `GET /sessions/{id}`
- `POST /sessions/{id}/messages`

Authentication rules:

- backend uses `HttpOnly Cookie`
- frontend requests must send cookies
- frontend must not persist auth tokens
- proxy routes must forward cookie-bearing requests and responses

## Routing Design

The application will move from a single-page chat entry to a page-based App Router structure.

Recommended route layout:

- `app/page.tsx`
  - entry redirect only
- `app/(auth)/login/page.tsx`
  - login form
- `app/(auth)/register/page.tsx`
  - register form
- `app/(app)/sessions/page.tsx`
  - session list page
- `app/(app)/sessions/[id]/page.tsx`
  - session detail page

Recommended supporting layouts:

- `app/(auth)/layout.tsx`
  - simple auth-screen framing
- `app/(app)/layout.tsx`
  - authenticated application frame

Redirect rules:

- `/`
  - authenticated -> `/sessions`
  - unauthenticated -> `/login`
- `/login`
  - unauthenticated -> render login page
  - authenticated -> redirect `/sessions`
- `/register`
  - unauthenticated -> render register page
  - authenticated -> redirect `/sessions`
- `/sessions`
  - authenticated -> render session list
  - unauthenticated -> redirect `/login`
- `/sessions/[id]`
  - authenticated -> render session detail
  - unauthenticated -> redirect `/login`

## Architecture

The frontend should remain split into three layers:

- App Router pages and layouts
- typed client/server API helpers in `lib/`
- reusable presentational components in `components/`

State split:

- global auth state
- page-local session list state
- page-local session detail state

Recommended principle:

- auth provider owns current-user lifecycle
- pages own data fetching and mutation flows
- components remain presentational

This avoids introducing a heavy global store while still centralizing login-state logic.

## Proposed File Structure

- Update: `app/page.tsx`
- Create: `app/(auth)/layout.tsx`
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/register/page.tsx`
- Create: `app/(app)/layout.tsx`
- Create: `app/(app)/sessions/page.tsx`
- Create: `app/(app)/sessions/[id]/page.tsx`
- Create: `app/api/auth/register/route.ts`
- Create: `app/api/auth/login/route.ts`
- Create: `app/api/auth/logout/route.ts`
- Create: `app/api/auth/me/route.ts`
- Update: `app/api/sessions/route.ts`
- Update: `app/api/sessions/[id]/route.ts`
- Update: `app/api/sessions/[id]/messages/route.ts`
- Create: `components/auth/auth-card.tsx`
- Create: `components/auth/login-form.tsx`
- Create: `components/auth/register-form.tsx`
- Create: `components/session-list/session-list-shell.tsx`
- Create: `components/session-list/session-list.tsx`
- Create: `components/session-list/new-session-button.tsx`
- Update: `components/app-shell.tsx`
- Update: `components/channel-sidebar.tsx`
- Update: `components/chat-header.tsx`
- Update: `components/message-list.tsx`
- Update: `components/message-input.tsx`
- Create: `components/user/user-menu.tsx`
- Create: `lib/auth-client.ts`
- Create: `lib/auth-context.tsx`
- Update: `lib/api.ts`
- Update: `lib/server-api.ts`
- Update: `lib/types.ts`
- Create: `lib/error-messages.ts`

The exact filenames can vary slightly during implementation, but these boundaries should remain.

## Data Model

### User

```ts
export type CurrentUser = {
  id: string
  email: string
  display_name: string
}
```

### Auth Responses

```ts
export type AuthSuccessResponse = {
  success: true
  message: string
  user: CurrentUser
}

export type LogoutSuccessResponse = {
  success: true
  message: string
}
```

### Error Response

```ts
export type ApiErrorResponse = {
  error: {
    code: string
    message: string
  }
}
```

### Session Summary

```ts
export type SessionListItem = {
  id: string
  title: string
  channel: string
  updated_at: string
}

export type SessionListResponse = {
  items: SessionListItem[]
}
```

### Session Detail

```ts
export type SessionResponse = {
  id: string
  user_id: string
  title: string
  channel: string
  history: HistoryRecord[]
  created_at: string
  updated_at: string
}
```

### Message Send Input

```ts
export type SendMessageInput = {
  content: string
}
```

Important correction from the backend docs:

- frontend must only send `{ content }`
- frontend must not send `user_id`
- frontend must not send `user_name`

## Auth State Design

Global auth state should be centralized in a client `AuthProvider`.

Suggested shape:

```ts
type AuthState = {
  initialized: boolean
  loading: boolean
  user: CurrentUser | null
}
```

Provider responsibilities:

- call `GET /api/auth/me` on startup
- treat `401` as unauthenticated, not as a hard error
- expose `user`, `authenticated`, `initialized`
- expose `refreshAuth()`
- expose `logout()`

Rules:

- no `localStorage` auth persistence
- no access token storage
- auth truth comes only from backend cookie state plus `/auth/me`

## Authentication Flow

### App Initialization

1. App starts
2. Auth provider requests `GET /api/auth/me`
3. If `200`, store current user
4. If `401`, set user to `null`
5. Once auth state is initialized, route guards can render or redirect

### Register

1. Submit form to `POST /api/auth/register`
2. Backend registers and auto-logs in
3. Frontend calls `refreshAuth()`
4. Redirect to `/sessions`

### Login

1. Submit form to `POST /api/auth/login`
2. On success call `refreshAuth()`
3. Redirect to `/sessions`

### Logout

1. Call `POST /api/auth/logout`
2. Clear auth state locally
3. Redirect to `/login`

### Unauthorized API Response

For authenticated app pages:

- any `401` from session APIs should be treated as expired or missing login
- clear local auth state
- redirect to `/login`

## Session List Flow

The session list page becomes the authenticated application landing page.

Responsibilities:

- request `GET /api/sessions`
- show loading state on first load
- show empty state if no sessions exist
- provide a new-session action
- navigate to `/sessions/[id]` on item click

New session behavior:

1. User clicks `New Session`
2. Frontend calls `POST /api/sessions` with `{ channel: 'web' }`
3. On success navigate directly to `/sessions/{id}`

The list page should not try to maintain hidden selected-session state. Routing should remain the source of truth.

## Session Detail Flow

The existing chat UI becomes the base for `/sessions/[id]`.

Responsibilities:

- request `GET /api/sessions/{id}` on page load
- render title, message history, and message composer
- submit messages through `POST /api/sessions/{id}/messages`
- redraw from returned session `history`

State shape:

```ts
type SessionDetailState = {
  loading: boolean
  sending: boolean
  session: SessionResponse | null
  error: string | null
}
```

Send-message rules:

- disable send while `sending`
- disable send until session detail is loaded
- submit only `{ content }`
- clear input only on success
- preserve draft on failure

## Reuse of Existing Chat UI

The current Discord-like chat page should not be discarded. It should be refactored into reusable pieces for the session detail page.

Expected reuse:

- `components/app-shell.tsx`
  - remains the overall shell
- `components/server-rail.tsx`
  - remains left decorative rail
- `components/channel-sidebar.tsx`
  - updated to show session metadata and navigation context
- `components/chat-header.tsx`
  - updated to display current session title and status
- `components/message-list.tsx`
  - reused for history rendering
- `components/message-input.tsx`
  - reused for sending messages

Expected changes:

- layout should support authenticated navigation affordances
- sidebar content should shift from fixed MVP copy to real session-aware copy
- top-level app layout should expose logout/user controls

## Cookie-Based Proxy Design

The frontend should keep using Next route handlers as a same-origin proxy layer.

Reasons:

- browser stays on same origin
- cookie behavior is simpler
- avoids frontend CORS concerns
- keeps backend origin internal to the Next server

Proxy requirements:

- forward request method and body
- forward incoming `cookie` header to backend
- preserve backend `set-cookie` header on auth routes
- normalize backend error responses into the frontend helper layer without losing error codes

Recommended env shape:

```env
INTERNAL_API_BASE_URL=http://dnd-app:8080
```

The browser should never need `NEXT_PUBLIC_API_BASE_URL` for auth/session traffic in this architecture.

## Error Handling

### Auth Forms

Display backend-derived messages inline near the form.

Examples:

- `invalid_credentials`
- `email_already_registered`
- `weak_password`
- `password_mismatch`

### App Pages

Session list page:

- loading skeleton
- empty state
- inline error block with retry action

Session detail page:

- `404` -> session not found state
- `403` -> forbidden state
- `500` or network -> generic error strip plus retry

### Generic Rules

- never show `alert()`
- prefer mapped user-readable messages
- preserve backend `error.code` for internal branching
- treat `401` specially as auth expiration

## Visual Design Direction

The application should preserve the current dark Discord-inspired look rather than introducing a separate auth theme.

Design expectations:

- login and register pages should feel like part of the same product
- authenticated app pages should keep the current shell language
- session list page should visually bridge auth pages and chat detail pages

Practical direction:

- auth pages use centered cards over the current dark background system
- session list page uses the same overall color system and left-side shell language
- session detail page keeps the strongest Discord-inspired treatment

## Testing Strategy

Minimum test coverage should include:

- auth form rendering and submit behavior
- auth provider initialization behavior for `200` and `401`
- route-level redirect behavior where testable
- session list loading, empty, and success states
- session detail loading and send-message flow
- send-message request payload shape
- unauthorized session API handling

Recommended test split:

- component tests for forms and presentational pieces
- page tests for session list/detail logic
- helper tests for API and error mapping

## Implementation Risks

### Risk 1: Cookie forwarding mistakes

If proxy routes do not forward `cookie` and `set-cookie` correctly, login may appear to succeed but subsequent `/auth/me` calls will fail.

Mitigation:

- centralize proxy forwarding in shared server helpers
- explicitly test auth route handlers

### Risk 2: Stale assumptions from the old MVP API shape

The old MVP passed `userId` and `userName` on message send. That is now incorrect.

Mitigation:

- update types and API helpers first
- add tests for send payload shape

### Risk 3: Redirect flicker before auth initialization

If pages decide redirect behavior before auth initialization completes, users may see false redirects.

Mitigation:

- auth provider exposes `initialized`
- guarded pages render loading until auth initialization completes

## Completion Criteria

This phase is complete when:

- unauthenticated users are redirected to `/login`
- users can register and land on `/sessions`
- users can log in and land on `/sessions`
- current user is initialized from cookie-backed `/auth/me`
- session list loads from the backend
- users can create a session from the list page
- session detail reuses the current chat styling
- users can send messages in session detail
- session APIs respect login cookies
- baseline loading and error states are visible and usable

