# Frontend Docker Dev Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a standalone Docker-based development workflow for the frontend so it can run independently from the backend compose stack.

**Architecture:** Use a frontend-only development image that runs `npm run dev` inside the container, binds port `3000`, mounts the repo for hot reload, and reads `NEXT_PUBLIC_API_BASE_URL` from a frontend-local env file. Keep the backend completely external and configurable through environment variables.

**Tech Stack:** Docker, Docker Compose, Next.js dev server

---

### Task 1: Add container runtime files

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/Dockerfile.dev`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/compose.frontend.yaml`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/.dockerignore`
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/.env.docker.example`

- [ ] Write the frontend-only Docker runtime files
- [ ] Verify compose file structure locally

### Task 2: Document the docker workflow

**Files:**
- Create: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/README.md`

- [ ] Document local docker startup and env configuration
- [ ] Explain how to point the browser-facing API URL at the backend

### Task 3: Verify the workflow

**Files:**
- Modify: `/home/qingke/dnd_fe/.worktrees/dm-table-mvp/next-env.d.ts`

- [ ] Preserve existing generated changes if they are still needed
- [ ] Run project verification
- [ ] If available, validate docker config/build commands
