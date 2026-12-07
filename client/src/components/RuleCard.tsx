import { ArrowUpRight, CalendarDays, ExternalLink, FileText, MapPin } from 'lucide-react';
import { getStateDisplay } from '../lib/api';
import type { GovtRule } from '../types';

interface RuleCardProps {
  rule: GovtRule;
}

export function RuleCard({ rule }: RuleCardProps) {
  return (
    <article className="rule-card">
      <div className="rule-card__top">
        <span className="rule-card__icon" aria-hidden="true"><FileText size={19} strokeWidth={1.8} /></span>
        <span className="rule-card__badge">{rule.category}</span>
      </div>
      <div className="rule-card__content">
        <div className="rule-card__eyebrow">
          <span><MapPin size={12} aria-hidden="true" />{getStateDisplay(rule.stateCode)}</span>
          {rule.effectiveDate && <><span className="eyebrow-separator">·</span><span><CalendarDays size={12} aria-hidden="true" />Effective {rule.effectiveDate}</span></>}
        </div>
        <h3>{rule.title}</h3>
        <p>{rule.summary}</p>
        <p className="rule-card__details">{rule.details}</p>
      </div>
      <div className="rule-card__footer">
        <span className="rule-card__source">{rule.sourceUrl ? 'Official department source' : 'Issuing department guidance'}</span>
        {rule.sourceUrl && (
          <a className="text-action" href={rule.sourceUrl} target="_blank" rel="noreferrer">
            Read update <ArrowUpRight size={15} aria-hidden="true" /><ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
