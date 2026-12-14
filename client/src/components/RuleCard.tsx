import { ArrowUpRight, ExternalLink, FileText } from 'lucide-react';
import { STATE_LOCAL_NAME } from '../data/labels';
import { formatDate, formatDeadline, formatEligibilityCopy } from '../lib/format';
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
      <p>{formatEligibilityCopy(rule.summary)}</p>

      <dl className="metadata-definition-list rule-card__metadata">
        <div className="metadata-definition-list__row">
          <dt>Jurisdiction<small>क्षेत्र</small></dt>
          <dd>{getStateDisplay(rule.stateCode)} · {STATE_LOCAL_NAME[rule.stateCode]}</dd>
        </div>
        {rule.effectiveDate && (
          <div className="metadata-definition-list__row">
            <dt>Effective date<small>लागू होने की तारीख</small></dt>
            <dd>{formatDate(rule.effectiveDate)}</dd>
          </div>
        )}
        {rule.deadline && (
          <div className="metadata-definition-list__row">
            <dt>Deadline<small>अंतिम तिथि</small></dt>
            <dd>{formatDeadline(rule.deadline)}</dd>
          </div>
        )}
      </dl>

      {rule.details && (
        <details className="rule-card__more">
          <summary><span>Read the full note</span><small>पूरी जानकारी पढ़ें</small></summary>
          <p>{formatEligibilityCopy(rule.details)}</p>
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
