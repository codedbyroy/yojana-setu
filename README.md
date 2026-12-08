# YojanaSetu

Government schemes for Indian families, farmers, students, women and senior citizens — in plain
language, with a one-minute eligibility check. Built for older and first-time smartphone users:
large type, high contrast, Hindi alongside English.

**Live site:** https://codedbyroy.github.io/yojana-setu/

---

## Run it locally

The app is a static React + Vite frontend. No backend is required — the build ships a data
snapshot and evaluates eligibility in the browser.

```bash
cd client
npm ci            # requires client/package-lock.json
npm run dev       # http://localhost:5173
```

Production build (this is exactly what CI runs):

```bash
cd client
npm ci
npm run build     # type-checks, then bundles into client/dist/
npm run preview   # serve the built bundle locally
```

> Root-level scripts in `package.json` are the original scaffold placeholders. The Worker/D1
> backend lives in PR #1 and owns that file; on this branch only the client scripts are real.

### If you want the API-backed version

The Worker + D1 API (`GET /api/schemes`, `GET /api/rules`, `POST /api/eligibility`,
`GET /api/states`, `GET /api/apply/:id`) is in PR #1. With it running on `:8787`, `npm run dev`
proxies `/api` there automatically (`client/vite.config.ts`) and the client prefers live data.
Without it, the app silently falls back to the bundled snapshot — that is the intended
behaviour for the public static site, not an error state.

---

## What is covered today

| Dimension | Current scope |
|---|---|
| Jurisdictions | **National + 5 states**: Uttar Pradesh, Bihar, Madhya Pradesh, Maharashtra, Rajasthan |
| Schemes | 26 in the bundled snapshot (`data/schemes.json`) |
| Government rules/updates | 14 (`data/rules.json`) |
| Languages | English (primary) with Hindi sub-labels on every primary action |
| Eligibility inputs | state, target group, age, annual income, occupation (optional), gender (optional) |
| Result states | eligible matches, ineligible schemes **with reasons**, empty state, error state |

The 37-jurisdiction expansion (28 states + 8 UTs) is in flight in PRs #1–#3; this branch predates it.

---

## Accessibility and UX baseline

These are enforced in `client/src/styles.css`; please keep them when changing the UI.

- Root font size 18px, scalable to 20px / 22px by the **A / A / A** control in the header (persisted in `localStorage`).
- Nothing below 0.85rem; body copy ≥ 19px; headings 42–76px.
- Contrast ≥ 4.5:1 for body text (`#10221A` on `#FAFAF6`), ≥ 3:1 for borders and icons.
- Tap targets ≥ 56px; inputs 76px tall.
- Skip-to-content link, visible 4px focus rings, `prefers-reduced-motion` respected.
- Every English primary action carries a Hindi sub-label.

---

## Repository layout

```
client/            React + Vite app (source of truth for the UI)
  src/             components, pages, lib (api + router + textScale), data/catalog + labels
  public/data/     bundled schemes.json and rules.json
index.html         built entry, served by GitHub Pages
404.html           same bundle, so /state/... deep links survive a hard refresh
assets/, data/     built output committed for the Pages deploy
tests/             dependency-free data + build integrity tests (node:test)
DEPLOY.md          Pages setup, rebuild steps, Cloudflare Worker/D1 path
```

## Tests

```bash
node --test tests/*.test.mjs   # data integrity + build artefact checks, no dependencies
```

CI (`.github/workflows/gate.yml`) runs `cd client && npm ci && npm run build` and these tests
before deploying. There is no `|| true` anywhere in the gate.

---

## Deploying

GitHub Pages publishes the prebuilt site on every push/PR to this branch (see `DEPLOY.md`).
The production API path is Cloudflare Workers + D1; it needs `wrangler login` and a real
`database_id` before it can be deployed.

## Disclaimer

YojanaSetu is an independent guide, not a government website. Always confirm final eligibility
and deadlines on the official scheme portal before applying.
