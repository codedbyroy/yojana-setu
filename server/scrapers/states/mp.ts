import { scrapeStateCatalog } from "./common.ts";
import type { Scheme } from "../../../shared/types.ts";

export const CONFIG = {
  id: "mp",
  stateName: "Madhya Pradesh",
  stateCode: "mp",

  sourceUrls: [
    "https://cmladlibehna.mp.gov.in/",
    "https://ladlilaxmi.mp.gov.in/",
    "https://mp.gov.in/",
  ],
  fallbackRecords: [
    {
      id: "ladli-laxmi-yojana",
      name: "Ladli Laxmi Yojana",
      description:
        "A Madhya Pradesh programme supporting the welfare and education of eligible girls. Check the official portal for current registration conditions and benefits.",
      category: "Women and child development",
      ministry: "Government of Madhya Pradesh",
      eligibility: "Eligibility is defined by the current Madhya Pradesh scheme guidelines.",
      benefits: "Education- and welfare-linked support for eligible beneficiaries; verify current terms on the official portal.",
      applicationUrl: "https://ladlilaxmi.mp.gov.in/",
      sourceUrl: "https://ladlilaxmi.mp.gov.in/",
      tags: ["girls", "education", "child development"],
    },
  ],
} as const;

export async function scrapeMpSchemes(): Promise<Scheme[]> {
  return scrapeStateCatalog(CONFIG);
}

export const scrapeMP = scrapeMpSchemes;
