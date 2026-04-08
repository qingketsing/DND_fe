# Frontend Same-Origin Proxy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Route browser API traffic through the Next.js frontend so the Dockerized frontend can talk to the Dockerized backend without browser-side cross-origin issues.

**Architecture:** Keep browser requests same-origin by changing the frontend client to call `/api/*` routes on the Next app. Add Next route handlers that proxy requests to the backend via a server-only `INTERNAL_API_BASE_URL`, and attach the frontend container to the backend Docker network so the proxy can reach `dnd-app:8080`.

**Tech Stack:** Next.js App Router route handlers, TypeScript, Docker Compose

---

### Task 1: Switch the browser client to same-origin requests

**Files:**
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/api.ts`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/api.test.ts`

- [ ] Write failing tests for relative `/api/*` client requests
- [ ] Implement the minimal client API changes
- [ ] Re-run the client API tests

### Task 2: Add backend proxy route handlers

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/lib/server-api.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/sessions/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/sessions/[id]/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/app/api/sessions/[id]/messages/route.ts`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/tests/lib/server-api.test.ts`

- [ ] Write failing tests for the server-side backend base URL helper
- [ ] Implement the proxy helper and route handlers
- [ ] Re-run the server helper tests and full frontend tests

### Task 3: Fix Docker connectivity and docs

**Files:**
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/compose.frontend.yaml`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/.env.docker.example`
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/README.md`

- [ ] Attach the frontend container to the backend Docker network
- [ ] Replace browser-facing backend env with server-only proxy target env
- [ ] Document restart commands and expected values
- [ ] Verify with `npm run test`, `npm run build`, `docker compose -f compose.frontend.yaml config`, and `docker compose -f compose.frontend.yaml build`
