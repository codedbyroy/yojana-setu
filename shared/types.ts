/**
 * Core domain types for YojanaSetu.
 *
 * These interfaces are the contract shared by the database layer,
 * the Cloudflare Worker API (`worker/index.ts`) and any frontend.
 * Field names use camelCase here; the D1 schema (`db/schema.sql`)
 * stores the same fields in snake_case.
 */

/**
 * A scheme available across India (`"national"`) or scoped to one of
 * the 36 states / union territories. Slugs are the route slugs used
 * in URLs (`/api/schemes?state=<code>`).
 */
export type StateCode =
  | "national"
  | "up"
  | "bihar"
  | "mp"
  | "maharashtra"
  | "rajasthan"
  | "andhra-pradesh"
  | "arunachal-pradesh"
  | "assam"
  | "chhattisgarh"
  | "goa"
  | "gujarat"
  | "haryana"
  | "himachal-pradesh"
  | "jharkhand"
  | "karnataka"
  | "kerala"
  | "manipur"
  | "meghalaya"
  | "mizoram"
  | "nagaland"
  | "odisha"
  | "punjab"
  | "sikkim"
  | "tamil-nadu"
  | "telangana"
  | "tripura"
  | "uttarakhand"
  | "west-bengal"
  | "andaman-and-nicobar-islands"
  | "chandigarh"
  | "dadra-and-nagar-haveli-and-daman-and-diu"
  | "delhi"
  | "jammu-and-kashmir"
  | "ladakh"
  | "lakshadweep"
  | "puducherry";

/** Whether a `StateCode` is the nationwide scope, a state, or a UT. */
export type StateKind = "national" | "state" | "ut";

/** Who a scheme or rule is primarily meant for. */
export type TargetGroup =
  | "farmers"
  | "families"
  | "students"
  | "women"
  | "seniors";

/** Occupation reported by a user when checking eligibility. */
export type Occupation =
  | "farmer"
  | "student"
  | "salaried"
  | "self-employed"
  | "homemaker"
  | "retired"
  | "other";

/** Gender reported by a user when checking eligibility. */
export type Gender = "male" | "female" | "other";

/** How an application for a scheme is submitted. */
export type ApplyMode = "online" | "csc" | "offline" | "unknown";

/** Health of a scheme's outbound links, as last checked. */
export type LinkStatus = "ok" | "redirected" | "stale" | "dead" | "unchecked";

/**
 * One officially supported prefill parameter for an application form,
 * mapping a form field to a query parameter name. Only set when the
 * official application page supports it.
 */
export interface PrefillField {
  field: string;
  param: string;
}

/** Every valid `StateCode`, for runtime validation of API input. */
export const STATE_CODES: readonly StateCode[] = [
  "national",
  "up",
  "bihar",
  "mp",
  "maharashtra",
  "rajasthan",
  "andhra-pradesh",
  "arunachal-pradesh",
  "assam",
  "chhattisgarh",
  "goa",
  "gujarat",
  "haryana",
  "himachal-pradesh",
  "jharkhand",
  "karnataka",
  "kerala",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "odisha",
  "punjab",
  "sikkim",
  "tamil-nadu",
  "telangana",
  "tripura",
  "uttarakhand",
  "west-bengal",
  "andaman-and-nicobar-islands",
  "chandigarh",
  "dadra-and-nagar-haveli-and-daman-and-diu",
  "delhi",
  "jammu-and-kashmir",
  "ladakh",
  "lakshadweep",
  "puducherry",
];

/** Display name for every `StateCode` (exhaustive). */
export const STATE_NAMES: Record<StateCode, string> = {
  "national": "National",
  "up": "Uttar Pradesh",
  "bihar": "Bihar",
  "mp": "Madhya Pradesh",
  "maharashtra": "Maharashtra",
  "rajasthan": "Rajasthan",
  "andhra-pradesh": "Andhra Pradesh",
  "arunachal-pradesh": "Arunachal Pradesh",
  "assam": "Assam",
  "chhattisgarh": "Chhattisgarh",
  "goa": "Goa",
  "gujarat": "Gujarat",
  "haryana": "Haryana",
  "himachal-pradesh": "Himachal Pradesh",
  "jharkhand": "Jharkhand",
  "karnataka": "Karnataka",
  "kerala": "Kerala",
  "manipur": "Manipur",
  "meghalaya": "Meghalaya",
  "mizoram": "Mizoram",
  "nagaland": "Nagaland",
  "odisha": "Odisha",
  "punjab": "Punjab",
  "sikkim": "Sikkim",
  "tamil-nadu": "Tamil Nadu",
  "telangana": "Telangana",
  "tripura": "Tripura",
  "uttarakhand": "Uttarakhand",
  "west-bengal": "West Bengal",
  "andaman-and-nicobar-islands": "Andaman & Nicobar Islands",
  "chandigarh": "Chandigarh",
  "dadra-and-nagar-haveli-and-daman-and-diu": "Dadra & Nagar Haveli and Daman & Diu",
  "delhi": "Delhi (NCT)",
  "jammu-and-kashmir": "Jammu & Kashmir",
  "ladakh": "Ladakh",
  "lakshadweep": "Lakshadweep",
  "puducherry": "Puducherry",
};

