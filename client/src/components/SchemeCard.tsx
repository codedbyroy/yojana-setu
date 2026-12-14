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
import { GROUP_LOCAL_NAME } from '../data/labels';
import { readSavedSchemeIds, SAVED_SCHEMES_CHANGED_EVENT, writeSavedSchemeIds } from '../lib/savedSchemes';
import { formatAgeRange, formatAnnualBenefit, formatDeadline, formatEligibilityCopy, formatIncomeRange } from '../lib/format';
import { readProfile, type Profile } from '../lib/profile';
import { ApplySheet } from './ApplySheet';
import { SchemeStatusBadges } from './SchemeStatusBadges';
import { announceToast } from './ToastStack';
import type { OpenEligibility, Scheme, TargetGroup } from '../types';

interface SchemeCardProps {
  scheme: Scheme;
  onCheckEligibility: OpenEligibility;
}

export function SchemeCard({ scheme, onCheckEligibility }: SchemeCardProps) {
  const Icon = iconFor(scheme.targetGroup);
  const groupLabel = TARGET_GROUPS.find((group) => group.id === scheme.targetGroup)?.label ?? scheme.targetGroup;
  const ageRange = formatAgeRange(scheme.minAge, scheme.maxAge);
  const incomeRange = formatIncomeRange(scheme.minAnnualIncomeInr, scheme.maxAnnualIncomeInr);
  const eligibilityItems = scheme.eligibility.map(formatEligibilityCopy);
  const hasEligibilityMetadata = Boolean(ageRange || incomeRange || eligibilityItems.length || scheme.applicationDeadline);
  const applicationUrl = scheme.applyUrl ?? scheme.schemeUrl;
  const [applySheetOpen, setApplySheetOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saved, setSaved] = useState(() => readSavedSchemeIds().includes(scheme.id));

  useEffect(() => {
    const syncSavedState = (event?: Event) => {
      const detail = event instanceof CustomEvent ? event.detail : undefined;
      const ids = Array.isArray(detail)
        ? detail.filter((id): id is string => typeof id === 'string')
        : readSavedSchemeIds();
      setSaved(ids.includes(scheme.id));
    };
    syncSavedState();
    window.addEventListener(SAVED_SCHEMES_CHANGED_EVENT, syncSavedState);
    window.addEventListener('storage', syncSavedState);
    return () => {
      window.removeEventListener(SAVED_SCHEMES_CHANGED_EVENT, syncSavedState);
      window.removeEventListener('storage', syncSavedState);
    };
  }, [scheme.id]);

  function toggleSaved() {
    const ids = new Set(readSavedSchemeIds());
    const nextSaved = !saved;
    if (nextSaved) ids.add(scheme.id);
    else ids.delete(scheme.id);
    writeSavedSchemeIds(Array.from(ids));
    setSaved(nextSaved);
    announceToast(nextSaved ? `${scheme.name} bookmarked.` : `${scheme.name} removed from bookmarks.`);
  }

  function openApplySheet() {
    setProfile(readProfile());
    setApplySheetOpen(true);
  }

  return (
    <article className="scheme-card">
      <div className="scheme-card__top">
        <span className="scheme-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
        <SchemeStatusBadges scheme={scheme} />
        <button
          className={`scheme-card__bookmark${saved ? ' is-saved' : ''}`}
          type="button"
          aria-label={saved ? `Remove ${scheme.name} from bookmarks` : `Bookmark ${scheme.name}`}
          aria-pressed={saved}
          onClick={toggleSaved}
        >
          {saved ? <Check size={18} aria-hidden="true" /> : <Bookmark size={18} aria-hidden="true" />}
          <span>{saved ? 'Bookmarked' : 'Bookmark'}</span>
        </button>
      </div>

      {hasDirectBenefitTransfer(scheme) && (
        <p className="scheme-card__direct-benefit" role="note">
          <Check size={15} aria-hidden="true" />
          <span>Direct Benefit Transfer</span>
        </p>
      )}

      <p className="scheme-card__benefit">
        <HandCoins size={20} aria-hidden="true" />
        <span>{formatAnnualBenefit(scheme.benefit)}</span>
      </p>

      <h3>{scheme.name}</h3>

      <p className="scheme-card__who">
        For {groupLabel}
        <small>{GROUP_LOCAL_NAME[scheme.targetGroup]} के लिए</small>
      </p>

      {hasEligibilityMetadata && (
        <dl className="metadata-definition-list scheme-card__metadata">
          {ageRange && (
            <div className="metadata-definition-list__row">
              <dt>Age<small>उम्र</small></dt>
              <dd>{ageRange}</dd>
            </div>
          )}
          {incomeRange && (
            <div className="metadata-definition-list__row">
              <dt>Annual family income<small>सालाना पारिवारिक आय</small></dt>
              <dd>{incomeRange}</dd>
            </div>
          )}
          {eligibilityItems.length > 0 && (
            <div className="metadata-definition-list__row">
              <dt>Eligibility<small>पात्रता</small></dt>
              <dd>
                <ul className="scheme-card__eligibility-list">
                  {eligibilityItems.map((item, index) => <li key={`${scheme.id}-eligibility-${index}`}>{item}</li>)}
                </ul>
              </dd>
            </div>
          )}
          {scheme.applicationDeadline && (
            <div className="metadata-definition-list__row">
              <dt>Deadline<small>आवेदन की अंतिम तिथि</small></dt>
              <dd>{formatDeadline(scheme.applicationDeadline)}</dd>
            </div>
          )}
        </dl>
      )}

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

function hasDirectBenefitTransfer(scheme: Scheme): boolean {
  const details = `${scheme.description} ${scheme.benefit}`;
  return /direct benefit(?: transfer)?/i.test(details)
    || /\bDBT\b/i.test(details)
    || /MahaDBT/i.test(scheme.name);
}
