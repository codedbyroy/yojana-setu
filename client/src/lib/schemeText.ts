/**
 * Pure helpers for searching and describing schemes.
 *
 * Kept free of `import.meta`/DOM access so the data tests can import this file
 * directly (node --experimental-strip-types) and prove that Hindi search,
 * application labels and the Hindi summary line behave.
 */

export interface ApplyAction {
  /** 'online' — the scheme has its own application portal page.
   *  'office' — the instructions say to go to an office; the link is the official portal.
   *  'portal' — the department only has a general portal. */
  kind: 'online' | 'office' | 'portal';
  label: string;
  hindi: string;
  href: string | null;
}

const OFFICE_HINTS = /(office|anganwadi|panchayat|tehsil|block|district|collector|secretariat|camp|kendra|gram|ward|bank branch|melava|duare sarkar|common service cent)/i;

/** True when the URL points at a scheme page rather than the site root. */
export function isDeepLink(url: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.pathname.replace(/\/+$/, '').length > 0 || parsed.search.length > 0;
  } catch {
    return false;
  }
}

export function applyAction(
  scheme: { officialUrl: string | null; howToApply: string; applyMode?: string | null },
): ApplyAction {
  const href = scheme.officialUrl ?? null;
  if (scheme.applyMode === 'offline' || OFFICE_HINTS.test(scheme.howToApply)) {
    return {
      kind: 'office',
      label: href ? 'Office details on the official site' : 'Apply at your local office',
      hindi: href ? 'कार्यालय की जानकारी' : 'नज़दीकी कार्यालय में आवेदन',
      href,
    };
  }
  if (isDeepLink(href)) {
    return {
      kind: 'online',
      label: 'Apply on the official portal',
      hindi: 'सरकारी पोर्टल पर आवेदन',
      href,
    };
  }
  return {
    kind: 'portal',
    label: href ? 'Open the department portal' : 'See the official website',
    hindi: href ? 'विभाग का पोर्टल खोलें' : 'सरकारी वेबसाइट देखें',
    href,
  };
}

/** Unicode-aware: keeps letters, combining marks (Devanagari matras) and digits. */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}

/**
 * Hindi (and common Hinglish) words mapped to the English words used in the data.
 * A query in either language finds the same schemes.
 */
const SYNONYMS: Record<string, string[]> = {
  किसान: ['farmer', 'farmers', 'kisan', 'agriculture', 'crop'],
  किसानों: ['farmer', 'farmers', 'kisan'],
  खेती: ['farmer', 'agriculture', 'crop'],
  महिला: ['women', 'woman', 'female'],
  महिलाएं: ['women', 'woman', 'female'],
  महिलाएँ: ['women', 'woman', 'female'],
  बहन: ['women', 'behna', 'bahin'],
  बेटी: ['girl', 'daughter', 'women'],
  छात्र: ['student', 'students'],
  छात्रा: ['student', 'students', 'girl'],
  विद्यार्थी: ['student', 'students'],
  स्कॉलरशिप: ['scholarship', 'scholarships'],
  छात्रवृत्ति: ['scholarship', 'scholarships'],
  पेंशन: ['pension'],
  वृद्ध: ['senior', 'old age'],
  वरिष्ठ: ['senior', 'seniors'],
  बुजुर्ग: ['senior', 'old age'],
  स्वास्थ्य: ['health', 'hospital', 'treatment'],
  अस्पताल: ['hospital', 'treatment'],
  इलाज: ['treatment', 'health'],
  बीमा: ['insurance', 'assurance', 'cover'],
  आवास: ['housing', 'house', 'awas'],
  घर: ['house', 'housing'],
  रोजगार: ['employment', 'job', 'livelihood'],
  नौकरी: ['job', 'employment'],
  लोन: ['loan', 'credit'],
  ऋण: ['loan', 'credit'],
  पढ़ाई: ['education', 'study', 'scholarship'],
  शिक्षा: ['education', 'school', 'college'],
  अनाज: ['food', 'ration'],
  राशन: ['ration'],
  गैस: ['lpg', 'gas', 'ujjwala'],
  बिजली: ['electricity', 'power'],
  पानी: ['water'],
  आय: ['income'],
  जनसंख्या: ['family'],
  परिवार: ['family', 'families'],
  सब्सिडी: ['subsidy', 'assistance'],
  सहायता: ['assistance', 'support', 'help'],
};

/** Everything the search box should look for, including cross-language synonyms. */
export function expandQuery(query: string): string[] {
  const needle = normalizeText(query);
  if (!needle) return [];
  const terms = new Set<string>([needle]);
  const tokens = needle.split(' ').filter(Boolean);
  for (const token of tokens) {
    if (token.length < 2) continue;
    for (const [hindi, english] of Object.entries(SYNONYMS)) {
      if (normalizeText(hindi) === token) english.forEach((word) => terms.add(normalizeText(word)));
    }
    for (const [hindi, english] of Object.entries(SYNONYMS)) {
      if (english.some((word) => normalizeText(word) === token)) {
        terms.add(normalizeText(hindi));
      }
    }
  }
  return [...terms];
}

/** True when any expanded term appears in the (already normalised) haystack. */
export function matchesQuery(normalizedHaystack: string, query: string): boolean {
  const terms = expandQuery(query);
  if (terms.length === 0) return true;
  return terms.some((term) => normalizedHaystack.includes(term));
}

export type PreferredLanguage = 'en' | 'hi';

export interface PreferredCopy {
  text: string;
  lang: PreferredLanguage;
  fallback: boolean;
}

/** Choose copy for the user's language and expose when Hindi falls back to English. */
export function preferredCopy(
  preferredLanguage: PreferredLanguage,
  english: string,
  hindi?: string | null,
): PreferredCopy {
  if (preferredLanguage === 'hi' && hindi?.trim()) {
    return { text: hindi, lang: 'hi', fallback: false };
  }
  return { text: english, lang: 'en', fallback: preferredLanguage === 'hi' };
}

export function browserPreferredLanguage(language: string | undefined): PreferredLanguage {
  return language?.toLowerCase().startsWith('hi') ? 'hi' : 'en';
}

/** Compact Hindi metadata for a card; benefit stays in the dedicated benefit line. */
export function hindiSummary(groupName: string, stateName: string): string {
  return [groupName, stateName].filter(Boolean).join(' · ');
}
