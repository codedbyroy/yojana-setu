# YojanaSetu

**Plain-language government schemes for Indian families — a one-minute eligibility check, built for
older and first-time smartphone users.** Large type, high contrast, Hindi alongside English.

**Live Demo:** <https://codedbyroy.github.io/yojana-setu/>

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-4-F6820C?logo=cloudflare&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-passing-brightgreen)

---

## Features

- **Full Indian coverage** — All-India schemes plus every **28 states and 8 union territories**,
  grouped by region and searchable in English and Hindi.
- **3-step Eligibility Wizard** — answer a few questions and get an instant match: eligible schemes,
  ineligible schemes with plain-language reasons, or an honest "nothing found yet" state.
- **Rules & Gazette Hub** — a browsable collection of government rules, notifications and updates
  per state, so users can read what changed and when.
- **Official application deep-links** — every matched scheme links straight to its government
  application page, with a safety check that keeps dead or login-only links out of results.
- **Dark / light mode** — one toggle in the header, saved per device, defaulting to the system
  preference with no flash on first load.

## Tech Stack

- **React + Vite + Tailwind** — the `client/` frontend, type-checked with TypeScript and bundled by Vite.
- **Cloudflare Workers + D1** — the `worker/` API (schemes, rules, eligibility, states, apply
  redirects) deployed on Workers with a D1 database; the client proxies `/api` to it in local dev.
- **Node / TypeScript scrapers** — `server/scrapers/` collects and normalises scheme data from
  official portals, generating SQL for the D1 schema.

## Project Structure

```
client/             React + Vite frontend (UI source of truth)
  src/              components, pages, API client, router and eligibility wizard
  public/data/      bundled schemes.json and rules.json for static hosting
worker/             Cloudflare Worker API, D1 queries and API tests
db/                 schema.sql, seed data and versioned D1 migrations
server/scrapers/    source scrapers, fixtures and SQL generation for scheme data
shared/             API and database types shared between the Worker and scrapers
```

## Quick Start

### Local development

The app has two halves — the API (Cloudflare Worker + D1) and the UI (React + Vite). Run them in
two terminals:

```bash
# 1. Worker API on http://localhost:8787
npm ci
npm run dev

# 2. UI on http://localhost:5173 (/api is proxied to the Worker)
cd client
npm ci
npm run dev
```

Then open <http://localhost:5173> and pick a state to see its schemes. Without a running API, the
UI falls back to the bundled data snapshot — eligibility checks keep working offline.

### D1 setup (API-backed development)

```bash
wrangler d1 create yojana-setu-db
# paste the returned database_id into wrangler.toml

wrangler d1 execute yojana-setu-db --local  --file=db/schema.sql
wrangler d1 execute yojana-setu-db --local  --file=db/seed.sql
```

The same schema and seed can be applied to the remote database with `--remote` once you're ready
to deploy.

### Tests and builds

```bash
npm test && npm run build            # root: API/scraper tests + Worker type-check and dry-run
cd client && npm run build           # client: type-check and bundle into client/dist
```

CI (`.github/workflows/gate.yml`) runs both of these on every push, so a green build here means
the Pages artefacts are ready to publish.

## Disclaimer

YojanaSetu is an independent guide, not a government website. Scheme amounts, thresholds and
deadlines change — always confirm final eligibility on the official scheme portal before applying.