/** Whether each `StateCode` is national, a state, or a UT (exhaustive). */
export const STATE_KIND: Record<StateCode, StateKind> = {
  "national": "national",
  "up": "state",
  "bihar": "state",
  "mp": "state",
  "maharashtra": "state",
  "rajasthan": "state",
  "andhra-pradesh": "state",
  "arunachal-pradesh": "state",
  "assam": "state",
  "chhattisgarh": "state",
  "goa": "state",
  "gujarat": "state",
  "haryana": "state",
  "himachal-pradesh": "state",
  "jharkhand": "state",
  "karnataka": "state",
  "kerala": "state",
  "manipur": "state",
  "meghalaya": "state",
  "mizoram": "state",
  "nagaland": "state",
  "odisha": "state",
  "punjab": "state",
  "sikkim": "state",
  "tamil-nadu": "state",
  "telangana": "state",
  "tripura": "state",
  "uttarakhand": "state",
  "west-bengal": "state",
  "andaman-and-nicobar-islands": "ut",
  "chandigarh": "ut",
  "dadra-and-nagar-haveli-and-daman-and-diu": "ut",
  "delhi": "ut",
  "jammu-and-kashmir": "ut",
  "ladakh": "ut",
  "lakshadweep": "ut",
  "puducherry": "ut",
};

/** One jurisdiction as returned by `GET /api/states`. */
export interface StateSummary {
  code: StateCode;
  name: string;
  kind: StateKind;
  schemeCount: number;
  ruleCount: number;
}

/** Every valid `TargetGroup`, for runtime validation of API input. */
export const TARGET_GROUPS: readonly TargetGroup[] = [
  "farmers",
  "families",
  "students",
  "women",
  "seniors",
];

/** Every valid `Occupation`, for runtime validation of API input. */
export const OCCUPATIONS: readonly Occupation[] = [
  "farmer",
  "student",
  "salaried",
  "self-employed",
  "homemaker",
  "retired",
  "other",
];

/** Every valid `Gender`, for runtime validation of API input. */
export const GENDERS: readonly Gender[] = ["male", "female", "other"];

/** Every valid `ApplyMode`, for runtime validation of stored data. */
export const APPLY_MODES: readonly ApplyMode[] = [
  "online",
  "csc",
  "offline",
  "unknown",
];

/** Every valid `LinkStatus`, for runtime validation of stored data. */
export const LINK_STATUSES: readonly LinkStatus[] = [
  "ok",
  "redirected",
  "stale",
  "dead",
  "unchecked",
];

export function isStateCode(value: unknown): value is StateCode {
  return (
    typeof value === "string" &&
    (STATE_CODES as readonly string[]).includes(value)
  );
}

export function isTargetGroup(value: unknown): value is TargetGroup {
  return (
    typeof value === "string" &&
    (TARGET_GROUPS as readonly string[]).includes(value)
  );
}

export function isOccupation(value: unknown): value is Occupation {
  return (
    typeof value === "string" &&
    (OCCUPATIONS as readonly string[]).includes(value)
  );
}

export function isGender(value: unknown): value is Gender {
  return (
    typeof value === "string" &&
    (GENDERS as readonly string[]).includes(value)
  );
}

export function isApplyMode(value: unknown): value is ApplyMode {
  return (
    typeof value === "string" &&
    (APPLY_MODES as readonly string[]).includes(value)
  );
}

export function isLinkStatus(value: unknown): value is LinkStatus {
  return (
    typeof value === "string" &&
    (LINK_STATUSES as readonly string[]).includes(value)
  );
}

/**
 * A government welfare scheme listed on YojanaSetu.
 *
 * `minAge`, `maxAge` and `maxAnnualIncomeInr` are `null` when the
 * scheme has no such restriction. `gender` is `null` when the scheme
 * is open to all genders.
 */
