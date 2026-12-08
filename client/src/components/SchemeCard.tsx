import { useState } from 'react';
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
import { readProfile, type Profile } from '../lib/profile';
import { ApplySheet } from './ApplySheet';
import type { OpenEligibility, Scheme, TargetGroup } from '../types';

interface SchemeCardProps {
  scheme: Scheme;
  onCheckEligibility: OpenEligibility;
}

export function SchemeCard({ scheme, onCheckEligibility }: SchemeCardProps) {
  const Icon = iconFor(scheme.targetGroup);
  const groupLabel = TARGET_GROUPS.find((group) => group.id === scheme.targetGroup)?.label ?? scheme.targetGroup;
  const [applySheetOpen, setApplySheetOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);

  function openApplySheet() {
    setProfile(readProfile());
    setApplySheetOpen(true);
  }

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
        <button className="button button-primary" type="button" onClick={openApplySheet}>
          <span className="button__label">Apply…<small>आवेदन करें</small></span>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
      {applySheetOpen && (
        <ApplySheet
          scheme={scheme}
          profile={profile}
          onClose={() => setApplySheetOpen(false)}
        />
      )}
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
