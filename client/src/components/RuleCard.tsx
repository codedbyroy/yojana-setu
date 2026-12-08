import { ArrowUpRight, CalendarDays, ExternalLink, FileText, MapPin } from 'lucide-react';
import { STATE_LOCAL_NAME } from '../data/labels';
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
        <span className="rule-card__badge">
          <span>{rule.category}</span>
          <small>सरकारी जानकारी</small>
        </span>
      </div>

      <h3>{rule.title}</h3>
      <p>{rule.summary}</p>

      <p className="rule-card__meta">
        <MapPin size={18} aria-hidden="true" />
        <span className="rule-card__meta-label">{getStateDisplay(rule.stateCode)}<small>{STATE_LOCAL_NAME[rule.stateCode]}</small></span>
        {rule.effectiveDate && (
          <>
            <span aria-hidden="true">·</span>
            <CalendarDays size={18} aria-hidden="true" />
            <span className="rule-card__meta-label">From {rule.effectiveDate}<small>लागू होने की तारीख</small></span>
          </>
        )}
      </p>

      {rule.details && (
        <details className="rule-card__more">
          <summary><span>Read the full note</span><small>पूरी जानकारी पढ़ें</small></summary>
          <p>{rule.details}</p>
        </details>
      )}

      {rule.sourceUrl && (
        <a className="button button-outline" href={rule.sourceUrl} target="_blank" rel="noreferrer">
          <span className="button__label">Official notice<small>सरकारी सूचना</small></span>
          <ArrowUpRight size={20} aria-hidden="true" />
          <ExternalLink size={16} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}
