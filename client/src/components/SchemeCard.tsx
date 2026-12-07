import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  GraduationCap,
  Heart,
  Leaf,
  Users,
} from 'lucide-react';
import { getStateDisplay } from '../lib/api';
import { TARGET_GROUPS } from '../data/catalog';
import type { OpenEligibility, Scheme, TargetGroup } from '../types';

interface SchemeCardProps {
  scheme: Scheme;
  onCheckEligibility: OpenEligibility;
}

export function SchemeCard({ scheme, onCheckEligibility }: SchemeCardProps) {
  const Icon = iconFor(scheme.targetGroup);
  const groupLabel = TARGET_GROUPS.find((group) => group.id === scheme.targetGroup)?.label ?? scheme.targetGroup;

  return (
    <article className="scheme-card">
      <div className="scheme-card__top">
        <span className="scheme-card__icon" aria-hidden="true"><Icon size={19} strokeWidth={1.8} /></span>
        <span className="scheme-card__badge">{getStateDisplay(scheme.stateCode)}</span>
      </div>
      <div className="scheme-card__content">
        <div className="scheme-card__eyebrow"><span>{groupLabel}</span></div>
        <h3>{scheme.name}</h3>
        <p>{scheme.description}</p>
      </div>
      <div className="scheme-card__meta">
        <BookOpen size={15} strokeWidth={1.8} aria-hidden="true" />
        <span>{scheme.benefit}</span>
      </div>
      <div className="scheme-card__footer">
        <button
          className="text-action"
          type="button"
          onClick={() => onCheckEligibility({
            stateCode: scheme.stateCode,
            targetGroup: scheme.targetGroup,
          })}
        >
          Check my fit <ArrowUpRight size={15} aria-hidden="true" />
        </button>
        {scheme.officialUrl && (
          <a className="scheme-card__external" href={scheme.officialUrl} target="_blank" rel="noreferrer">
            Official site <ExternalLink size={13} aria-hidden="true" />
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
