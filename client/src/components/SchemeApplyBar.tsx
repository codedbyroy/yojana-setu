import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Share2 } from 'lucide-react';
import { copyText } from '../lib/clipboard';
import type { Scheme } from '../types';
import { announceToast } from './ToastStack';

interface SchemeApplyBarProps {
  scheme: Scheme;
  onClose: () => void;
  children?: ReactNode;
}

export function SchemeApplyBar({ scheme, onClose, children }: SchemeApplyBarProps) {
  const [copying, setCopying] = useState(false);
  const linkBlocked = scheme.linkStatus === 'stale' || scheme.linkStatus === 'dead';
  const applicationUrl = linkBlocked
    ? null
    : safeHttpsUrl(scheme.applyUrl) ?? safeHttpsUrl(scheme.schemeUrl) ?? safeHttpsUrl(scheme.officialUrl);
  const shareUrl = safeHttpsUrl(scheme.schemeUrl) ?? safeHttpsUrl(scheme.applyUrl) ?? safeHttpsUrl(scheme.officialUrl);

  async function shareScheme() {
    if (!shareUrl || copying) return;
    setCopying(true);
    try {
      const copied = await copyText(shareUrl);
      announceToast(
        copied ? 'Scheme link copied.' : 'Could not copy the scheme link.',
        2400,
      );
    } catch {
      announceToast('Could not copy the scheme link.', 2400);
    } finally {
      setCopying(false);
    }
  }

  return (
    <footer className="scheme-apply-bar">
      {children && <div className="scheme-apply-bar__support">{children}</div>}
      <p className="scheme-apply-bar__disclaimer" role="note">
        Confirm eligibility, deadlines, and rules on the official website before applying.
        <small>आवेदन से पहले आधिकारिक वेबसाइट पर पात्रता, अंतिम तिथियाँ और नियम जाँचें।</small>
      </p>
      <div className="scheme-apply-bar__actions">
        <button className="scheme-apply-bar__close" type="button" onClick={onClose}>
          <Check size={18} aria-hidden="true" />
          <span>Done</span>
        </button>
        <button
          className="scheme-apply-bar__share"
          type="button"
          onClick={() => void shareScheme()}
          disabled={!shareUrl || copying}
          aria-label={`Share ${scheme.name} link`}
        >
          <Share2 size={18} aria-hidden="true" />
          <span>Share Scheme</span>
        </button>
        {applicationUrl ? (
          <a className="scheme-apply-bar__apply" href={applicationUrl} target="_blank" rel="noopener noreferrer">
            <span>Apply on Official Portal</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        ) : (
          <button
            className="scheme-apply-bar__apply"
            type="button"
            disabled
            title={linkBlocked ? 'The portal may have moved. Check with the department before applying.' : 'No official portal link is listed.'}
          >
            <span>Apply on Official Portal</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>
        )}
      </div>
    </footer>
  );
}

function safeHttpsUrl(value: string | null | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
