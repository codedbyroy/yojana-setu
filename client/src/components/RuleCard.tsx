import { CalendarDays, ExternalLink, FileText, MapPin } from 'lucide-react';
import { getStateDisplay } from '../lib/api';
import type { GovtRule } from '../types';

interface RuleCardProps {
  rule: GovtRule;
}

export function RuleCard({ rule }: RuleCardProps) {
  return (
    <article className="rule-card">
      <div className="rule-card__top">
        <span className="rule-card__icon" aria-hidden="true"><FileText size={26} strokeWidth={2} /></span>
        <span className="rule-card__badge">{rule.category}</span>
      </div>

      <h3>{rule.title}</h3>
      <p>{rule.summary}</p>

      <p className="rule-card__meta">
        <MapPin size={18} aria-hidden="true" />
        <span className="rule-card__meta-state">{getStateDisplay(rule.stateCode)}</span>
        {rule.effectiveDate && (
          <>
            <span aria-hidden="true">·</span>
            <CalendarDays size={18} aria-hidden="true" />
            <span className="rule-card__meta-date">From {rule.effectiveDate}</span>
          </>
        )}
      </p>

      {rule.details && <details className="rule-card__more">
        <summary>Read the full note</summary>
        <p>{rule.details}</p>
      </details>}

      {rule.sourceUrl && (
        <a className="button button-outline" href={rule.sourceUrl} target="_blank" rel="noreferrer">
          Official notice
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
