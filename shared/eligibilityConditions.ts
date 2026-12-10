import type { EligibilityCheck } from "./types";

type ConditionScheme = { id: string; requiresGraduate?: boolean };

const REQUIRED_BY_SCHEME: Record<string, EligibilityCheck[]> = {
  "ka-sc-post-matric-scholarship": ["sc-community", "currently-enrolled"],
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

export function requiredEligibilityChecks(scheme: ConditionScheme): EligibilityCheck[] {
  const checks = [...(REQUIRED_BY_SCHEME[scheme.id] ?? [])];
  if (scheme.requiresGraduate) checks.push("graduate-or-diploma");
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
