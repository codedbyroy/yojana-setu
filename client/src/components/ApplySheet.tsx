import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { GENDER_LOCAL_NAME, OCCUPATION_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { stateLabel } from '../data/catalog';
import { copyText } from '../lib/clipboard';
import { SchemeFreshnessNote } from './SchemeFreshnessNote';
import { SchemeStatusBadges } from './SchemeStatusBadges';
import type { Profile } from '../lib/profile';
import type { Scheme } from '../types';

interface ApplySheetProps {
  scheme: Scheme;
  profile: Profile | null;
  onClose: () => void;
}

interface CopyRow {
  label: string;
  value: string;
  copyValue: string;
}

export function ApplySheet({ scheme, profile, onClose }: ApplySheetProps) {
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [checkedDocuments, setCheckedDocuments] = useState<Set<string>>(() => new Set());
  const [copyStatus, setCopyStatus] = useState('');
  const documents = scheme.documents.filter((document) => document.trim());
  const steps = (scheme.applySteps ?? []).filter((step) => step.trim()).slice(0, 6);
  const profileRows = useMemo(() => getCopyRows(profile), [profile]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ));
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    dialog.addEventListener('keydown', onKeyDown);
    return () => {
      dialog.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus();
    };
  }, [onClose]);

  function toggleDocument(name: string, checked: boolean) {
    setCheckedDocuments((current) => {
      const next = new Set(current);
      if (checked) next.add(name);
      else next.delete(name);
      return next;
    });
  }

  async function copyValue(value: string) {
    setCopyStatus('');
    const copied = await copyText(value);
    setCopyStatus(copied ? 'Copied' : 'Could not copy');
  }

  return (
    <div className="apply-sheet__backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        ref={dialogRef}
        className="apply-sheet__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="apply-sheet-title"
        tabIndex={-1}
      >
        <header className="apply-sheet__header">
          <div className="apply-sheet__heading">
            <h2 id="apply-sheet-title">Before you apply</h2>
            <p>आवेदन करने से पहले</p>
            <span>{scheme.name}</span>
          </div>
          <button ref={closeButtonRef} className="apply-sheet__close" type="button" onClick={onClose} aria-label="Close · बंद करें">
            <X size={24} aria-hidden="true" />
          </button>
        </header>

        <SchemeStatusBadges scheme={scheme} />
        <SchemeFreshnessNote scheme={scheme} />
        <main className="apply-sheet__content">
          <section className="apply-sheet__section" aria-labelledby="apply-documents-title">
            <h3 id="apply-documents-title">What to carry · क्या साथ रखें</h3>
            {documents.length > 0 ? (
              <ul className="apply-sheet__documents">
                {documents.map((document) => (
                  <li key={`${scheme.id}-${document}`}>
                    <label className="apply-sheet__document">
                      <input
                        type="checkbox"
                        checked={checkedDocuments.has(document)}
                        onChange={(event) => toggleDocument(document, event.target.checked)}
                      />
                      <span>{document}</span>
                    </label>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="apply-sheet__empty">No document checklist is listed yet.</p>
            )}
          </section>

          <section className="apply-sheet__section" aria-labelledby="apply-steps-title">
            <h3 id="apply-steps-title">Steps · चरण</h3>
            {steps.length > 0 ? (
              <ol className="apply-sheet__steps">
                {steps.map((step, index) => <li key={`${scheme.id}-step-${index}`}>{step}</li>)}
              </ol>
            ) : (
              <p className="apply-sheet__empty">Follow the instructions on the official portal.</p>
            )}
          </section>

          <section className="apply-sheet__section" aria-labelledby="apply-helpline-title">
            <h3 id="apply-helpline-title">Helpline · सहायता</h3>
            {scheme.helpline ? (
              <a className="apply-sheet__helpline" href={`tel:${scheme.helpline}`}>
                Call the helpline · {scheme.helpline}
              </a>
            ) : (
              <p className="apply-sheet__empty">No helpline is listed. Check with the department or a local office.</p>
            )}
          </section>

          <section className="apply-sheet__section" aria-labelledby="apply-profile-title">
            <h3 id="apply-profile-title">Your details · आपकी जानकारी</h3>
            {profileRows.length > 0 ? (
              <ul className="apply-sheet__profile-list">
                {profileRows.map((row) => (
                  <li className="apply-sheet__copy-row" key={row.label}>
                    <span className="apply-sheet__copy-value">
                      <strong>{row.label}</strong>
                      <span>{row.value}</span>
                    </span>
                    <button className="apply-sheet__copy-button" type="button" onClick={() => void copyValue(row.copyValue)}>
                      Copy · कॉपी करें
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="apply-sheet__empty">No details are saved on this device.</p>
            )}
            <p className="apply-sheet__copy-status" aria-live="polite" role="status">{copyStatus}</p>
          </section>

          {scheme.applyUrl && (
            <>
              <p className="apply-sheet__note">This opens the official portal. Nothing is sent from this page.</p>
              <a className="apply-sheet__apply-link" href={scheme.applyUrl} target="_blank" rel="noopener noreferrer">
                Apply on official site · सरकारी वेबसाइट पर आवेदन करें
              </a>
            </>
          )}
        </main>
      </section>
    </div>
  );
}

function getCopyRows(profile: Profile | null): CopyRow[] {
  if (!profile) return [];
  const stateName = stateLabel(profile.stateCode);
  const rows: CopyRow[] = [
    {
      label: 'State · राज्य',
      value: `${stateName} · ${STATE_LOCAL_NAME[profile.stateCode] ?? ''}`.trim(),
      copyValue: stateName,
    },
    {
      label: 'Age · उम्र',
      value: `${profile.age} years · ${profile.age} वर्ष`,
      copyValue: String(profile.age),
    },
    {
      label: 'Annual income · सालाना आय',
      value: `₹${new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(profile.annualIncomeInr)}`,
      copyValue: String(profile.annualIncomeInr),
    },
  ];
  if (profile.occupation) {
    rows.push({
      label: 'Occupation · काम',
      value: `${profile.occupation} · ${OCCUPATION_LOCAL_NAME[profile.occupation]}`,
      copyValue: profile.occupation,
    });
  }
  if (profile.gender) {
    rows.push({
      label: 'Gender · लिंग',
      value: `${profile.gender} · ${GENDER_LOCAL_NAME[profile.gender]}`,
      copyValue: profile.gender,
    });
  }
  return rows;
}
