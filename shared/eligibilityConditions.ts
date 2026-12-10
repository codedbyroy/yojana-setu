import type { EligibilityCheck } from "./types";

type ConditionScheme = { id: string; requiresGraduate?: boolean; targetGroup?: string; eligibility?: string[] };

const REQUIRED_BY_SCHEME: Record<string, EligibilityCheck[]> = {
  "ka-sc-post-matric-scholarship": ["sc-community", "currently-enrolled"],
  "bihar-divyangjan-pension": ["has-disability"],
  "rashtriya-vayoshri-yojana": ["has-disability"],
  "up-vidhwa-pension": ["widow", "no-other-pension"],
  "pm-kisan": ["farmer-household", "aadhaar-linked-bank-account", "e-kyc-completed"],
  "pm-jay-ayushman": ["secc-listed"],
  "pmay-gramin": ["rural-no-pucca-house", "secc-listed", "no-adult-income-limit"],
  "bihar-vridhjan-pension": ["no-other-pension"],
  "pb-old-age-pension": ["no-other-pension"],
  "sk-old-age-pension": ["no-other-pension"],
  "national-matru-vandana": ["pregnant-or-lactating", "first-living-child", "aadhaar-linked-bank-account", "not-regular-government-employee"],
  "national-ujjwala": ["female-applicant", "no-existing-lpg"],
};

// These schemes accept an age route OR a confirmed widow/disability route.
const AGE_OR_STATUS_BY_SCHEME: Record<string, number> = {
  "dl-pension": 60,
  "jk-isss": 60,
  "tr-social-pension": 60,
};

export function conditionInputChecksFor(state: string, group: string): EligibilityCheck[] {
  const visible = new Set<EligibilityCheck>();
  if (group === "students") {
    visible.add("currently-enrolled");
    visible.add("regular-attendance");
  }
  if (state === "karnataka" && group === "students") {
    visible.add("sc-community");
    visible.add("graduate-or-diploma");
  }
  if (group === "families") {
    visible.add("secc-listed");
    visible.add("rural-no-pucca-house");
    visible.add("no-adult-income-limit");
  }
  if (group === "farmers") {
    visible.add("farmer-household");
    visible.add("aadhaar-linked-bank-account");
    visible.add("e-kyc-completed");
  }
  if (group === "women") {
    for (const check of ["aadhaar-linked-bank-account", "no-existing-lpg", "female-applicant", "pregnant-or-lactating", "first-living-child", "not-regular-government-employee"] as const) visible.add(check);
  }
  if ((state === "bihar" && group === "families") || (state === "national" && group === "seniors") || (["delhi", "jammu-and-kashmir", "tripura"].includes(state) && ["seniors", "women"].includes(group))) {
    visible.add("has-disability");
  }
  if ((state === "up" && group === "women") || (["delhi", "jammu-and-kashmir", "tripura"].includes(state) && ["seniors", "women"].includes(group))) visible.add("widow");
  if ((state === "up" && group === "women") || (group === "seniors" && ["bihar", "punjab", "sikkim"].includes(state))) visible.add("no-other-pension");
  return [...visible];
}

export function requiredEligibilityChecks(scheme: ConditionScheme): EligibilityCheck[] {
  const checks = [...(REQUIRED_BY_SCHEME[scheme.id] ?? [])];
  if (scheme.requiresGraduate) checks.push("graduate-or-diploma");
  const criteria = (scheme.eligibility ?? []).join(" ");
  const enrollmentIsRequired = /\b(enrolled|admitted|studying|attendance)\b|regular\s+full[-\s]?time|degree course|post[- ]matric/i.test(criteria);
  if (scheme.targetGroup === "students" && !scheme.requiresGraduate && enrollmentIsRequired && !checks.includes("currently-enrolled")) {
    checks.push("currently-enrolled");
  }
  if (scheme.targetGroup === "students" && /\battendance\b/i.test(criteria)) checks.push("regular-attendance");
  return checks;
}

/** Missing/negative confirmations are ineligible; qualifying age can satisfy pension alternatives. */
export function missingEligibilityChecks(
  scheme: ConditionScheme,
  answers: Partial<Record<EligibilityCheck, boolean>> | undefined,
  age?: number,
): EligibilityCheck[] {
  const missing = requiredEligibilityChecks(scheme).filter((check) => answers?.[check] !== true);
  const alternativeAge = AGE_OR_STATUS_BY_SCHEME[scheme.id];
  if (
    alternativeAge !== undefined
    && (age === undefined || age < alternativeAge)
    && answers?.widow !== true
    && answers?.["has-disability"] !== true
  ) {
    missing.push("widow-or-disability");
  }
  return missing;
}
