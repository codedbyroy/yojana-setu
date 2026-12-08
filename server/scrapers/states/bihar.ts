import { scrapeStateCatalog } from "./common.ts";
import type { Scheme } from "../../../shared/types.ts";

export const CONFIG = {
  id: "bihar",
  stateName: "Bihar",
  stateCode: "bihar",

  sourceUrls: ["https://medhasoft.bih.nic.in/", "https://state.bihar.gov.in/"],
  fallbackRecords: [
    {
      id: "mukhyamantri-kanya-utthan-yojana",
      name: "Mukhyamantri Kanya Utthan Yojana",
      description:
        "A Bihar programme that provides support to eligible girls at specified education and development milestones. Verify the current eligibility and application process through Bihar's official services.",
      category: "Education and women empowerment",
      ministry: "Government of Bihar",
      eligibility: "Eligibility depends on the applicable programme component and current Bihar guidelines.",
      benefits: "Milestone-based support for eligible beneficiaries; check official notices for current amounts and terms.",
      applicationUrl: "https://medhasoft.bih.nic.in/",
      sourceUrl: "https://medhasoft.bih.nic.in/",
      tags: ["girls", "students", "education"],
    },
  ],
} as const;

export async function scrapeBiharSchemes(): Promise<Scheme[]> {
  return scrapeStateCatalog(CONFIG);
}

export const scrapeBihar = scrapeBiharSchemes;
