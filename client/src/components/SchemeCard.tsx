import {
  ArrowRight,
  BookOpen,
  Bookmark,
  ExternalLink,
  GraduationCap,
  HandCoins,
  Heart,
  Leaf,
  Users,
} from 'lucide-react';
import { getStateDisplay } from '../lib/api';
import { applyAction } from '../lib/schemeText';
import { useBookmarks } from '../lib/bookmarks';
import { GROUP_LOCAL_FOR_LETTER, GROUP_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import type { OpenEligibility, Scheme, TargetGroup } from '../types';

interface SchemeCardProps {
  scheme: Scheme;
  onCheckEligibility: OpenEligibility;
  /** Anchor id used by the command palette to scroll to this exact scheme. */
  anchorId?: string;
}

export function SchemeCard({ scheme, onCheckEligibility, anchorId }: SchemeCardProps) {
  const Icon = iconFor(scheme.targetGroup);
  const action = applyAction(scheme);
  const stateHindi = STATE_LOCAL_NAME[scheme.stateCode] ?? '';
  const { has, toggle } = useBookmarks();
  const bookmarked = has(scheme.id);

  return (
    <article className="scheme-card" id={anchorId}>
      <div className="scheme-card__top">
        <span className="scheme-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
        <span className="scheme-card__badge">{getStateDisplay(scheme.stateCode)}</span>
        <button
          className="bookmark-toggle"
          type="button"
          aria-pressed={bookmarked}
          aria-label={bookmarked ? `Remove ${scheme.name} from saved` : `Save ${scheme.name}`}
          onClick={() => toggle(scheme.id)}
        >
          <Bookmark size={18} aria-hidden="true" />
          {bookmarked ? 'Saved' : 'Save'}
        </button>
      </div>

      <h3>{scheme.name}</h3>
      {scheme.nameHi && <p className="scheme-card__hindi" lang="hi">{scheme.nameHi}</p>}

      <p className="scheme-card__benefit">
        <HandCoins size={20} aria-hidden="true" />
        <span>{scheme.benefit}</span>
      </p>

      <p className="scheme-card__who">
        <span className="scheme-card__who-en">For {scheme.targetGroup}</span>
        <small lang="hi">{GROUP_LOCAL_FOR_LETTER[scheme.targetGroup]} के लिए · {stateHindi}</small>
      </p>

      <p className="scheme-card__howto">
        <strong>How to apply:</strong> {scheme.howToApply}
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
          Am I eligible?
          <ArrowRight size={20} aria-hidden="true" />
        </button>
        {action.href && (
          <a className="scheme-card__external" href={action.href} target="_blank" rel="noreferrer">
            {action.label}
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
