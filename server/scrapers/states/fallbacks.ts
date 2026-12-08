import type { JurisdictionCode, StateCatalogEntry } from "./catalog.ts";

/** The five existing state fallback rows, retained verbatim from the prior scrapers. */
export const EXISTING_STATE_FALLBACKS: Partial<Record<JurisdictionCode, readonly Record<string, unknown>[]>> = {
  bihar: [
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
  maharashtra: [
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
  mp: [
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
  rajasthan: [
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
  up: [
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
};

function genericFallback(entry: StateCatalogEntry): Record<string, unknown> {
  return {
    id: "public-scheme-information",
    name: `${entry.name} Public Scheme Information`,
    description:
      `No public scheme records were available from the configured sources during this offline scrape. This placeholder is not a verified benefit; check the ${entry.name} government portal for current programmes.`,
    category: "Government scheme information",
    ministry: `Government of ${entry.name}`,
    eligibility: "This placeholder has no verified eligibility criteria. Refer to the current official scheme guidelines.",
    benefits: "No benefit is asserted by this placeholder. Confirm programme details with the administering department.",
    sourceUrl: entry.portals[0],
    tags: ["government", "scheme information", entry.name],
  };
}

export function fallbackRecordsFor(entry: StateCatalogEntry): readonly Record<string, unknown>[] {
  return EXISTING_STATE_FALLBACKS[entry.code] ?? [genericFallback(entry)];
}

export const existingStateFallbacks = EXISTING_STATE_FALLBACKS;
