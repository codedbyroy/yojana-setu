import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Check,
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
import { announceToast } from './ToastStack';
import type { OpenEligibility, Scheme, TargetGroup } from '../types';

const SAVED_SCHEMES_KEY = 'yojanasetu-saved-schemes';

interface SchemeCardProps {
  scheme: Scheme;
  onCheckEligibility: OpenEligibility;
}

export function SchemeCard({ scheme, onCheckEligibility }: SchemeCardProps) {
  const Icon = iconFor(scheme.targetGroup);
  const groupLabel = TARGET_GROUPS.find((group) => group.id === scheme.targetGroup)?.label ?? scheme.targetGroup;
  const applicationUrl = scheme.applyUrl ?? scheme.schemeUrl;
  const [applySheetOpen, setApplySheetOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saved, setSaved] = useState(() => readSavedSchemeIds().includes(scheme.id));

  useEffect(() => {
    setSaved(readSavedSchemeIds().includes(scheme.id));
  }, [scheme.id]);

  function toggleSaved() {
    const ids = new Set(readSavedSchemeIds());
    const nextSaved = !saved;
    if (nextSaved) ids.add(scheme.id);
    else ids.delete(scheme.id);
    try {
      window.localStorage.setItem(SAVED_SCHEMES_KEY, JSON.stringify(Array.from(ids)));
    } catch {
      // The toggle remains usable in this view even if storage is unavailable.
    }
    setSaved(nextSaved);
    announceToast(nextSaved ? `${scheme.name} saved.` : `${scheme.name} removed from saved schemes.`);
  }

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
        <button
          className={`scheme-card__save${saved ? ' is-saved' : ''}`}
          type="button"
          aria-label={saved ? 'Remove saved scheme' : 'Save scheme'}
          aria-pressed={saved}
          onClick={toggleSaved}
        >
          {saved ? <Check size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
          <span>{saved ? 'Saved' : 'Save scheme'}</span>
        </button>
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
        {applicationUrl ? (
          <a
            className="button button-primary"
            href={applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Apply for ${scheme.name} on the official website`}
          >
            <span className="button__label">Apply on official portal<small>सरकारी वेबसाइट पर आवेदन करें</small></span>
            <ArrowRight size={20} aria-hidden="true" />
          </a>
        ) : scheme.helpline ? (
          <a className="button button-outline" href={`tel:${scheme.helpline}`} aria-label={`Call helpline for ${scheme.name}: ${scheme.helpline}`}>
            <span className="button__label">Call helpline · {scheme.helpline}<small>हेल्पलाइन पर कॉल करें</small></span>
          </a>
        ) : (
          <div className="button button-outline" role="note" aria-disabled="true">
            <span className="button__label">Online application unavailable<small>ऑनलाइन आवेदन उपलब्ध नहीं है</small></span>
          </div>
        )}
        <button className="button button-outline" type="button" onClick={openApplySheet}>
          <span className="button__label">Apply…<small>Review checklist first · पहले जानकारी देखें</small></span>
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

function readSavedSchemeIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(SAVED_SCHEMES_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}
