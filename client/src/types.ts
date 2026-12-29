// Mirrors shared/types.ts (source of truth). Keep in sync manually — Vite client cannot import outside client/.

export type StateCode =
  | 'national'
  | 'up'
  | 'mp'
  | 'bihar'
  | 'rajasthan'
  | 'maharashtra'
  | 'andhra-pradesh'
  | 'arunachal-pradesh'
  | 'assam'
  | 'chhattisgarh'
  | 'goa'
  | 'gujarat'
  | 'haryana'
  | 'himachal-pradesh'
  | 'jharkhand'
  | 'karnataka'
  | 'kerala'
  | 'manipur'
  | 'meghalaya'
  | 'mizoram'
  | 'nagaland'
  | 'odisha'
  | 'punjab'
  | 'sikkim'
  | 'tamil-nadu'
  | 'telangana'
  | 'tripura'
  | 'uttarakhand'
  | 'west-bengal'
  | 'andaman-and-nicobar-islands'
  | 'chandigarh'
  | 'dadra-and-nagar-haveli-and-daman-and-diu'
  | 'delhi'
  | 'jammu-and-kashmir'
  | 'ladakh'
  | 'lakshadweep'
  | 'puducherry';
export type TargetGroup = 'farmers' | 'families' | 'students' | 'women' | 'seniors';
export type Occupation = 'farmer' | 'student' | 'salaried' | 'self-employed' | 'homemaker' | 'retired' | 'other';
export type Gender = 'male' | 'female' | 'other';
export type EligibilityCheck = 'sc-community' | 'currently-enrolled' | 'widow' | 'has-disability' | 'widow-or-disability' | 'no-other-pension' | 'aadhaar-linked-bank-account' | 'no-existing-lpg' | 'secc-listed' | 'rural-no-pucca-house' | 'no-adult-income-limit' | 'graduate-or-diploma' | 'e-kyc-completed' | 'farmer-household' | 'female-applicant' | 'pregnant-or-lactating' | 'first-living-child' | 'not-regular-government-employee' | 'regular-attendance';
export type ProfileField = 'stateCode' | 'age' | 'annualIncomeInr' | 'occupation' | 'gender';
export type SchemeLinkStatus = 'ok' | 'redirected' | 'stale' | 'dead' | 'unchecked' | 'current';

/** Personal answers stored only in this browser's local storage when explicitly remembered. */
export interface LocalProfile {
  stateCode: StateCode;
  age: number;
  annualIncomeInr: number;
  occupation: Occupation | null;
  gender: Gender | null;
}

/** Mirrors the shared government scheme domain model. */
export interface Scheme {
  id: string;
  name: string;
  /** Hindi titles and detail text are optional for backward compatibility. */
  nameHi?: string | null;
  description: string;
  descriptionHi?: string | null;
  stateCode: StateCode;
  targetGroup: TargetGroup;
  benefit: string;
  benefitHi?: string | null;
  eligibility: string[];
  eligibilityHi?: string[];
  documents: string[];
  documentsHi?: string[];
  howToApply: string;
  howToApplyHi?: string | null;
  applyStepsHi?: string[];
  requiresGraduate?: boolean;
  /** Optional validated application and prefill metadata from the API/catalogue. */
  applyUrl?: string | null;
  schemeUrl?: string | null;
  applyMode?: 'online' | 'csc' | 'offline' | 'unknown';
  applySteps?: string[];
  helpline?: string | null;
  linkCheckedAt?: string | null;
  linkStatus?: SchemeLinkStatus;
  prefillSchema?: Array<{ field: ProfileField; param?: string; parameter: string }>;
  departmentPath?: string | null;
  officialUrl: string | null;
  minAge: number | null;
  maxAge: number | null;
  maxAnnualIncomeInr: number | null;
  requiresFarmer: boolean;
  gender: Gender | null;
  createdAt: string;
  updatedAt: string;
}

/** Mirrors the shared government rule / notification domain model. */
export interface GovtRule {
  id: string;
  title: string;
  summary: string;
  details: string;
  stateCode: StateCode;
  category: string;
  effectiveDate: string | null;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Input accepted by POST /api/eligibility. */
export interface EligibilityInput {
  stateCode: StateCode;
  targetGroup?: TargetGroup;
  age?: number;
  annualIncomeInr?: number;
  occupation?: Occupation;
  gender?: Gender;
  conditions?: Partial<Record<EligibilityCheck, boolean>>;
}

/** Exact result shape returned by POST /api/eligibility. */
export interface EligibilityResult {
  eligible: Scheme[];
  ineligible: Array<{
    scheme: Scheme;
    reasons: string[];
  }>;
}

// UI-only types. StateId deliberately excludes the national-wide code used by schemes.
export type StateId = Exclude<StateCode, 'national'>;
export type StateFilter = StateCode | 'all';
export type TargetGroupFilter = TargetGroup | 'all';
export type FeedSource = 'live' | 'static' | 'preview';

export interface StateInfo {
  id: StateId;
  route: `/state/${StateId}`;
  name: string;
  abbreviation: string;
  region: string;
  description: string;
  accent: string;
}

export interface TargetGroupInfo {
  id: TargetGroup;
  label: string;
  description: string;
}

export interface EligibilityLaunch {
  stateCode?: StateCode;
  targetGroup?: TargetGroup;
}

export type OpenEligibility = (prefill?: EligibilityLaunch) => void;
