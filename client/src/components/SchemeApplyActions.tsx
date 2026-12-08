import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, ExternalLink, Phone, X } from 'lucide-react';
import { GENDER_LOCAL_NAME, OCCUPATION_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { stateLabel } from '../data/catalog';
import { useLocalProfile } from '../context/LocalProfileContext';
import { copyText } from '../lib/clipboard';
import type { LocalProfile, ProfileField, Scheme } from '../types';

interface SchemeApplyActionsProps {
  scheme: Scheme;
}

interface ProfileCopyItem {
  field: ProfileField;
  label: string;
  value: string;
  copyValue: string;
}

export function SchemeApplyActions({ scheme }: SchemeApplyActionsProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const directApplyUrl = safeHttpsUrl(scheme.applyUrl);
  const applicationUrl = directApplyUrl ?? safeHttpsUrl(scheme.schemeUrl);
  const schemeDetailsUrl = safeHttpsUrl(scheme.schemeUrl);
  const linkBlocked = scheme.linkStatus === 'stale' || scheme.linkStatus === 'dead';
  const departmentUrl = safeHttpsUrl(scheme.departmentPath);

  return (
    <div className="scheme-apply-actions">
      {linkBlocked ? (
        <div className="scheme-apply-actions__notice" role="note">
          <strong>The portal may have moved. Do not apply through this link.</strong>
          <small>पोर्टल बदल गया हो सकता है। इस लिंक से आवेदन न करें।</small>
          <SupportPath scheme={scheme} departmentUrl={departmentUrl} />
        </div>
      ) : applicationUrl ? (
        <a
          className="button button-primary scheme-apply-actions__apply"
          href={applicationUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={directApplyUrl
            ? `Apply for ${scheme.name} on the official website`
            : `Open the official scheme page for ${scheme.name}`}
          aria-haspopup="dialog"
          onClick={() => setSheetOpen(true)}
        >
          <span className="button__label">
            {directApplyUrl ? 'Apply on official site' : 'Official scheme page'}
            <small>{directApplyUrl ? 'सरकारी वेबसाइट पर आवेदन करें' : 'योजना का सरकारी पेज खोलें'}</small>
          </span>
          <ArrowUpRight size={21} aria-hidden="true" />
        </a>
      ) : (
        <div className="scheme-apply-actions__notice" role="note">
          <strong>Online application not available yet</strong>
          <small>ऑनलाइन आवेदन अभी उपलब्ध नहीं है</small>
          <SupportPath scheme={scheme} departmentUrl={departmentUrl} />
        </div>
      )}

      {!linkBlocked && schemeDetailsUrl && (
        <a
          className="scheme-apply-actions__details"
          href={schemeDetailsUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Scheme details for ${scheme.name}`}
        >
          <span>Scheme details<small>योजना की जानकारी</small></span>
          <ExternalLink size={17} aria-hidden="true" />
        </a>
      )}

      {scheme.linkCheckedAt && (
        <p className="scheme-apply-actions__checked">
          Link checked {formatCheckedDate(scheme.linkCheckedAt)}
          <small>लिंक जाँचने की तारीख · {formatCheckedDate(scheme.linkCheckedAt)}</small>
        </p>
      )}

      {sheetOpen && <BeforeYouApplySheet scheme={scheme} onClose={closeSheet} />}
    </div>
  );
}

function BeforeYouApplySheet({ scheme, onClose }: { scheme: Scheme; onClose: () => void }) {
  const { profile } = useLocalProfile();
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [checkedDocuments, setCheckedDocuments] = useState<Set<string>>(() => readChecklist(scheme.id));
  const [mobileSection, setMobileSection] = useState<'prepare' | 'details'>('prepare');
  const documents = scheme.documents.filter((document) => document.trim());
  const steps = (scheme.applySteps?.length ? scheme.applySteps : [scheme.howToApply]).filter((step) => step.trim()).slice(0, 6);
  const profileItems = useMemo(() => profileCopyItems(profile), [profile]);
  const prefilledLink = useMemo(() => buildPrefilledLink(scheme, profile), [scheme, profile]);
  const departmentUrl = safeHttpsUrl(scheme.departmentPath);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      event.stopPropagation();
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.getAttribute('aria-hidden') !== 'true');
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
      document.body.style.overflow = previousOverflow;
      dialog.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [onClose]);

  function toggleDocument(documentName: string, checked: boolean) {
    const next = new Set(checkedDocuments);
    if (checked) next.add(documentName);
    else next.delete(documentName);
    setCheckedDocuments(next);
    try {
      window.localStorage.setItem(checklistKey(scheme.id), JSON.stringify(Array.from(next)));
    } catch {
      // Checklist remains usable for this open sheet if storage is unavailable.
    }
  }

  return (
    <div className="apply-sheet-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        ref={dialogRef}
        className="apply-sheet"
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
          <button
            ref={closeButtonRef}
            className="apply-sheet__close"
            type="button"
            onClick={onClose}
            aria-label="Close · बंद करें"
          >
            <X size={24} aria-hidden="true" />
          </button>
        </header>

        {scheme.linkCheckedAt && (
          <p className="apply-sheet__link-date">
            Link checked {formatCheckedDate(scheme.linkCheckedAt)}
            <small>लिंक जाँचने की तारीख · {formatCheckedDate(scheme.linkCheckedAt)}</small>
          </p>
        )}

        <div className="apply-sheet__tabs" role="group" aria-label="Before you apply sections">
          <button
            className={mobileSection === 'prepare' ? 'is-active' : ''}
            type="button"
            aria-pressed={mobileSection === 'prepare'}
            onClick={() => setMobileSection('prepare')}
          >
            Checklist<small>जाँच सूची</small>
          </button>
          <button
            className={mobileSection === 'details' ? 'is-active' : ''}
            type="button"
            aria-pressed={mobileSection === 'details'}
            onClick={() => setMobileSection('details')}
          >
            Copy details<small>जानकारी कॉपी करें</small>
          </button>
        </div>

        <div className="apply-sheet__content">
          <div className={`apply-sheet__column apply-sheet__column--prepare${mobileSection === 'prepare' ? ' is-active' : ''}`}>
            <section className="apply-sheet__section" aria-labelledby="apply-steps-title">
              <h3 id="apply-steps-title">Steps · चरण</h3>
              {steps.length > 0 ? (
                <ol className="apply-steps">
                  {steps.map((step, index) => <li key={`${scheme.id}-step-${index}`} title={step}>{step}</li>)}
                </ol>
              ) : (
                <p className="apply-sheet__empty">Follow the instructions on the official page.<small>सरकारी पेज पर दिए निर्देश देखें।</small></p>
              )}
            </section>

            <section className="apply-sheet__section" aria-labelledby="apply-documents-title">
              <h3 id="apply-documents-title">Documents · दस्तावेज़</h3>
              {documents.length > 0 ? (
                <ul className="apply-documents">
                  {documents.map((document) => (
                    <li key={`${scheme.id}-${document}`}>
                      <label className="apply-document">
                        <input
                          type="checkbox"
                          checked={checkedDocuments.has(document)}
                          onChange={(event) => toggleDocument(document, event.target.checked)}
                        />
                        <span title={document}>{document}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="apply-sheet__empty">No document checklist is listed yet.<small>दस्तावेज़ों की सूची अभी नहीं दी गई है।</small></p>
              )}
            </section>
          </div>

          <div className={`apply-sheet__column apply-sheet__column--details${mobileSection === 'details' ? ' is-active' : ''}`}>
            <section className="apply-sheet__section" aria-labelledby="apply-profile-title">
              <div className="apply-sheet__section-heading">
                <h3 id="apply-profile-title">Profile details · आपकी जानकारी</h3>
              </div>
              {profileItems.length > 0 ? (
                <ul className="profile-copy-list">
                  {profileItems.map((item) => <ProfileCopyRow item={item} key={item.field} />)}
                </ul>
              ) : (
                <p className="apply-sheet__empty">No details are saved on this phone.<small>इस फोन पर कोई जानकारी सेव नहीं है।</small></p>
              )}
              {prefilledLink && (
                <CopyAction
                  className="apply-sheet__prefill"
                  label="Copy prefilled link"
                  localLabel="पहले से भरा लिंक कॉपी करें"
                  text={prefilledLink}
                  icon="link"
                />
              )}
            </section>
          </div>
        </div>

        <details className="apply-reminder">
          <summary>Official portal &amp; document reminder · सरकारी पोर्टल और दस्तावेज़</summary>
          <div className="apply-reminder__body">
            <strong>Use only the official portal.</strong>
            <span>Keep Aadhaar, a bank passbook and an income certificate ready only if asked.</span>
            <small>केवल सरकारी पोर्टल। माँगे जाने पर आधार, बैंक पासबुक और आय प्रमाणपत्र तैयार रखें।</small>
          </div>
        </details>

        <footer className="apply-sheet__footer">
          <SupportPath scheme={scheme} departmentUrl={departmentUrl} inSheet />
          <button className="button button-outline" type="button" onClick={onClose}>
            <Check size={19} aria-hidden="true" /><span>Done<small>हो गया</small></span>
          </button>
        </footer>
      </section>
    </div>
  );
}

function ProfileCopyRow({ item }: { item: ProfileCopyItem }) {
  return (
    <li className="profile-copy-row">
      <span className="profile-copy-row__value">
        <strong>{item.label}</strong>
        <span title={item.value}>{item.value}</span>
      </span>
      <CopyAction
        label="Copy"
        localLabel="कॉपी करें"
        text={item.copyValue}
        ariaLabel={`Copy ${item.label} to clipboard`}
      />
    </li>
  );
}

function CopyAction({
  label,
  localLabel,
  text,
  ariaLabel,
  icon = 'copy',
  className = '',
}: {
  label: string;
  localLabel: string;
  text: string;
  ariaLabel?: string;
  icon?: 'copy' | 'link';
  className?: string;
}) {
  const [status, setStatus] = useState('');
  const timeout = useRef<number | null>(null);
  const Icon = icon === 'link' ? ArrowUpRight : Copy;

  useEffect(() => () => {
    if (timeout.current !== null) window.clearTimeout(timeout.current);
  }, []);

  async function handleCopy() {
    const copied = await copyText(text);
    setStatus(copied ? 'Copied · कॉपी हो गया' : 'Could not copy · कॉपी नहीं हुआ');
    if (timeout.current !== null) window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setStatus(''), 2500);
  }

  return (
    <span className={`copy-action ${className}`.trim()}>
      <button className="copy-action__button" type="button" onClick={handleCopy} aria-label={ariaLabel}>
        <Icon size={18} aria-hidden="true" />
        <span>{label}<small>{localLabel}</small></span>
      </button>
      <span className="copy-action__status" aria-live="polite" role="status">{status}</span>
    </span>
  );
}

function SupportPath({
  scheme,
  departmentUrl,
  inSheet = false,
}: {
  scheme: Scheme;
  departmentUrl: string | null;
  inSheet?: boolean;
}) {
  const helpline = scheme.helpline;
  const helplinePageUrl = safeHttpsUrl(scheme.schemeUrl) ?? safeHttpsUrl(scheme.applyUrl);
  return (
    <div className={`scheme-support${inSheet ? ' scheme-support--sheet' : ''}`}>
      {helpline ? (
        <a className="scheme-support__phone" href={`tel:${helpline}`}>
          <Phone size={17} aria-hidden="true" />
          <span>Call the helpline<small>हेल्पलाइन पर कॉल करें · {helpline}</small></span>
        </a>
      ) : inSheet && helplinePageUrl ? (
        <a className="scheme-support__department" href={helplinePageUrl} target="_blank" rel="noopener noreferrer">
          Helpline: official page<small>हेल्पलाइन: सरकारी पेज</small>
        </a>
      ) : (
        <p className="scheme-support__fallback">
          Helpline: check the current number on the official page or contact the department.
          <small>हेल्पलाइन का मौजूदा नंबर सरकारी पेज पर देखें या विभाग से पूछें।</small>
        </p>
      )}
      {!inSheet && departmentUrl ? (
        <a className="scheme-support__department" href={departmentUrl} target="_blank" rel="noopener noreferrer">
          Department page<small>विभाग का पेज</small>
        </a>
      ) : !inSheet && scheme.departmentPath ? (
        <p className="scheme-support__department-text">
          Department path: {scheme.departmentPath}
          <small>विभाग का रास्ता: {scheme.departmentPath}</small>
        </p>
      ) : null}
    </div>
  );
}

function profileCopyItems(profile: LocalProfile | null): ProfileCopyItem[] {
  if (!profile) return [];
  const items: ProfileCopyItem[] = [];
  const stateName = stateLabel(profile.stateCode);
  const localStateName = STATE_LOCAL_NAME[profile.stateCode];
  items.push({
    field: 'stateCode',
    label: 'State · राज्य',
    value: localStateName ? `${stateName} · ${localStateName}` : stateName,
    copyValue: stateName,
  });
  items.push({
    field: 'age',
    label: 'Age · उम्र',
    value: `${profile.age} years · ${profile.age} वर्ष`,
    copyValue: String(profile.age),
  });
  items.push({
    field: 'annualIncomeInr',
    label: 'Income · आय',
    value: `₹${formatIndianNumber(profile.annualIncomeInr)}`,
    copyValue: String(profile.annualIncomeInr),
  });
  if (profile.occupation) {
    items.push({
      field: 'occupation',
      label: 'Occupation · काम',
      value: `${titleCase(profile.occupation)} · ${OCCUPATION_LOCAL_NAME[profile.occupation]}`,
      copyValue: titleCase(profile.occupation),
    });
  }
  if (profile.gender) {
    items.push({
      field: 'gender',
      label: 'Gender · लिंग',
      value: `${titleCase(profile.gender)} · ${GENDER_LOCAL_NAME[profile.gender]}`,
      copyValue: titleCase(profile.gender),
    });
  }
  return items;
}

function buildPrefilledLink(scheme: Scheme, profile: LocalProfile | null): string | null {
  if (!profile || !scheme.prefillSchema?.length || scheme.linkStatus === 'stale' || scheme.linkStatus === 'dead') return null;
  const destination = safeHttpsUrl(scheme.applyUrl) ?? safeHttpsUrl(scheme.schemeUrl);
  if (!destination) return null;
  try {
    const url = new URL(destination);
    if (url.protocol !== 'https:') return null;
    const params = new URLSearchParams();
    for (const entry of scheme.prefillSchema) {
      const value = profile[entry.field];
      if (value === null || value === undefined) continue;
      params.set(entry.parameter, String(value));
    }
    if (params.size === 0) return null;
    url.search = params.toString();
    return url.href;
  } catch {
    return null;
  }
}

function readChecklist(schemeId: string): Set<string> {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(checklistKey(schemeId)) ?? '[]');
    return Array.isArray(value) ? new Set(value.filter((entry): entry is string => typeof entry === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function checklistKey(schemeId: string): string {
  return `yojanasetu-documents-${schemeId}`;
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

function formatCheckedDate(value: string): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function formatIndianNumber(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value);
}

function titleCase(value: string): string {
  return value.split(/[- ]/).map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : '').join(' ');
}
