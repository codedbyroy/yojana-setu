# YojanaSetu — public deployment

The site in this folder is a **self-contained static build** of the YojanaSetu client.
It needs no server: scheme/rule data is bundled (`data/schemes.json`, `data/rules.json`)
and eligibility is evaluated in the browser (a mirror of the Worker's
`evaluateEligibility`). When `/api/*` is reachable it is used instead.

## Live URL (after enabling Pages once)

Enabling GitHub Pages requires repository **admin** rights; the automation token used
to prepare this branch cannot enable it (`403 Resource not accessible by integration`).

One-time step (repo owner, ~20 seconds):

1. Open <https://github.com/codedbyroy/yojana-setu/settings/pages>
2. **Source:** *Deploy from a branch*
3. **Branch:** `arena/608fbd6a-yojana-setu` — **Folder:** `/docs` → **Save**
4. Wait ~1 minute for the first build.

Public URL: **https://codedbyroy.github.io/yojana-setu/**

Deep links work (`/yojana-setu/state/up`, `/state/bihar`, `/state/maharashtra`,
`/state/rajasthan`, `/state/mp`) because `docs/404.html` re-boots the SPA.

## Rebuilding the static bundle

```bash
cd client
npm ci
npm run build          # vite base is /yojana-setu/
rm -rf ../docs/assets ../docs/data ../docs/index.html
cp -r dist/* ../docs/
cp ../docs/index.html ../docs/404.html
```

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

- `.github/workflows/gate.yml` also contains a `deploy-pages` job (Actions-based Pages
  publishing). It is only needed if you prefer Pages *Source: GitHub Actions*.
- The build uses `base: '/yojana-setu/'` for the project-site path; the router strips and
  re-applies that prefix, so dev at `/` is unaffected.
