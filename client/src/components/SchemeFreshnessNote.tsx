import type { Scheme } from '../types';

export function SchemeFreshnessNote({ scheme }: { scheme: Scheme }) {
  const date = formatInformationDate(scheme.linkCheckedAt ?? scheme.updatedAt);

  return (
    <p className="scheme-freshness-note" role="note">
      Information last checked: {date}. Confirm eligibility, dates and documents on the official department website.
      <small>जानकारी जाँचने की तारीख: {date}। पात्रता, तारीख़ों और दस्तावेज़ों की पुष्टि आधिकारिक विभाग की वेबसाइट पर करें।</small>
    </p>
  );
}

function formatInformationDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return 'Not confirmed';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
