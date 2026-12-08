import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  HandCoins,
  Heart,
  Leaf,
  Users,
} from 'lucide-react';
import { TARGET_GROUPS } from '../data/catalog';
import { GROUP_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { getStateDisplay } from '../lib/api';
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
        <span className="scheme-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
        <span className="scheme-card__badge">
          <span>{getStateDisplay(scheme.stateCode)}</span>
          <small>{STATE_LOCAL_NAME[scheme.stateCode]}</small>
        </span>
      </div>

      <p className="scheme-card__benefit">
        <HandCoins size={20} aria-hidden="true" />
        <span>{scheme.benefit}</span>
      </p>

      <h3>{scheme.name}</h3>

      <p className="scheme-card__who">
        For {groupLabel}
        <small>{GROUP_LOCAL_NAME[scheme.targetGroup]} के लिए</small>
      </p>

      <div className="scheme-card__actions">
        <button
          className="button button-primary"
          type="button"
          onClick={() => onCheckEligibility({
            stateCode: scheme.stateCode,
            targetGroup: scheme.targetGroup,
          })}
        >
          <span className="button__label">Am I eligible?<small>क्या मैं पात्र हूँ?</small></span>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
        {scheme.applyUrl || scheme.schemeUrl ? (
          <a
            className="button button-primary"
            href={scheme.applyUrl ?? scheme.schemeUrl ?? undefined}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply for ${scheme.name} on the official website`}
          >
            {scheme.applyUrl ? 'Apply on official site' : 'Scheme details'}
            <small>{scheme.applyUrl ? 'आवेदन करें' : 'जानकारी देखें'}</small>
          </a>
        ) : (
          <div className="button button-outline" role="note" aria-disabled={!scheme.helpline}>
            <span className="button__label">
              Online application unavailable
              {scheme.helpline ? (
                <a href={`tel:${scheme.helpline}`} aria-label={`Call helpline for ${scheme.name}: ${scheme.helpline}`}>
                  Call helpline · {scheme.helpline}<small>हेल्पलाइन पर कॉल करें</small>
                </a>
              ) : (
                <small>ऑनलाइन आवेदन उपलब्ध नहीं है</small>
              )}
            </span>
          </div>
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
