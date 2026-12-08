import { scrapeBiharSchemes } from "./bihar.ts";
import { scrapeMaharashtraSchemes } from "./maharashtra.ts";
import { scrapeMpSchemes } from "./mp.ts";
import { scrapeRajasthanSchemes } from "./rajasthan.ts";
import { scrapeUpSchemes } from "./up.ts";

export { scrapeStateCatalog } from "./common.ts";
export { scrapeBiharSchemes, scrapeBihar } from "./bihar.ts";
export { scrapeMaharashtraSchemes, scrapeMaharashtra } from "./maharashtra.ts";
export { scrapeMpSchemes, scrapeMP } from "./mp.ts";
export { scrapeRajasthanSchemes, scrapeRajasthan } from "./rajasthan.ts";
export { scrapeUpSchemes, scrapeUP } from "./up.ts";

export const stateScrapers = [
  { id: "up", state: "Uttar Pradesh", run: scrapeUpSchemes },
  { id: "bihar", state: "Bihar", run: scrapeBiharSchemes },
  { id: "maharashtra", state: "Maharashtra", run: scrapeMaharashtraSchemes },
  { id: "rajasthan", state: "Rajasthan", run: scrapeRajasthanSchemes },
  { id: "mp", state: "Madhya Pradesh", run: scrapeMpSchemes },
] as const;
