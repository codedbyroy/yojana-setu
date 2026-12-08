import { STATE_CATALOG } from "./catalog.ts";
import { scrapeStateCatalog } from "./common.ts";

export { STATE_CATALOG, stateCatalog, catalogEntryFor } from "./catalog.ts";
export { scrapeStateCatalog, mySchemeStateSearchUrl } from "./common.ts";
export { EXISTING_STATE_FALLBACKS, fallbackRecordsFor } from "./fallbacks.ts";
export type { JurisdictionCode, StateCatalogEntry } from "./catalog.ts";

/** One uniform scraper instance per non-national state or union territory. */
export const stateScrapers = STATE_CATALOG.map((entry) => ({
  id: entry.code,
  state: entry.name,
  kind: entry.kind,
  run: () => scrapeStateCatalog(entry),
}));
