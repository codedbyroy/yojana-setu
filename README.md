# YojanaSetu

> **A planned guide to government schemes and public-benefit updates** — helping people find relevant support without digging through scattered announcements.

[What it does](#the-idea) · [Who it's for](#who-its-for) · [How it should work](#the-intended-journey) · [Project status](#status) · [Development](#development)

## The idea

YojanaSetu is intended to bring national and selected state government schemes, farmer/family/student benefits, and new government-rule updates into one easier-to-navigate hub.

**In one glance:** choose a state and a life situation → discover potentially relevant schemes → understand the key benefit and where to verify or apply.

## Who it's for

- **Farmers** looking for agriculture and livelihood support
- **Families** checking benefits and public services
- **Students** exploring education-related schemes
- **Anyone** who wants a clearer starting point for finding government updates

## The intended journey

```text
Who are you?  →  Where are you?  →  Find relevant schemes  →  Check official details
 farmer / family / student       national / state         benefit & eligibility      source / next step
```

> Government scheme eligibility and application details can change. A finished product should link to official sources and make clear that users must verify current requirements with the relevant authority.

## Status

This repository is currently an **early scaffold**, not a working scheme-finder yet. The codebase currently contains a minimal TypeScript setup; the discovery flow and scheme data still need to be built. No live scheme listings or application functionality are included at this stage.

## Development

The project currently provides a TypeScript type-check build script:

```bash
npm install
npm run build
```

## Next steps

- Define the first supported states and scheme categories
- Add a trustworthy, maintainable scheme data source with official references
- Build search and filters for state, audience, and benefit type
- Show eligibility, deadlines, and application links with clear freshness indicators

---

**YojanaSetu** — making the first step toward finding public benefits easier to understand.
