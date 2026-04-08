# DM Table Frontend

## Local Dev

Run on the host:

```bash
npm install
npm run dev
```

The frontend expects:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## Docker Dev

This project includes a frontend-only Docker workflow. It does not join or modify the backend compose stack.

The browser still talks to the backend directly, so `NEXT_PUBLIC_API_BASE_URL` must be a browser-reachable address.

Typical local setup:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

Create the docker env file:

```bash
cp .env.docker.example .env.docker
```

Start the frontend container:

```bash
docker compose --env-file .env.docker -f compose.frontend.yaml up --build
```

Then open:

```text
http://localhost:3000
```

Stop the container:

```bash
docker compose -f compose.frontend.yaml down
```

## Notes

- The compose file mounts the repository for hot reload.
- `node_modules` and `.next` use named Docker volumes so the bind mount does not clobber container dependencies.
- If your browser cannot reach the backend at `localhost:8080`, change `NEXT_PUBLIC_API_BASE_URL` in `.env.docker`.
