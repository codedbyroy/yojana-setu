import { scrapeStateCatalog } from "./common.ts";
import type { Scheme } from "../../../shared/types.ts";

export const CONFIG = {
  id: "rajasthan",
  stateName: "Rajasthan",
  stateCode: "rajasthan",

  sourceUrls: [
    "https://sje.rajasthan.gov.in/",
    "https://rajshaladarpan.nic.in/",
    "https://rajasthan.gov.in/",
  ],
  fallbackRecords: [
    {
      id: "mukhyamantri-rajshri-yojana",
      name: "Mukhyamantri Rajshri Yojana",
      description:
        "A Rajasthan programme supporting the welfare and education of eligible girls. Refer to current state guidelines for the applicable stages and eligibility.",
      category: "Women and child development",
      ministry: "Government of Rajasthan",
      eligibility: "Eligibility and programme stages are governed by current Rajasthan guidelines.",
      benefits: "Support at defined milestones for eligible beneficiaries; confirm current terms with the administering department.",
      applicationUrl: "https://rajasthan.gov.in/",
      sourceUrl: "https://rajasthan.gov.in/",
      tags: ["girls", "education", "child development"],
    },
  ],
} as const;

export async function scrapeRajasthanSchemes(): Promise<Scheme[]> {
  return scrapeStateCatalog(CONFIG);
}

export const scrapeRajasthan = scrapeRajasthanSchemes;
