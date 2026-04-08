# DM Table Frontend Design

## Overview

This document defines the implementation design for a standalone Next.js frontend based on [frontend-nextjs-discord-style-plan.md](/home/qingke/dnd_fe/frontend-nextjs-discord-style-plan.md).

The product is a Discord-inspired DM chat client for an existing Go backend. The frontend is responsible for:

- creating and restoring the current session
- rendering message history
- sending messages
- showing loading and error states
- presenting a desktop-first, dark, purple-accented chat experience

This design is explicitly scoped as an MVP. It does not include authentication, multi-session management, battle panels, character sheets, or tool-call introspection.

## Confirmed Decisions

- Tech stack: Next.js App Router + TypeScript + Tailwind CSS
- Scope: single-page MVP
- Session strategy: restore local `sessionId` first; create a new session as fallback
- API contract: use the documented `SessionResponse` and `HistoryRecord` types as the current backend contract
- State approach: page-level client state, not a global store

## Goals

- Deliver a working Next.js frontend in `/home/qingke/dnd_fe`
- Match the document's Discord-like structure without copying Discord literally
- Use real backend APIs from `NEXT_PUBLIC_API_BASE_URL`
- Keep the architecture small and understandable
- Leave clear extension points for a future second phase

## Non-Goals

- Login or identity management
- Multiple active sessions or session switching
- Rich markdown rendering
- Message editing, retry queues, or optimistic updates
- Streaming responses
- Admin tooling or agent debugging surfaces

## Architecture

The application will be a single App Router page, with the chat experience rendered by a client-side page component and small presentational child components.

Responsibility split:

- `app/page.tsx`
  - page-level state orchestration
  - session initialization and restoration
  - send-message flow
  - passing state into view components
- `lib/*`
  - typed API calls
  - session persistence helpers
  - lightweight message view-model formatting
- `components/*`
  - layout and visual rendering only

The design principle is:

- page handles workflow
- `lib` handles data and formatting
- components handle presentation

This keeps the MVP fast to build while avoiding a large page file full of request logic, formatting code, and JSX.

## Proposed File Structure

- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `components/app-shell.tsx`
- Create: `components/server-rail.tsx`
- Create: `components/channel-sidebar.tsx`
- Create: `components/chat-header.tsx`
- Create: `components/message-list.tsx`
- Create: `components/message-input.tsx`
- Create: `lib/api.ts`
- Create: `lib/types.ts`
- Create: `lib/session-storage.ts`
- Create: `lib/message-view-model.ts`
- Create: `public/` assets only if the first pass needs a favicon or decorative marks

## Data Model

Backend contract:

```ts
export type SessionResponse = {
  id: string
  channel: string
  history: HistoryRecord[]
  created_at: string
  updated_at: string
}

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
```

Frontend page state:

```ts
export type ChatPageState = {
  sessionId: string | null
  history: HistoryRecord[]
  creatingSession: boolean
  sendingMessage: boolean
  initialized: boolean
  error: string | null
}
```

The extra `sendingMessage` and `initialized` fields are required to separate boot-time state from in-chat activity.

## State and Data Flow

### Initialization

On first load:

1. Read a locally persisted `sessionId`
2. If present, request `GET /sessions/{id}`
3. If restore succeeds, hydrate `sessionId` and `history`
4. If restore fails, remove the saved `sessionId`
5. Create a new session with `POST /sessions`
6. Save the new `sessionId`
7. Mark the page initialized

Behavioral rules:

- Restore failure is not shown as a fatal UI error if new-session fallback succeeds
- New-session failure is blocking and prevents input
- The page should never attempt to send a message before initialization completes

### Sending a Message

Message send is allowed only when:

- `sessionId` exists
- `initialized` is `true`
- `sendingMessage` is `false`
- trimmed input is non-empty

On send:

1. Call `POST /sessions/{id}/messages`
2. Pass `{ userId, userName, content }`
3. Replace page `history` with the backend response `history`
4. Clear the input only on success
5. Preserve user input on failure

The frontend will not perform optimistic local history insertion. The backend already returns authoritative `history`, so local optimistic state would increase complexity without improving the MVP.

### Error Handling

Error categories:

- session restore failure
- session creation failure
- message send failure
- generic backend or network failure

UX rules:

- creation failure shows a blocking error and disables input
- message send failure shows a non-blocking error strip above the input
- errors should be mapped to short user-facing text
- the UI should not expose raw exception text unless it is already human-readable

### Status Mapping

Status text in the sidebar and header should come from the same state mapping:

- `creatingSession` -> `Connecting`
- `sendingMessage` -> `Thinking`
- `error && initialized` -> `Error`
- otherwise -> `Connected`

## UI Design

### Layout

The MVP uses a three-part layout:

- left server rail
- middle channel sidebar
- right main chat area

Desktop widths:

