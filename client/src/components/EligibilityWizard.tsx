import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  CircleAlert,
  GraduationCap,
  HandCoins,
  Heart,
  Leaf,
  LoaderCircle,
  MapPin,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { STATES, TARGET_GROUPS, stateLabel } from '../data/catalog';
import { GENDER_LOCAL_NAME, GROUP_LOCAL_NAME, OCCUPATION_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { CHECK_UNAVAILABLE_MESSAGE, postEligibility } from '../lib/api';
import { applyAction, browserPreferredLanguage, hindiSummary, preferredCopy } from '../lib/schemeText';
import type { PreferredLanguage } from '../lib/schemeText';
import type {
  EligibilityInput,
  EligibilityLaunch,
  EligibilityResult,
  Gender,
  Occupation,
  Scheme,
  StateCode,
  TargetGroup,
} from '../types';

interface EligibilityWizardProps {
  open: boolean;
  initial?: EligibilityLaunch;
  onClose: () => void;
}

type Step = 1 | 2 | 3;

const OCCUPATIONS: { id: Occupation; label: string }[] = [
  { id: 'farmer', label: 'Farmer' },
  { id: 'student', label: 'Student' },
  { id: 'salaried', label: 'Salaried' },
  { id: 'self-employed', label: 'Self-employed' },
  { id: 'homemaker', label: 'Homemaker' },
  { id: 'retired', label: 'Retired' },
  { id: 'other', label: 'Other' },
];

const GENDERS: { id: Gender; label: string }[] = [
  { id: 'female', label: 'Female' },
  { id: 'male', label: 'Male' },
  { id: 'other', label: 'Other' },
];

const EMPTY_RESULT: EligibilityResult = { eligible: [], ineligible: [] };

export function EligibilityWizard({ open, initial, onClose }: EligibilityWizardProps) {
  const [step, setStep] = useState<Step>(1);
  const [stateCode, setStateCode] = useState<StateCode | ''>('');
  const [stateQuery, setStateQuery] = useState('');
  const [targetGroup, setTargetGroup] = useState<TargetGroup | ''>('');
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [occupation, setOccupation] = useState<Occupation | ''>('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [result, setResult] = useState<EligibilityResult>(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState<PreferredLanguage>(() => {
    try {
      const saved = window.localStorage.getItem('yojana-preferred-language');
      return saved === 'hi' || saved === 'en' ? saved : browserPreferredLanguage(navigator.language);
    } catch {
      return browserPreferredLanguage(typeof navigator === 'undefined' ? undefined : navigator.language);
    }
  });
  const requestController = useRef<AbortController | null>(null);
  const modalRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) {
      requestController.current?.abort();
      requestController.current = null;
      return;
    }
    setStep(1);
    setStateCode(initial?.stateCode ?? '');
    setTargetGroup(initial?.targetGroup ?? '');
    setAge('');
    setIncome('');
    setOccupation('');
    setGender('');
    setResult(EMPTY_RESULT);
    setError('');
    setLoading(false);
    return () => requestController.current?.abort();
  }, [open, initial?.stateCode, initial?.targetGroup]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const modal = modalRef.current;
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    document.body.style.overflow = 'hidden';

    // Move focus into the dialog as soon as it is mounted. The close button is first in
    // DOM order and has an accessible name, so keyboard and screen-reader users start in
    // a predictable place without skipping the questions.
    modal?.querySelector<HTMLElement>('.wizard-close')?.focus();

    const getFocusable = () => Array.from(modal?.querySelectorAll<HTMLElement>(focusableSelector) ?? [])
      .filter((element) => element.getClientRects().length > 0 && element.getAttribute('aria-hidden') !== 'true');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) {
        event.preventDefault();
        modal?.focus();
        return;
      }
      const focusOutsideDialog = !modal?.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || focusOutsideDialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || focusOutsideDialog)) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      const visibleFallback = Array.from(document.querySelectorAll<HTMLElement>(
        '.mobile-menu-button, .header-cta, .hero__actions button',
      )).find((element) => element.getClientRects().length > 0);
      const returnFocus = previouslyFocused?.isConnected && previouslyFocused.getClientRects().length > 0
        ? previouslyFocused
        : visibleFallback;
      returnFocus?.focus();
    };
  }, [open, onClose]);

  const visibleStates = useMemo(() => {
    const needle = stateQuery.trim().toLowerCase();
    if (!needle) return STATES;
    return STATES.filter((state) => {
      const hindi = STATE_LOCAL_NAME[state.id] ?? '';
      return (
        state.name.toLowerCase().includes(needle) ||
        state.abbreviation.toLowerCase().includes(needle) ||
        state.id.includes(needle) ||
        hindi.includes(stateQuery.trim())
      );
    });
  }, [stateQuery]);

  if (!open) return null;

  const ageNumber = Number(age);
  const incomeNumber = Number(income);
  const stepOneValid = Boolean(stateCode && targetGroup);
  const stepTwoValid = age.trim() !== '' && Number.isInteger(ageNumber) && ageNumber >= 0 && ageNumber <= 150
    && income.trim() !== '' && Number.isFinite(incomeNumber) && incomeNumber >= 0;
  const stateName = stateCode ? stateLabel(stateCode) : '';
  const hasResults = result.eligible.length > 0 || result.ineligible.length > 0;

  async function findMatches() {
    if (!stateCode || !targetGroup || !stepTwoValid) return;
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const input: EligibilityInput = {
      stateCode,
      targetGroup,
      age: ageNumber,
      annualIncomeInr: incomeNumber,
    };
    if (occupation) input.occupation = occupation;
    if (gender) input.gender = gender;

    setStep(3);
    setLoading(true);
    setError('');
    setResult(EMPTY_RESULT);
    try {
      const response = await postEligibility(input, controller.signal);
      if (!controller.signal.aborted) setResult(response);
    } catch (requestError) {
      if (!controller.signal.aborted) {
        // Never surface a raw HTTP/technical message to the person filling this in.
        console.warn('Eligibility check failed.', requestError);
        setError(CHECK_UNAVAILABLE_MESSAGE);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function backToAnswers() {
    setStep(2);
    setError('');
  }


  return (
    <div className="wizard-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="wizard-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="wizard-title">
        <div className="wizard-modal__header">
          <div>
            <p className="wizard-kicker">Step {step} of 3</p>
            <h2 id="wizard-title">
              {step === 1 && 'Where do you live?'}
              {step === 2 && 'A few details'}
              {step === 3 && (loading ? 'Checking…' : error ? 'Something went wrong' : 'Your schemes')}
            </h2>
            <p className="wizard-hindi">
              {step === 1 && 'आप कहाँ रहते हैं?'}
              {step === 2 && 'कुछ जानकारी'}
              {step === 3 && (loading ? 'जाँच हो रही है…' : 'आपकी योजनाएँ')}
            </p>
          </div>
          <button className="wizard-close" type="button" onClick={onClose} aria-label="Close">
            <X size={28} aria-hidden="true" />
          </button>
        </div>

        <div className="wizard-progress" aria-hidden="true">
          {[1, 2, 3].map((number) => (
            <span
              key={number}
              className={`wizard-progress__dot${step >= number ? ' is-active' : ''}${step > number ? ' is-complete' : ''}`}
            >
              {step > number ? <Check size={18} /> : number}
            </span>
          ))}
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-step">
              <fieldset className="wizard-question">
                <legend>1. Choose your state<small>अपना राज्य चुनें</small></legend>
                <label className="wizard-state-search">
                  <span className="sr-only">Search for your state or union territory</span>
                  <input
                    type="search"
                    value={stateQuery}
                    onChange={(event) => setStateQuery(event.target.value)}
                    placeholder="Type your state or UT · अपना राज्य लिखें"
                  />
                </label>
                <div className="wizard-state-grid wizard-state-grid--scroll">
                  <button
                    className={`wizard-state-option${stateCode === 'national' ? ' is-selected' : ''}`}
                    type="button"
                    onClick={() => setStateCode('national')}
                    aria-pressed={stateCode === 'national'}
                  >
                    <span className="wizard-state-option__initials">IN</span>
                    <span className="wizard-state-option__name">All India<small>पूरा भारत</small></span>
                    {stateCode === 'national' && <span className="wizard-option-check"><Check size={20} /></span>}
                  </button>
                  {visibleStates.map((option) => (
                    <button
                      className={`wizard-state-option${stateCode === option.id ? ' is-selected' : ''}`}
                      type="button"
                      key={option.id}
                      onClick={() => setStateCode(option.id)}
                      aria-pressed={stateCode === option.id}
                    >
                      <span className="wizard-state-option__initials">{option.abbreviation}</span>
                      <span className="wizard-state-option__name">
                        {option.name}
                        <small>{STATE_LOCAL_NAME[option.id]}</small>
                      </span>
                      {stateCode === option.id && <span className="wizard-option-check"><Check size={20} /></span>}
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="wizard-question">
                <legend>2. Who is this for?<small>यह किसके लिए है?</small></legend>
                <div className="wizard-group-grid">
                  {TARGET_GROUPS.map((group) => {
                    const Icon = groupIcon(group.id);
                    return (
                      <button
                        className={`wizard-group-option${targetGroup === group.id ? ' is-selected' : ''}`}
                        type="button"
                        key={group.id}
                        onClick={() => setTargetGroup(group.id)}
                        aria-pressed={targetGroup === group.id}
                      >
                        <span className="wizard-group-option__icon"><Icon size={30} strokeWidth={2} /></span>
                        <span className="wizard-group-option__label">
                          {group.label}
                          <small>{GROUP_LOCAL_NAME[group.id]}</small>
                        </span>
                        {targetGroup === group.id && <span className="wizard-option-check"><Check size={20} /></span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
          )}

          {step === 2 && (
            <div className="wizard-step">
              <p className="profile-recap">
                <MapPin size={22} aria-hidden="true" />
                {stateCode ? (STATE_LOCAL_NAME[stateCode] || stateName) : ''} · {GROUP_LOCAL_NAME[targetGroup as TargetGroup] || ''}
                <button type="button" onClick={() => setStep(1)}>Change</button>
              </p>

              <label className="form-field">
                <span className="form-field__label">3. How old are you?<small>आपकी उम्र कितनी है?</small></span>
                <input
                  type="number"
                  min="0"
                  max="150"
                  inputMode="numeric"
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                  placeholder="For example: 45"
                />
              </label>

              <label className="form-field">
                <span className="form-field__label">4. Yearly family income (₹)<small>परिवार की सालाना आय</small></span>
                <input
                  type="number"
                  min="0"
                  step="1000"
                  inputMode="numeric"
                  value={income}
                  onChange={(event) => setIncome(event.target.value)}
                  placeholder="For example: 120000"
                />
                <small className="form-field__hint">Add all income in one year. A rough number is fine.</small>
              </label>

              <fieldset className="wizard-question">
                <legend>5. What work do you do?<small>आप क्या काम करते हैं? (ज़रूरी नहीं)</small></legend>
                <div className="wizard-chip-grid">
                  {OCCUPATIONS.map((option) => (
                    <button
                      key={option.id}
                      className={`wizard-chip${occupation === option.id ? ' is-selected' : ''}`}
                      type="button"
                      aria-pressed={occupation === option.id}
                      onClick={() => setOccupation(occupation === option.id ? '' : option.id)}
                    >
                      {option.label}
                      <small>{OCCUPATION_LOCAL_NAME[option.id]}</small>
                    </button>
                  ))}
                </div>
              </fieldset>

              <fieldset className="wizard-question">
                <legend>6. Gender<small>लिंग (ज़रूरी नहीं)</small></legend>
                <div className="wizard-chip-grid wizard-chip-grid--three">
                  {GENDERS.map((option) => (
                    <button
                      key={option.id}
                      className={`wizard-chip${gender === option.id ? ' is-selected' : ''}`}
                      type="button"
                      aria-pressed={gender === option.id}
                      onClick={() => setGender(gender === option.id ? '' : option.id)}
                    >
                      {option.label}
                      <small>{GENDER_LOCAL_NAME[option.id]}</small>
                    </button>
                  ))}
                </div>
              </fieldset>

              <p className="privacy-note">
                <BadgeCheck size={22} aria-hidden="true" />
                We never ask for Aadhaar, bank details or ID numbers. Occupation and gender are optional.
              </p>

              {!stepTwoValid && (age.trim() !== '' || income.trim() !== '') && (
                <p className="field-validation" role="status">
                  Please enter your age (0–150) and income as plain numbers.
                </p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="wizard-step">
              {loading ? (
                <div className="eligibility-loading" role="status" aria-live="polite">
                  <LoaderCircle size={40} className="spin" aria-hidden="true" />
                  <strong>Checking which schemes fit you…</strong>
                  <span>आपके लिए योजनाएँ देखी जा रही हैं…</span>
                </div>
              ) : error ? (
                <div className="eligibility-error" role="alert">
                  <CircleAlert size={30} aria-hidden="true" />
                  <strong>We could not finish the check.</strong>
                  <p>{error}</p>
                  <p className="eligibility-error__hindi">
                    योजनाओं की सूची लोड नहीं हो सकी। इंटरनेट कनेक्शन देखकर फिर कोशिश करें।
                  </p>
                  <div className="eligibility-error__actions">
                    <button className="button button-primary" type="button" onClick={findMatches}>
                      <RotateCcw size={20} aria-hidden="true" /> Try again
                      <small>फिर कोशिश करें</small>
                    </button>
                    <button className="button button-outline" type="button" onClick={backToAnswers}>
                      Change my answers
                      <small>जवाब बदलें</small>
                    </button>
                  </div>
                </div>
              ) : hasResults ? (
                <>
                  <label className="preferred-language">
                    <span>Preferred language <small lang="hi">पसंदीदा भाषा</small></span>
                    <select
                      value={preferredLanguage}
                      onChange={(event) => {
                        const language = event.target.value as PreferredLanguage;
                        setPreferredLanguage(language);
                        try { window.localStorage.setItem('yojana-preferred-language', language); } catch { /* Keep the in-session choice if storage is unavailable. */ }
                      }}
                    >
                      <option value="en">English</option>
                      <option value="hi">हिन्दी</option>
                    </select>
                  </label>
                  <p className="matches-intro">
                    <BadgeCheck size={26} aria-hidden="true" />
                    <span>
                      <strong>{result.eligible.length} possible matches</strong>
                      <small>आपके लिए {result.eligible.length} योजनाएँ हो सकती हैं</small>
                    </span>
                  </p>

                  <p className="matches-note">
                    We checked your state, who the scheme is for, your age and income. Every card lists
                    the remaining conditions — please read them before applying.
                    <small>बाकी शर्तें हर कार्ड पर लिखी हैं, आवेदन से पहले पढ़ें।</small>
                  </p>

                  {result.eligible.length > 0 && (
                    <section className="eligibility-result-section" aria-labelledby="eligible-title">
                      <h3 id="eligible-title">Possible matches</h3>
                      <div className="match-list">
                        {result.eligible.map((match) => <MatchCard match={match} preferredLanguage={preferredLanguage} key={match.id} />)}
                      </div>
                    </section>
                  )}

                  {result.ineligible.length > 0 && (
                    <details className="ineligible-details">
                      <summary>
                        <strong>Why {result.ineligible.length} other schemes did not match</strong>
                        <small>बाकी {result.ineligible.length} योजनाएँ क्यों नहीं मिलीं</small>
                      </summary>
                      <div className="match-list">
                        {result.ineligible.map(({ scheme, reasons }) => (
                          <IneligibleCard scheme={scheme} reasons={reasons} key={scheme.id} />
                        ))}
                      </div>
                    </details>
                  )}
                </>
              ) : (
                <div className="no-matches">
                  <HandCoins size={34} aria-hidden="true" />
                  <h3>Nothing matched this time</h3>
                  <p>Try a different group, or browse every scheme.</p>
                  <button className="button button-outline" type="button" onClick={() => setStep(1)}>
                    Change my answers
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="wizard-footer">
          {step === 1 && (
            <>
              <span className="wizard-footer__hint">No account needed</span>
              <button className="button button-primary" type="button" disabled={!stepOneValid} onClick={() => setStep(2)}>
                Continue
                <small>आगे</small>
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
          {step === 2 && (
            <>
              <button className="wizard-back" type="button" onClick={() => setStep(1)}>
                <ArrowLeft size={20} aria-hidden="true" /> Back
              </button>
              <button className="button button-primary" type="button" disabled={!stepTwoValid} onClick={findMatches}>
                Show my schemes
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
          {step === 3 && !loading && !error && (
            <button className="button button-primary" type="button" onClick={onClose}>
              Done
              <Check size={22} aria-hidden="true" />
            </button>
          )}
          {step === 3 && (loading || error) && (
            <>
              <button className="wizard-back" type="button" disabled={loading} onClick={() => setStep(2)}>
                <ArrowLeft size={20} aria-hidden="true" /> Back
              </button>
              <button className="button button-quiet" type="button" onClick={onClose}>Close</button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function MatchCard({ match, preferredLanguage }: { match: Scheme; preferredLanguage: PreferredLanguage }) {
  const Icon = groupIcon(match.targetGroup);
  const action = applyAction(match);
  const conditions = match.eligibility;
  const hindi = hindiSummary(GROUP_LOCAL_NAME[match.targetGroup], STATE_LOCAL_NAME[match.stateCode] ?? '');
  const englishMeta = [TARGET_GROUPS.find((group) => group.id === match.targetGroup)?.label, stateLabel(match.stateCode)].filter(Boolean).join(' · ');
  const nameCopy = preferredCopy(preferredLanguage, match.name, match.nameHi);
  const benefitCopy = preferredCopy(preferredLanguage, match.benefit, match.benefitHi);

  return (
    <article className="match-card">
      <span className="match-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
      <div className="match-card__main">
        <span className="match-card__status"><Check size={16} />
          <span><span lang="hi">संभावित योजना</span><small lang="en">Possible match</small></span>
        </span>
        <h3 lang={nameCopy.lang}>{nameCopy.text}</h3>
        <p className={`match-card__benefit${benefitCopy.lang === 'hi' ? '-hi' : ''}`} lang={benefitCopy.lang}>
          {benefitCopy.text}
          {benefitCopy.fallback && (
            <small className="match-card__fallback">
              <span lang="en">Hindi benefit unavailable</span> · <span lang="hi">हिन्दी लाभ उपलब्ध नहीं</span>
            </small>
          )}
        </p>
        <p className="match-card__meta">
          <MapPin size={18} aria-hidden="true" />
          <span className="match-card__hindi-inline" lang={preferredLanguage === 'hi' ? 'hi' : 'en'}>
            {preferredLanguage === 'hi' ? hindi : englishMeta}
          </span>
        </p>

        <details className="match-card__details">
          <summary>
            <span lang="hi">पात्रता और आवेदन की जानकारी</span>
            <small lang="en">Eligibility and application details</small>
          </summary>
          <div className="match-card__details-body">
            <div className="match-card__alternate" lang="en">
              <strong>English title{match.benefit !== benefitCopy.text ? ' and benefit' : ''}</strong>
              <p>{match.name}</p>
              {match.benefit !== benefitCopy.text && <p>{match.benefit}</p>}
            </div>
            {match.description && (
              <p className="match-card__description">
                {match.descriptionHi && <span lang="hi">{match.descriptionHi}</span>}
                <small lang="en">{match.description}</small>
              </p>
            )}

            {conditions.length > 0 && (
              <div className="match-card__conditions">
                <strong><span lang="hi">आवेदन से पहले ये शर्तें जाँचें</span><small lang="en">Check these before you apply</small></strong>
                <ul>
                  {conditions.map((condition, index) => (
                    <li key={`${index}-${condition}`}>
                      {match.eligibilityHi?.[index] && <span lang="hi">{match.eligibilityHi[index]}</span>}
                      <small lang="en">{condition}</small>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <p className="match-card__howto">
              <strong><span lang="hi">आवेदन कैसे करें</span><small lang="en">How to apply</small></strong>
              {match.howToApplyHi && <span lang="hi">{match.howToApplyHi}</span>}
              <small lang="en">{match.howToApply}</small>
            </p>

            {match.applySteps?.length ? (
              <div className="match-card__apply-steps">
                <strong><span lang="hi">कदम</span><small lang="en">Steps</small></strong>
                <ol>
                  {match.applySteps.map((stepText, index) => (
                    <li key={`${index}-${stepText}`}>
                      {match.applyStepsHi?.[index] && <span lang="hi">{match.applyStepsHi[index]}</span>}
                      <small lang="en">{stepText}</small>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}

            {match.documents.length > 0 && (
              <div className="match-card__docs">
                <strong><span lang="hi">ज़रूरी दस्तावेज़ ({match.documents.length})</span><small lang="en">Documents you may need</small></strong>
                <ul>
                  {match.documents.map((document, index) => (
                    <li key={`${index}-${document}`}>
                      {match.documentsHi?.[index] && <span lang="hi">{match.documentsHi[index]}</span>}
                      <small lang="en">{document}</small>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      </div>
      {action.href && (
        <a href={action.href} target="_blank" rel="noreferrer" className="button button-outline match-card__link">
          {action.label}
          <small>{action.hindi}</small>
          <ArrowRight size={20} aria-hidden="true" />
        </a>
      )}
    </article>
  );
}

function IneligibleCard({ scheme, reasons }: { scheme: Scheme; reasons: string[] }) {
  const Icon = groupIcon(scheme.targetGroup);
  return (
    <article className="match-card match-card--muted">
      <span className="match-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
      <div className="match-card__main">
        <span className="match-card__status match-card__status--muted">Needs a closer look</span>
        <h3>{scheme.name}</h3>
        {reasons.length > 0 && (
          <ul className="ineligible-card__reasons">
            {reasons.map((reason, index) => <li key={`${scheme.id}-reason-${index}`}>{reason}</li>)}
          </ul>
        )}
      </div>
      {scheme.officialUrl && (
        <a href={scheme.officialUrl} target="_blank" rel="noreferrer" className="match-card__external">
          Official site
        </a>
      )}
    </article>
  );
}

function groupIcon(id: TargetGroup) {
  switch (id) {
    case 'farmers': return Leaf;
    case 'families': return Users;
    case 'students': return GraduationCap;
    case 'women': return Heart;
    case 'seniors': return HandCoins;
  }
}
