import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { isStateId } from '../data/catalog';
import type { Gender, LocalProfile, Occupation, StateCode } from '../types';

export const LOCAL_PROFILE_KEY = 'yojanasetu-profile';

const OCCUPATIONS: Occupation[] = ['farmer', 'student', 'salaried', 'self-employed', 'homemaker', 'retired', 'other'];
const GENDERS: Gender[] = ['male', 'female', 'other'];

interface LocalProfileContextValue {
  profile: LocalProfile | null;
  saveProfile: (profile: LocalProfile) => boolean;
  clearProfile: () => void;
}

const LocalProfileContext = createContext<LocalProfileContextValue | null>(null);

export function LocalProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<LocalProfile | null>(() => readLocalProfile());

  useEffect(() => {
    const syncProfile = (event: StorageEvent) => {
      if (event.key === LOCAL_PROFILE_KEY || event.key === null) setProfile(readLocalProfile());
    };
    window.addEventListener('storage', syncProfile);
    return () => window.removeEventListener('storage', syncProfile);
  }, []);

  const saveProfile = useCallback((value: LocalProfile) => {
    const localOnlyProfile: LocalProfile = {
      stateCode: value.stateCode,
      age: value.age,
      annualIncomeInr: value.annualIncomeInr,
      occupation: value.occupation,
      gender: value.gender,
    };
    setProfile(localOnlyProfile);
    try {
      window.localStorage.setItem(LOCAL_PROFILE_KEY, JSON.stringify(localOnlyProfile));
      return true;
    } catch {
      return false;
    }
  }, []);

  const clearProfile = useCallback(() => {
    setProfile(null);
    try {
      window.localStorage.removeItem(LOCAL_PROFILE_KEY);
    } catch {
      // The in-memory copy is cleared even if this browser blocks local storage.
    }
  }, []);

  return (
    <LocalProfileContext.Provider value={{ profile, saveProfile, clearProfile }}>
      {children}
    </LocalProfileContext.Provider>
  );
}

export function useLocalProfile(): LocalProfileContextValue {
  const value = useContext(LocalProfileContext);
  if (!value) throw new Error('useLocalProfile must be used inside LocalProfileProvider');
  return value;
}

/** Read and validate only the five profile fields the client is allowed to remember. */
export function readLocalProfile(): LocalProfile | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(LOCAL_PROFILE_KEY) ?? 'null');
    if (!isRecord(value)) return null;
    if (value.stateCode !== 'national' && !isStateId(value.stateCode)) return null;
    if (typeof value.age !== 'number' || !Number.isInteger(value.age) || value.age < 0 || value.age > 150) return null;
    if (typeof value.annualIncomeInr !== 'number' || !Number.isFinite(value.annualIncomeInr) || value.annualIncomeInr < 0) return null;

    const occupation = OCCUPATIONS.includes(value.occupation as Occupation) ? value.occupation as Occupation : null;
    const gender = GENDERS.includes(value.gender as Gender) ? value.gender as Gender : null;
    return {
      stateCode: value.stateCode as StateCode,
      age: value.age,
      annualIncomeInr: value.annualIncomeInr,
      occupation,
      gender,
    };
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
