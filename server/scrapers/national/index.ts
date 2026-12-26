import { scrapeMyScheme } from "./myscheme.ts";
import { scrapePib } from "./pib.ts";

export { scrapeMyScheme, scrapeMyscheme } from "./myscheme.ts";
export { scrapePib, scrapePIB } from "./pib.ts";

export const nationalSchemeScrapers = [
  { id: "myscheme", run: scrapeMyScheme },
] as const;

export const nationalRuleScrapers = [
  { id: "pib", run: scrapePib },
] as const;
