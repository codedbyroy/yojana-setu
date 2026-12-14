import type { Scheme } from '../types';

export function SchemeFreshnessNote({ scheme }: { scheme: Scheme }) {
  const linkCheckedAt = scheme.linkCheckedAt?.trim();
  const date = formatInformationDate(linkCheckedAt || scheme.updatedAt);
  if (!date) return null;

  const label = linkCheckedAt ? 'Link last checked' : 'Information last updated';
  const localLabel = linkCheckedAt ? 'लिंक की आख़िरी जाँच' : 'जानकारी आख़िरी बार अपडेट';

  return (
    <p className="scheme-freshness-note" role="note">
      {label}: {date}.
      <small>{localLabel}: {date}।</small>
    </p>
  );
}

function formatInformationDate(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
