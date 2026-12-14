// Mirrors shared/types.ts (source of truth). Keep in sync manually — Vite client cannot import outside client/.

export type StateCode =
  | 'national'
  | 'up' | 'bihar' | 'mp' | 'maharashtra' | 'rajasthan'
  | 'andhra-pradesh' | 'arunachal-pradesh' | 'assam' | 'chhattisgarh' | 'goa' | 'gujarat' | 'haryana'
  | 'himachal-pradesh' | 'jharkhand' | 'karnataka' | 'kerala' | 'manipur' | 'meghalaya' | 'mizoram'
  | 'nagaland' | 'odisha' | 'punjab' | 'sikkim' | 'tamil-nadu' | 'telangana' | 'tripura'
  | 'uttarakhand' | 'west-bengal'
  | 'andaman-and-nicobar-islands' | 'chandigarh' | 'dadra-and-nagar-haveli-and-daman-and-diu'
  | 'delhi' | 'jammu-and-kashmir' | 'ladakh' | 'lakshadweep' | 'puducherry';
export type TargetGroup = 'farmers' | 'families' | 'students' | 'women' | 'seniors';
export type Occupation = 'farmer' | 'student' | 'salaried' | 'self-employed' | 'homemaker' | 'retired' | 'other';
export type Gender = 'male' | 'female' | 'other';
export type ProfileField = 'stateCode' | 'age' | 'annualIncomeInr' | 'occupation' | 'gender';
export type SchemeLinkStatus = 'ok' | 'redirected' | 'stale' | 'dead' | 'unchecked' | 'current';
export type SchemeApplicationStatus = 'open' | 'closed' | 'unknown';

/** Personal eligibility answers stored only in this browser's local storage. */
export interface LocalProfile {
  stateCode: StateCode;
  age: number;
  annualIncomeInr: number;
  occupation: Occupation | null;
  gender: Gender | null;
}

/** Mirrors the shared government scheme domain model, with optional client discovery metadata. */
export interface Scheme {
  id: string;
  name: string;
  description: string;
  stateCode: StateCode;
  targetGroup: TargetGroup;
  benefit: string;
  eligibility: string[];
  documents: string[];
  howToApply: string;
  /** Public application portal; consumers may fall back to schemeUrl. */
  applyUrl?: string | null;
  /** Public scheme information page. */
  schemeUrl?: string | null;
  applyMode?: 'online' | 'csc' | 'offline' | 'unknown';
  /** Explicit application-window state; unknown is preferred to inferring from link availability. */
  applicationStatus?: SchemeApplicationStatus;
  applySteps?: string[];
  helpline?: string | null;
  linkCheckedAt?: string | null;
  linkStatus?: 'ok' | 'redirected' | 'stale' | 'dead' | 'unchecked';
  /** Worker contract uses param; parameter is retained for the existing client copy UI. */
  prefillSchema?: Array<{ field: ProfileField; param?: string; parameter: string }>;
  /** Official department page or navigation path when online application is unavailable. */
  departmentPath?: string | null;
  /** Legacy alias; resolve as applyUrl ?? schemeUrl. */
  officialUrl: string | null;
  minAge: number | null;
  maxAge: number | null;
  /** Optional income lower bound when the official criteria specify one. */
  minAnnualIncomeInr?: number | null;
  maxAnnualIncomeInr: number | null;
  /** Optional application deadline supplied by the scheme record. */
  applicationDeadline?: string | null;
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
  /** Optional application or response deadline from the notice. */
  deadline?: string | null;
  sourceUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Eligibility answers evaluated in this browser against the bundled scheme snapshot. */
export interface EligibilityInput {
  stateCode: StateCode;
  targetGroup?: TargetGroup;
  age?: number;
  annualIncomeInr?: number;
  occupation?: Occupation;
  gender?: Gender;
}

/** Local eligibility result shape used by the client wizard. */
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
export type FeedSource = 'live' | 'preview';

export interface StateInfo {
  id: StateId;
  route: `/state/${StateId}`;
  name: string;
  abbreviation: string;
  region: string;
  description: string;
  accent: string;
  kind: 'state' | 'ut';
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
