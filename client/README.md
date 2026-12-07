# YojanaSetu client

This is the React + Vite frontend. API calls use relative `/api/...` paths; Vite proxies them to the local YS-Core-API worker on port 8787.

## Local development

1. At the repository root, start the worker with `wrangler dev --port 8787` (seed the local D1 database as described by the worker setup).
2. In another terminal, run `cd client && npm install && npm run dev`.
3. Run `cd client && npm run build` to type-check and build the client.

The production build uses the `/yojana-setu/` Pages base and hash routes such as `/yojana-setu/#/state/up`, so direct links and refreshes stay on the static `index.html` entry point.

`client/src/types.ts` mirrors the canonical domain shapes in `shared/types.ts`. Keep the copy in sync when the shared contract changes.
