import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  GraduationCap,
  HandCoins,
  Heart,
  Leaf,
  Users,
} from 'lucide-react';
import { getStateDisplay } from '../lib/api';
import { GROUP_LOCAL_NAME } from '../data/labels';
import type { OpenEligibility, Scheme, TargetGroup } from '../types';

interface SchemeCardProps {
  scheme: Scheme;
  onCheckEligibility: OpenEligibility;
}

export function SchemeCard({ scheme, onCheckEligibility }: SchemeCardProps) {
  const Icon = iconFor(scheme.targetGroup);

  return (
    <article className="scheme-card">
      <div className="scheme-card__top">
        <span className="scheme-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
        <span className="scheme-card__badge">{getStateDisplay(scheme.stateCode)}</span>
      </div>

      <h3>{scheme.name}</h3>

      <p className="scheme-card__benefit">
        <HandCoins size={20} aria-hidden="true" />
        <span>{scheme.benefit}</span>
      </p>

      <p className="scheme-card__who">For {GROUP_LOCAL_NAME[scheme.targetGroup]} · {scheme.targetGroup}</p>

      <div className="scheme-card__actions">
        <button
          className="button button-primary"
          type="button"
          onClick={() => onCheckEligibility({
            stateCode: scheme.stateCode,
            targetGroup: scheme.targetGroup,
          })}
        >
          Am I eligible?
          <ArrowRight size={20} aria-hidden="true" />
        </button>
        {scheme.officialUrl && (
          <a className="scheme-card__external" href={scheme.officialUrl} target="_blank" rel="noreferrer">
            Official website
            <ExternalLink size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

function iconFor(group: TargetGroup) {
  switch (group) {
    case 'farmers': return Leaf;
    case 'students': return GraduationCap;
    case 'women': return Heart;
    case 'families': return Users;
    case 'seniors': return BookOpen;
  }
}
