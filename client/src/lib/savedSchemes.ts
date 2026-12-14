export const SAVED_SCHEMES_KEY = 'yojanasetu-saved-schemes';
export const SAVED_SCHEMES_CHANGED_EVENT = 'yojana-setu:saved-schemes-changed';

export function readSavedSchemeIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(SAVED_SCHEMES_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export function writeSavedSchemeIds(ids: string[]): void {
  const uniqueIds = Array.from(new Set(ids));
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_SCHEMES_KEY, JSON.stringify(uniqueIds));
  } catch {
    // Saved schemes still update in the current view when storage is unavailable.
  }
  window.dispatchEvent(new CustomEvent<string[]>(SAVED_SCHEMES_CHANGED_EVENT, { detail: uniqueIds }));
}
