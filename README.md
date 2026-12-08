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
| Jurisdictions | **All 28 states and 8 union territories**, plus All-India schemes |
| Schemes | 110 in the bundled snapshot (`data/schemes.json`) — at least 2 state-specific per jurisdiction, 10 central |
| Government rules/updates | 45 (`data/rules.json`) — at least one per state or UT |
| State picker | Grouped by region, searchable in English and Hindi |
| Theme | Light and dark, saved per device, system preference by default |
| Search | English and Hindi (Unicode-aware, with a Hindi↔English synonym map) |
| Languages | Every scheme name in English and Hindi, plus Hindi sub-labels on every primary action |
| Eligibility inputs | state or UT, target group, age, annual income, occupation (optional), gender (optional) |
| Result states | eligible matches, ineligible schemes **with reasons**, empty state, error state |

Every state page lists that state's own schemes **plus** the All-India schemes, with a toggle to hide
the central list. The Worker/D1 API in PR #1 carries the same 37 codes, so live data and the bundled
snapshot agree on the slugs (`up`, `mp`, `tamil-nadu`, `jammu-and-kashmir`, …).

Scheme data is researched from official portals and department notices; the amounts and thresholds
shown are the ones published at the time of writing. Always confirm on the linked government site — the
app says so on every page.

---

## Accessibility and UX baseline

These are enforced in `client/src/styles.css`; please keep them when changing the UI.

- Root font size 18px, scalable to 20px / 22px by the **A / A / A** control in the header (persisted in `localStorage`).
- **Light and dark mode** from one pill in the header. The choice is saved in `localStorage`
  (`yojanasetu.theme`); with no saved choice the page follows the operating system
  (`prefers-color-scheme`) and keeps following it live if the OS flips. An inline script in
  `index.html` sets the theme before first paint, so there is no white flash on a dark phone.
  Both palettes are token-only — one `html[data-theme='dark']` block re-points every colour, so
  new components inherit dark mode automatically.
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
client/e2e/        Playwright browser checks for narrow wizard footers and cold hash links
DEPLOY.md          Pages setup, rebuild steps, Cloudflare Worker/D1 path
```

## Tests

```bash
node --experimental-strip-types --test tests/*.test.mjs
# 85 checks: data integrity, jurisdictions, build artefacts, WCAG-AA text and control-boundary
# contrast for both themes, Hindi names/search/apply-label behaviour, per-feed failure notices,
# sticky-header offsets, narrow-screen layout guards, deep links, root TSX config and wizard focus/error handling; no dependencies

# Browser-level responsive checks (after `npm run build`):
cd client && npx playwright install chromium && npm run test:browser
# 21 Chromium checks: wizard focus containment, State selector focus visibility in both themes,
# plus wizard footer and cold #states links at 320/360/390px × three text sizes.
```

The theme tests parse `client/src/styles.css` and fail if a colour token is missing from the dark
block or if any text pair drops below 4.5:1 (focus rings below 3:1).

CI (`.github/workflows/gate.yml`) runs `cd client && npm ci && npm run build` and these tests
before deploying. The root `npm run build` is a TypeScript check (React JSX is enabled in the root
config); the production bundle is built from `client/`. Root `npm test` remains the scaffold
placeholder. There is no `|| true` anywhere in the gate.

---

## Deploying

GitHub Pages publishes the prebuilt site on every push/PR to this branch (see `DEPLOY.md`).
The production API path is Cloudflare Workers + D1; it needs `wrangler login` and a real
`database_id` before it can be deployed.

## Disclaimer

YojanaSetu is an independent guide, not a government website. Always confirm final eligibility
and deadlines on the official scheme portal before applying.
