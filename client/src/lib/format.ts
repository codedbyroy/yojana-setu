const NUMBER_TOKEN = '[\\d,]+(?:\\.\\d+)?';
const UNIT_TOKEN = '(?:lakhs?|lacs?|l|thousands?|k)';

/** Render common INR thresholds in a compact, readable Indian-number format. */
export function formatCompactRupees(value: number): string {
  if (!Number.isFinite(value)) return `₹${value}`;
  const sign = value < 0 ? '−' : '';
  const amount = Math.abs(value);
  if (amount >= 100_000) {
    return `₹${sign}${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount / 100_000)}L`;
  }
  if (amount >= 1_000) {
    return `₹${sign}${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(amount / 1_000)}K`;
  }
  return `₹${sign}${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount)}`;
}

export function formatAgeRange(minAge?: number | null, maxAge?: number | null): string | null {
  if (minAge != null && maxAge != null) return `${minAge} → ${maxAge} yrs`;
  if (minAge != null) return `${minAge}+ yrs`;
  if (maxAge != null) return `Up to ${maxAge} yrs`;
  return null;
}

export function formatIncomeRange(minIncome?: number | null, maxIncome?: number | null): string | null {
  const minimum = minIncome != null && minIncome > 0 ? formatCompactRupees(minIncome) : null;
  const maximum = maxIncome != null ? formatCompactRupees(maxIncome) : null;
  if (minimum && maximum) return `${minimum} → ${maximum}`;
  if (minimum) return `From ${minimum}`;
  if (maximum) return `Up to ${maximum}`;
  return null;
}

/** Shorten verbose age and rupee ranges while keeping their original meaning. */
export function formatEligibilityCopy(value: string): string {
  const compactRangePattern = new RegExp(
    `₹\\s*(${NUMBER_TOKEN})\\s*(${UNIT_TOKEN})?\\s*(?:to|[-–—])\\s*₹?\\s*(${NUMBER_TOKEN})\\s*(${UNIT_TOKEN})?`,
    'gi',
  );
  const compactAmountPattern = new RegExp(`₹\\s*(${NUMBER_TOKEN})\\s*(${UNIT_TOKEN})\\b`, 'gi');
  const compactLargeAmountPattern = new RegExp(`₹\\s*(${NUMBER_TOKEN})(?!\\s*${UNIT_TOKEN}\\b)`, 'gi');

  return value
    .replace(compactRangePattern, (_match, rawMinimum: string, minimumUnit: string | undefined, rawMaximum: string, maximumUnit: string | undefined) => {
      const sharedMinimumUnit = minimumUnit ?? maximumUnit ?? '';
      const sharedMaximumUnit = maximumUnit ?? minimumUnit ?? '';
      return `${formatCompactRupees(parseRupeeAmount(rawMinimum, sharedMinimumUnit))} → ${formatCompactRupees(parseRupeeAmount(rawMaximum, sharedMaximumUnit))}`;
    })
    .replace(compactAmountPattern, (_match, rawAmount: string, unit: string) => (
      formatCompactRupees(parseRupeeAmount(rawAmount, unit))
    ))
    .replace(compactLargeAmountPattern, (match, rawAmount: string) => {
      const amount = parseRupeeAmount(rawAmount, '');
      return amount >= 100_000 ? formatCompactRupees(amount) : match;
    })
    .replace(/\b(\d+)\s*(?:to|[-–—])\s*(\d+)\s*(?:years?|yrs?)\b/gi, '$1 → $2 yrs')
    .replace(/\s+per\s+(?:calendar\s+)?year\b/gi, ' / year')
    .replace(/\s+per\s+annum\b/gi, ' / year')
    .replace(/\s+a\s+year\b/gi, ' / year')
    .replace(/\s+annually\b/gi, ' / year')
    .replace(/\s*\/\s*year\b/gi, ' / year');
}

/** Use concise annual-amount wording on scheme cards and match results. */
export function formatAnnualBenefit(value: string): string {
  return formatEligibilityCopy(value);
}

export function formatDate(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  const isoDate = trimmed.match(/^(\d{4}-\d{2}-\d{2})(?:$|T)/)?.[1];
  const parsed = new Date(isoDate ? `${isoDate}T00:00:00Z` : trimmed);
  if (Number.isNaN(parsed.getTime())) return trimmed;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export function formatDeadline(value: string): string {
  return `Apply by ${formatDate(value)}`;
}

function parseRupeeAmount(value: string, unit: string): number {
  const amount = Number(value.replace(/,/g, ''));
  const normalizedUnit = unit.toLowerCase();
  if (normalizedUnit.startsWith('l')) return amount * 100_000;
  if (normalizedUnit.startsWith('thousand') || normalizedUnit === 'k') return amount * 1_000;
  return amount;
}