- server rail: `72px`
- channel sidebar: about `260px`
- main chat area: remaining width

Mobile behavior:

- prioritize the main chat area
- compress or collapse secondary navigation rather than preserving the full desktop structure

### Visual Direction

The experience should feel like a game-adjacent DM chat client, not a generic AI tool.

Design constraints:

- dark layered backgrounds
- purple as an accent, not as the base color for everything
- strong information hierarchy
- desktop-first Discord-like structure
- no chat-bubble mobile messenger style

Theme variables will live in `app/globals.css`:

```css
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
  --danger: #ff6b81;
  --success: #4dd4ac;
}
```

### Component Responsibilities

#### `components/app-shell.tsx`

- owns the three-column shell
- accepts child regions instead of fetching data

#### `components/server-rail.tsx`

- static decorative rail for MVP
- brand mark
- campaign/world marker
- highlighted DM channel affordance

#### `components/channel-sidebar.tsx`

- channel title and subtitle
- session id
- connection status

#### `components/chat-header.tsx`

- channel name
- short descriptive line
- status indicator

#### `components/message-list.tsx`

- renders `HistoryRecord[]`
- auto-scrolls to bottom on history change
- separates user, agent, and system message rendering

#### `components/message-input.tsx`

- multi-line textarea
- `Enter` sends
- `Shift+Enter` inserts newline
- disables on create/send failure states as appropriate
- renders inline error strip

## Message Rendering Rules

This must look like a channel feed, not a left-right messenger.

### User Messages

- avatar with initial
- sender name
- timestamp
- content in a regular message block

### Agent Messages

- distinct avatar treatment
- slightly darker background
- subtle left accent line or soft purple emphasis
- still aligned as a channel message, not as a right-side reply bubble

### System Messages

- reduced visual weight
- smaller or muted text treatment
- no heavy card styling

## API Layer Design

`lib/api.ts` will expose:

```ts
export async function createSession(): Promise<SessionResponse>

export async function getSession(sessionId: string): Promise<SessionResponse>

export async function sendMessage(
  sessionId: string,
  input: {
    userId: string
    userName: string
    content: string
  }
): Promise<SessionResponse>
```

API implementation rules:

- base URL comes from `NEXT_PUBLIC_API_BASE_URL`
- requests must be typed
- non-2xx responses should throw structured, readable errors
- the fetch wrapper should stay small; no generic client framework needed for MVP

## Local Persistence

`lib/session-storage.ts` will manage local persistence for the current `sessionId`.

Rules:

- use one explicit storage key
- read, write, and clear are separate helpers
- failures to access storage should not crash the page

## Formatting Helpers

`lib/message-view-model.ts` will hold lightweight formatting helpers, for example:

- deriving avatar initials from `user.name`
- formatting timestamps for message rows
- mapping source to display labels if needed

This keeps components focused on rendering instead of repeating string logic.

## Responsiveness

MVP responsiveness should ensure:

- desktop layout feels intentional
- tablet still preserves hierarchy
- mobile does not become unusable

The mobile adaptation should be minimal and pragmatic:

- collapse side content before shrinking the message area too far
- preserve input usability and message readability above strict desktop parity

## Testing Strategy

The implementation should use TDD for the behavioral pieces with the highest regression risk.

Priority test areas:

- session restoration success path
- restore failure followed by create fallback
- blocking UI when create fails
- send-message success replacing history from server response
- send-message failure preserving input and showing error
- message input keyboard behavior: `Enter` send, `Shift+Enter` newline

Recommended test split:

- unit tests for `lib/api.ts`
- unit tests for `lib/session-storage.ts`
- component/integration tests around `app/page.tsx` behavior and message input interaction

The UI styling itself does not require exhaustive visual snapshot coverage in the MVP.

## Delivery Scope

Phase 1 is complete when:

- opening the page restores an existing session when possible
- opening the page creates a session when needed
- the page renders the intended Discord-like layout
- the user can send a message
- the real Go backend response history is rendered
- loading and error states are visible

## Risks and Mitigations

### Risk: backend contract drift

Mitigation:

- keep all backend typing in `lib/types.ts`
- isolate fetch parsing in `lib/api.ts`
- avoid spreading response-shape assumptions across components

### Risk: page state becomes too dense

Mitigation:

- keep page responsibilities orchestration-only
- move formatting and storage concerns into `lib`
- upgrade to `useReducer` later only if the MVP actually outgrows simple state

### Risk: visual polish slips into generic AI SaaS

Mitigation:

- keep Discord-like structure
- keep text labels channel-oriented
- use purple only for focused emphasis

## Open Questions

None for MVP. The current implementation design assumes the documented backend contract is current and that session persistence should survive refresh by local storage.

## Implementation Readiness

This design is ready for the next step: writing a concrete implementation plan for scaffolding the Next.js app, establishing the component structure, and implementing the session/message flows with tests.