export const ELIGIBILITY_CHECKS = [
  "sc-community",
  "currently-enrolled",
  "graduate-or-diploma",
  "widow",
  "has-disability",
  "widow-or-disability",
  "no-other-pension",
  "aadhaar-linked-bank-account",
  "no-existing-lpg",
  "secc-listed",
  "rural-no-pucca-house",
  "no-adult-income-limit",
  "e-kyc-completed",
  "farmer-household",
  "female-applicant",
  "pregnant-or-lactating",
  "first-living-child",
  "not-regular-government-employee",
  "regular-attendance",
] as const;
export type EligibilityCheck = (typeof ELIGIBILITY_CHECKS)[number];

export interface Scheme {
  /** Stable slug identifier, e.g. `"pm-kisan"`. */
  id: string;
  name: string;
  nameHi?: string | null;
  description: string;
  descriptionHi?: string | null;
  stateCode: StateCode;
  targetGroup: TargetGroup;
  /** Human-readable benefit, e.g. `"₹6,000 per year in three instalments"`. */
  benefit: string;
  benefitHi?: string | null;
  /** Eligibility criteria in plain language. */
  eligibility: string[];
  eligibilityHi?: string[];
  /** Documents usually required when applying. */
  documents: string[];
  documentsHi?: string[];
  /** How to apply, in plain language. */
  howToApply: string;
  howToApplyHi?: string | null;
  applyStepsHi?: string[];
  /** Exclude current students from schemes for completed graduates/diploma holders. */
  requiresGraduate?: boolean;
  /**
   * Canonical (information) page for this scheme, if known.
   * The API always returns these deep-link fields (null when unknown);
   * they are optional in the type so existing `Scheme` constructors
   * (e.g. the scrapers) keep compiling without modification.
   */
  schemeUrl?: string | null;
  /** Where the application starts, if known. `null` when absent or dead. */
  applyUrl?: string | null;
  /** How the application is submitted. */
  applyMode?: ApplyMode;
  /** Ordered plain-language steps to apply. */
  applySteps?: string[];
  /** Official helpline number, if known. */
  helpline?: string | null;
  /** ISO date the outbound links were last checked, if ever. */
  linkCheckedAt?: string | null;
  /** Health of the outbound links, as last checked. */
  linkStatus?: LinkStatus;
  /**
   * True when the links have not been checked within 45 days (or
   * never). Computed by the API on every response; not stored.
   */
  linkStale?: boolean;
  /** Officially supported form prefill parameters, if any. */
  prefillSchema?: PrefillField[];
  /**
   * @deprecated Use `applyUrl ?? schemeUrl`. Kept as a backwards-
   * compatible alias so existing clients keep working; the API
   * always sets it to `applyUrl ?? schemeUrl`.
   */
  officialUrl: string | null;
  minAge: number | null;
  maxAge: number | null;
  /** Maximum annual family income in ₹, or `null` if there is no cap. */
  maxAnnualIncomeInr: number | null;
  /** True when only farmer families can apply. */
  requiresFarmer: boolean;
  /** Restricts the scheme to one gender; `null` means open to all. */
  gender: Gender | null;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** ISO 8601 timestamp. */
  updatedAt: string;
}

/** A government rule / notification relevant to citizens. */
export interface GovtRule {
  /** Stable slug identifier, e.g. `"pm-kisan-ekyc-mandatory"`. */
  id: string;
  title: string;
  summary: string;
  details: string;
  stateCode: StateCode;
  /** Broad category, e.g. `"agriculture"`, `"tax"`, `"education"`. */
  category: string;
  /** Date the rule takes effect (`YYYY-MM-DD`), if known. */
  effectiveDate: string | null;
  /** Official source page, if known. */
  sourceUrl: string | null;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** ISO 8601 timestamp. */
  updatedAt: string;
}

/**
 * Input to the eligibility checker (`POST /api/eligibility`).
 *
 * `stateCode` is the user's home state: national schemes always apply,
 * and state schemes only apply when they match. Every other field is
 * optional — when a field is omitted the checker simply does not use
 * it to rule a scheme out.
 */
export interface EligibilityInput {
  stateCode: StateCode;
  targetGroup?: TargetGroup;
  age?: number;
  /** Annual family income in ₹. */
  annualIncomeInr?: number;
  occupation?: Occupation;
  gender?: Gender;
  /** Explicit yes/no answers; omitted means unknown and cannot qualify a required condition. */
  conditions?: Partial<Record<EligibilityCheck, boolean>>;
}

/** Result of the eligibility checker. */
export interface EligibilityResult {
  /** Schemes the user appears eligible for. */
  eligible: Scheme[];
  /** Schemes the user is not eligible for, with plain-language reasons. */
  ineligible: Array<{
    scheme: Scheme;
    reasons: string[];
  }>;
}
