/**
 * Core domain types for YojanaSetu.
 *
 * These interfaces are the contract shared by the database layer,
 * the Cloudflare Worker API (`worker/index.ts`) and any frontend.
 * Field names use camelCase here; the D1 schema (`db/schema.sql`)
 * stores the same fields in snake_case.
 */

/** A scheme available across India, or scoped to one supported state. */
export type StateCode =
  | "national"
  | "up"
  | "bihar"
  | "maharashtra"
  | "rajasthan"
  | "mp";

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

/** Every valid `StateCode`, for runtime validation of API input. */
export const STATE_CODES: readonly StateCode[] = [
  "national",
  "up",
  "bihar",
  "maharashtra",
  "rajasthan",
  "mp",
];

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

/**
 * A government welfare scheme listed on YojanaSetu.
 *
 * `minAge`, `maxAge` and `maxAnnualIncomeInr` are `null` when the
 * scheme has no such restriction. `gender` is `null` when the scheme
 * is open to all genders.
 */
export interface Scheme {
  /** Stable slug identifier, e.g. `"pm-kisan"`. */
  id: string;
  name: string;
  description: string;
  stateCode: StateCode;
  targetGroup: TargetGroup;
  /** Human-readable benefit, e.g. `"₹6,000 per year in three instalments"`. */
  benefit: string;
  /** Eligibility criteria in plain language. */
  eligibility: string[];
  /** Documents usually required when applying. */
  documents: string[];
  /** How to apply, in plain language. */
  howToApply: string;
  /** Official application / information page, if known. */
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
