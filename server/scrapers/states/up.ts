import { scrapeStateCatalog } from "./common.ts";
import type { Scheme } from "../../../shared/types.ts";

export const CONFIG = {
  id: "up",
  stateName: "Uttar Pradesh",
  stateCode: "up",

  sourceUrls: [
    "https://scholarship.up.gov.in/",
    "https://mksy.up.gov.in/",
    "https://up.gov.in/",
  ],
  fallbackRecords: [
    {
      id: "mukhyamantri-kanya-sumangala-yojana",
      name: "Mukhyamantri Kanya Sumangala Yojana",
      description:
        "A Uttar Pradesh programme supporting eligible girls through staged assistance. Confirm the current stages, eligibility, and application window on the official portal.",
      category: "Women and child development",
      ministry: "Department of Women Welfare, Uttar Pradesh",
      eligibility: "Conditions and eligible categories are set by the current Uttar Pradesh scheme guidelines.",
      benefits: "Staged assistance for eligible girls; verify the current benefit schedule on the official portal.",
      applicationUrl: "https://mksy.up.gov.in/",
      sourceUrl: "https://mksy.up.gov.in/",
      tags: ["girls", "women", "child development"],
    },
  ],
} as const;

export async function scrapeUpSchemes(): Promise<Scheme[]> {
  return scrapeStateCatalog(CONFIG);
}

export const scrapeUP = scrapeUpSchemes;
