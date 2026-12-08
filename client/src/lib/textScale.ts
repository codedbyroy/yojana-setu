export type TextScale = 'normal' | 'large' | 'xlarge';

const STORAGE_KEY = 'yojanasetu-text-scale';

const VALID: TextScale[] = ['normal', 'large', 'xlarge'];

export function readTextScale(): TextScale {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored && (VALID as string[]).includes(stored)) return stored as TextScale;
  } catch {
    /* storage can be blocked — fall through to the default */
  }
  return 'normal';
}

export function applyTextScale(scale: TextScale): void {
  // The whole stylesheet is sized in rem, so this one attribute rescales the
  // type, spacing and tap targets together.
  document.documentElement.dataset.textScale = scale;
  try {
    window.localStorage.setItem(STORAGE_KEY, scale);
  } catch {
    /* ignore write failures */
  }
}
