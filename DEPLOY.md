# YojanaSetu — public deployment

The site at the repository root is a **self-contained static build** of the YojanaSetu client.
It needs no server: scheme/rule data is bundled (`data/schemes.json`, `data/rules.json`)
and eligibility is evaluated in the browser (a mirror of the Worker's
`evaluateEligibility`). When `/api/*` is reachable it is used instead.

## Live URL (after enabling Pages once)

Enabling GitHub Pages requires repository **admin** rights; the automation token used
to prepare this branch cannot enable it (`403 Resource not accessible by integration`).

Pages is already enabled with **Source: Deploy from a branch → `arena/608fbd6a-yojana-setu` → `/ (root)`**.
The build output lives at the repository root (`index.html`, `assets/`, `data/`, `404.html`, `.nojekyll`),
because the automation token has no admin rights to switch the Pages folder to `/docs`.

Public URL: **https://codedbyroy.github.io/yojana-setu/**

Deep links work (`/yojana-setu/state/up`, `/state/bihar`, `/state/maharashtra`,
`/state/rajasthan`, `/state/mp`) because `docs/404.html` re-boots the SPA.

## Rebuilding the static bundle

```bash
cd client
npm ci
npm run build          # vite base is /yojana-setu/
cd ..
rm -rf assets data index.html 404.html
cp -r client/dist/* .
cp index.html 404.html
```

The client source now lives in this repository under `client/` (types, router base-path handling,
static-data fallback for eligibility, and the large-type / high-contrast design system).

Data snapshot refresh (while the Worker runs locally on :8787):

```bash
curl -s http://localhost:8787/api/schemes > client/public/data/schemes.json
curl -s http://localhost:8787/api/rules   > client/public/data/rules.json
```

## Production API (Cloudflare Worker + D1)

Static hosting above is the public preview. The real API remains the Worker:

```bash
npx wrangler login                       # account owner only
npx wrangler d1 create yojana-setu-db    # copy the id into wrangler.toml
npx wrangler d1 execute yojana-setu-db --remote --file=db/schema.sql
npx wrangler d1 execute yojana-setu-db --remote --file=db/seed.sql
npx wrangler deploy
```

Then rebuild the client with `VITE_API_BASE=https://yojana-setu-api.<subdomain>.workers.dev`
(or keep relative `/api` and put the Worker on the same origin via a Pages Functions proxy).

## Notes

- If you ever prefer *Source: GitHub Actions*, switch the Pages source in repo settings and
  re-add a `deploy-pages` job to `.github/workflows/gate.yml` (removed here because the
  legacy branch source is already live).
- The build uses `base: '/yojana-setu/'` for the project-site path; the router strips and
  re-applies that prefix, so dev at `/` is unaffected.
