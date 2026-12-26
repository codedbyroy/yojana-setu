# Scrapers

## Jurisdiction catalog and bounded state scraping

`states/catalog.ts` builds one entry for each of the 36 non-national codes in
`shared/types.ts`, using the shared names and state/UT classification. Each
entry carries an official portal and listing hints. The generic state scraper
uses a state-filtered MyScheme search and the first configured portal; it
fetches no more than one discovered portal listing and returns at most 20
schemes for detail-link enrichment per jurisdiction. The shared link client
honors `robots.txt`, skips login/CAPTCHA walls, and enforces at least one second
between requests to a host. If both sources are empty, the jurisdiction emits
a clearly marked `fallback-state-<code>-*` record. The five prior state rows
and three national offline examples remain in the fallback set.

## Deep-link discovery and verification

Scheme rows retain the existing D1 fields and use the shared link/application
fields `schemeUrl`, `applyUrl`, `applyMode`, `applySteps`, `helpline`,
`linkCheckedAt`, `linkStatus`, and `prefillSchema`, plus per-link verification
metadata. Deprecated `officialUrl` is always `applyUrl ?? schemeUrl`.
Government-rule rows add verified-source metadata (`verifiedAt`, `httpStatus`,
`finalUrl`, and `linkStatus`). `prefillSchema` is omitted unless the portal
itself documents supported query parameters. A homepage URL is never exposed
as a scheme or apply link.

The crawler uses the exact `YojanaSetuBot/1.0` user agent, checks each host's
`robots.txt`, waits at least one second between requests to the same host, uses
five-second request timeouts, sends `HEAD` before `GET` with
`Range: bytes=0-2048`, and follows redirects. Only `*.gov.in`, `*.nic.in`, and the explicitly allowed
Maharashtra state PSU host `mahadiscom.in` are accepted.

`cache/links.json` stores the last successfully verified URLs and page-backed
application details by record ID. Failed checks use that cache and mark links
`stale`; they do not replace good cached values with `null`. Each direct scrape
run writes `link-report.json`, including checked, ok, redirected, dead,
stale, homepage-rejected, missing, and homepage-only counts plus per-ID
discovery attempts. When invoked in CI, the runner exits unsuccessfully if dead
links or homepage-only discoveries remain.

## D1 SQL export

From the repository root, run the scrapers and write non-fallback rows as D1 SQL:

```sh
node --experimental-strip-types server/scrapers/to-sql.ts > db/generated.sql
```

The exporter emits one `INSERT OR REPLACE` statement per scheme or government
rule and follows the column definitions in `db/schema.sql`. It safely quotes
string literals, stores `eligibility` and `documents` as JSON text, and omits
any row whose ID appears in the runner's `fallbackIds`. If every current row is
a fallback, the output is intentionally empty; review the scraper output before
applying it to a database.

To apply a generated file to a local D1 database, use:

```sh
npx wrangler d1 execute yojana-setu-db --local --file=db/generated.sql
```

The root `package.json` is owned by YS-Core-API. Once that project accepts the
SQL export, it can add an `npm run scrape:sql` alias for the command above; this
PR intentionally does not modify `package.json` or `package-lock.json`.
