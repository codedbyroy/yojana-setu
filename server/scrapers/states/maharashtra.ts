import { scrapeStateCatalog } from "./common.ts";
import type { Scheme } from "../../../shared/types.ts";

export const CONFIG = {
  id: "maharashtra",
  stateName: "Maharashtra",
  stateCode: "maharashtra",

  sourceUrls: [
    "https://ladakibahin.maharashtra.gov.in/",
    "https://mahadbt.maharashtra.gov.in/",
    "https://www.maharashtra.gov.in/",
  ],
  fallbackRecords: [
    {
      id: "majhi-ladki-bahin-yojana",
      name: "Mukhyamantri Majhi Ladki Bahin Yojana",
      description:
        "A Maharashtra women-focused support programme. Current eligibility, application status, and benefit terms should be confirmed from the official state portal.",
      category: "Women and family welfare",
      ministry: "Government of Maharashtra",
      eligibility: "Eligibility is subject to current state guidelines and verification by the administering department.",
      benefits: "State support for eligible women; confirm the current benefit amount and terms on the official portal.",
      applicationUrl: "https://ladakibahin.maharashtra.gov.in/",
      sourceUrl: "https://ladakibahin.maharashtra.gov.in/",
      tags: ["women", "families", "Maharashtra"],
    },
  ],
} as const;

export async function scrapeMaharashtraSchemes(): Promise<Scheme[]> {
  return scrapeStateCatalog(CONFIG);
}

export const scrapeMaharashtra = scrapeMaharashtraSchemes;
