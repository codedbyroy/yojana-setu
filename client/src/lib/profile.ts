import type { Gender, Occupation, StateCode } from '../types';

export type Profile = {
  stateCode: StateCode;
  age: number;
  annualIncomeInr: number;
  occupation?: Occupation;
  gender?: Gender;
};

const PROFILE_KEY = 'yojanasetu-profile';
const STATE_CODES: StateCode[] = ['national', 'up', 'bihar', 'maharashtra', 'rajasthan', 'mp'];
const OCCUPATIONS: Occupation[] = ['farmer', 'student', 'salaried', 'self-employed', 'homemaker', 'retired', 'other'];
const GENDERS: Gender[] = ['male', 'female', 'other'];

export function readProfile(): Profile | null {
  try {
    const stored = window.localStorage.getItem(PROFILE_KEY);
    if (!stored) return null;
    const value: unknown = JSON.parse(stored);
    if (!isRecord(value) || !STATE_CODES.includes(value.stateCode as StateCode)) return null;
    if (typeof value.age !== 'number' || !Number.isInteger(value.age) || value.age < 0 || value.age > 150) return null;
    if (typeof value.annualIncomeInr !== 'number' || !Number.isFinite(value.annualIncomeInr) || value.annualIncomeInr < 0) return null;

    const profile: Profile = {
      stateCode: value.stateCode as StateCode,
      age: value.age,
      annualIncomeInr: value.annualIncomeInr,
    };
    if (OCCUPATIONS.includes(value.occupation as Occupation)) profile.occupation = value.occupation as Occupation;
    if (GENDERS.includes(value.gender as Gender)) profile.gender = value.gender as Gender;
    return profile;
  } catch {
    return null;
  }
}

export function saveProfile(profile: Profile): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (!STATE_CODES.includes(profile.stateCode)
      || !Number.isInteger(profile.age) || profile.age < 0 || profile.age > 150
      || !Number.isFinite(profile.annualIncomeInr) || profile.annualIncomeInr < 0) return false;

    const saved: Profile = {
      stateCode: profile.stateCode,
      age: profile.age,
      annualIncomeInr: profile.annualIncomeInr,
    };
    if (profile.occupation && OCCUPATIONS.includes(profile.occupation)) saved.occupation = profile.occupation;
    if (profile.gender && GENDERS.includes(profile.gender)) saved.gender = profile.gender;
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(saved));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile(): void {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Local storage may be disabled by the browser.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
