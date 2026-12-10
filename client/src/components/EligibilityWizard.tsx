import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  CircleAlert,
  GraduationCap,
  HandCoins,
  Heart,
  Leaf,
  LoaderCircle,
  RotateCcw,
  Users,
  X,
} from 'lucide-react';
import { STATES, TARGET_GROUPS, stateLabel } from '../data/catalog';
import { GENDER_LOCAL_NAME, GROUP_LOCAL_NAME, OCCUPATION_LOCAL_NAME, STATE_LOCAL_NAME } from '../data/labels';
import { CHECK_UNAVAILABLE_MESSAGE, checkEligibilityLocally, postEligibility } from '../lib/api';
import { applyAction, browserPreferredLanguage, preferredCopy } from '../lib/schemeText';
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

type Step = 1 | 3;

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
    const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
    document.body.style.overflow = 'hidden';

    // Move focus into the dialog as soon as it is mounted. The close button has an
    // accessible name, so keyboard and screen-reader users start in a predictable place.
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

  if (!open) return null;

  const ageNumber = Number(age);
  const incomeNumber = Number(income);
  const formValid = Boolean(stateCode && targetGroup)
    && age.trim() !== '' && Number.isInteger(ageNumber) && ageNumber >= 0 && ageNumber <= 150
    && income.trim() !== '' && Number.isFinite(incomeNumber) && incomeNumber >= 0;
  const hasResults = result.eligible.length > 0;

  async function findMatches() {
    if (!stateCode || !targetGroup || !formValid) return;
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
    let localResultReady = false;
    let apiResultReady = false;
    const localCheck = checkEligibilityLocally(input)
      .then((response) => {
        localResultReady = true;
        if (!controller.signal.aborted && !apiResultReady) {
          setResult(response);
          setLoading(false);
        }
      })
      .catch(() => undefined);

    try {
      // The warmed local catalogue paints matches immediately; the live result replaces it
      // when available, so slow mobile networks do not hold the screen behind a spinner.
      const response = await postEligibility(input, controller.signal);
      apiResultReady = true;
      if (!controller.signal.aborted) {
        setResult(response);
        setError('');
      }
    } catch (requestError) {
      await localCheck;
      if (!controller.signal.aborted && !localResultReady) {
        console.warn('Eligibility check failed.', requestError);
        setError(CHECK_UNAVAILABLE_MESSAGE);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function backToAnswers() {
    requestController.current?.abort();
    requestController.current = null;
    setStep(1);
    setError('');
    setLoading(false);
    setResult(EMPTY_RESULT);
  }

  function chooseLanguage(language: PreferredLanguage) {
    setPreferredLanguage(language);
    try { window.localStorage.setItem('yojana-preferred-language', language); } catch { /* Keep the in-session choice if storage is unavailable. */ }
  }

  return (
    <div className="wizard-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="wizard-modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="wizard-title">
        <div className="wizard-modal__header wizard-modal__header--quick">
          <div className="wizard-title-block">
            <p className="wizard-kicker">About 10 seconds · लगभग 10 सेकंड</p>
            <h2 id="wizard-title">
              {step === 1 ? 'Find schemes for me' : loading ? 'Finding your matches…' : error ? 'Check unavailable' : 'Your possible matches'}
            </h2>
          </div>
          <div className="wizard-header-actions">
            <div className="language-toggle" role="group" aria-label="Preferred language / पसंदीदा भाषा">
              <button type="button" aria-pressed={preferredLanguage === 'en'} onClick={() => chooseLanguage('en')}>EN</button>
              <button type="button" aria-pressed={preferredLanguage === 'hi'} onClick={() => chooseLanguage('hi')}>हिन्दी</button>
            </div>
            <button className="wizard-close" type="button" onClick={onClose} aria-label="Close">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-step wizard-step--quick">
              <label className="quick-field quick-state-field">
                <span className="quick-field__label">1. State where you live <small lang="hi">आपका राज्य</small></span>
                <select value={stateCode} onChange={(event) => setStateCode(event.target.value as StateCode | '')}>
                  <option value="">Choose a state or union territory</option>
                  <option value="national">Anywhere in India · पूरा भारत</option>
                  {STATES.map((state) => (
                    <option key={state.id} value={state.id}>{state.name} · {STATE_LOCAL_NAME[state.id]}</option>
                  ))}
                </select>
              </label>

              <fieldset className="quick-group-field">
                <legend>2. Who is this for? <small lang="hi">यह किसके लिए है?</small></legend>
                <div className="quick-group-grid">
                  {TARGET_GROUPS.map((group) => {
                    const Icon = groupIcon(group.id);
                    return (
                      <button
                        className={`quick-group-option${targetGroup === group.id ? ' is-selected' : ''}`}
                        type="button"
                        key={group.id}
                        aria-pressed={targetGroup === group.id}
                        onClick={() => setTargetGroup(group.id)}
                      >
                        <Icon size={19} aria-hidden="true" />
                        <span>{group.label}<small lang="hi">{GROUP_LOCAL_NAME[group.id]}</small></span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="quick-number-grid">
                <label className="quick-field">
                  <span className="quick-field__label">3. Age <small lang="hi">उम्र</small></span>
                  <input
                    type="number" min="0" max="150" step="1" inputMode="numeric"
                    value={age} onChange={(event) => setAge(event.target.value)} placeholder="e.g. 35"
                  />
                </label>
                <label className="quick-field">
                  <span className="quick-field__label">4. Yearly family income <small lang="hi">परिवार की सालाना आय</small></span>
                  <span className="quick-income-input"><b aria-hidden="true">₹</b>
                    <input
                      type="number" min="0" step="10000" inputMode="numeric"
                      value={income} onChange={(event) => setIncome(event.target.value)} placeholder="e.g. 250000"
                    />
                  </span>
                  <small className="quick-field__hint">Quick estimate · मोटा अनुमान</small>
                  <span className="income-presets" aria-label="Common annual income estimates">
                    {[
                      { label: '₹1L', value: 100000 },
                      { label: '₹2.5L', value: 250000 },
                      { label: '₹5L', value: 500000 },
                      { label: '₹10L', value: 1000000 },
                    ].map((preset) => (
                      <button
                        type="button"
                        key={preset.value}
                        aria-pressed={income === String(preset.value)}
                        onClick={() => setIncome(String(preset.value))}
                      >{preset.label}</button>
                    ))}
                  </span>
                </label>
              </div>

              <details className="quick-advanced">
                <summary>Improve matches (optional) · बेहतर मिलान (ज़रूरी नहीं)</summary>
                <div className="quick-advanced__body">
                  <fieldset className="quick-extra-field">
                    <legend>Work · काम</legend>
                    <div className="wizard-chip-grid">
                      {OCCUPATIONS.map((option) => (
                        <button
                          key={option.id} className={`wizard-chip${occupation === option.id ? ' is-selected' : ''}`}
                          type="button" aria-pressed={occupation === option.id}
                          onClick={() => setOccupation(occupation === option.id ? '' : option.id)}
                        >{option.label}<small>{OCCUPATION_LOCAL_NAME[option.id]}</small></button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="quick-extra-field">
                    <legend>Gender · लिंग</legend>
                    <div className="wizard-chip-grid wizard-chip-grid--three">
                      {GENDERS.map((option) => (
                        <button
                          key={option.id} className={`wizard-chip${gender === option.id ? ' is-selected' : ''}`}
                          type="button" aria-pressed={gender === option.id}
                          onClick={() => setGender(gender === option.id ? '' : option.id)}
                        >{option.label}<small>{GENDER_LOCAL_NAME[option.id]}</small></button>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </details>
              <p className="quick-privacy">Free · No account · आपके जवाब यहीं रहते हैं</p>
              {!formValid && (age.trim() !== '' || income.trim() !== '') && (
                <p className="field-validation" role="status">Enter age from 0–150 and income as a non-negative number.</p>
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
                  <p className="matches-total" lang={preferredLanguage === 'hi' ? 'hi' : 'en'}>
                    {preferredLanguage === 'hi'
                      ? `${result.eligible.length} संभावित योजनाएँ मिलीं · आवेदन से पहले शर्तें देखें।`
                      : `${result.eligible.length} possible matches · Check each scheme’s conditions before applying.`}
                  </p>
                  <section className="eligibility-result-section" aria-labelledby="eligible-title">
                    <h3 id="eligible-title" className="sr-only">Possible matches</h3>
                    <div className="match-list">
                      {result.eligible.slice(0, 2).map((match) => (
                        <MatchCard
                          match={match}
                          preferredLanguage={preferredLanguage}
                          age={ageNumber}
                          annualIncomeInr={incomeNumber}
                          key={match.id}
                        />
                      ))}
                    </div>
                    {result.eligible.length > 2 && (
                      <details className="more-matches">
                        <summary>
                          {preferredLanguage === 'hi'
                            ? `बाकी ${result.eligible.length - 2} संभावित योजनाएँ देखें`
                            : `See ${result.eligible.length - 2} more possible matches`}
                        </summary>
                        <div className="match-list">
                          {result.eligible.slice(2).map((match) => (
                            <MatchCard
                              match={match}
                              preferredLanguage={preferredLanguage}
                              age={ageNumber}
                              annualIncomeInr={incomeNumber}
                              key={match.id}
                            />
                          ))}
                        </div>
                      </details>
                    )}
                  </section>
                  {result.ineligible.length > 0 && (
                    <details className="ineligible-details">
                      <summary>
                        {preferredLanguage === 'hi'
                          ? `${result.ineligible.length} अन्य योजनाएँ क्यों नहीं मिलीं`
                          : `Why ${result.ineligible.length} other schemes did not match`}
                      </summary>
                      <ul className="ineligible-reason-list">
                        {result.ineligible.slice(0, 8).map(({ scheme, reasons }) => (
                          <li key={scheme.id}><strong>{preferredLanguage === 'hi' ? scheme.nameHi || scheme.name : scheme.name}</strong> — {reasons[0]}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                </>
              ) : (
                <div className="no-matches">
                  <HandCoins size={34} aria-hidden="true" />
                  <h3 lang={preferredLanguage === 'hi' ? 'hi' : 'en'}>
                    {preferredLanguage === 'hi' ? 'अभी कोई योजना नहीं मिली' : 'No possible matches yet'}
                  </h3>
                  <p lang={preferredLanguage === 'hi' ? 'hi' : 'en'}>
                    {preferredLanguage === 'hi' ? 'राज्य, आय या समूह बदलकर फिर देखें।' : 'Try changing your state, income or group and check again.'}
                  </p>
                  {result.ineligible.length > 0 && (
                    <details className="ineligible-details">
                      <summary>{preferredLanguage === 'hi' ? 'देखें, क्यों नहीं मिलीं' : 'See why schemes did not match'}</summary>
                      <ul className="ineligible-reason-list">
                        {result.ineligible.slice(0, 8).map(({ scheme, reasons }) => (
                          <li key={scheme.id}><strong>{preferredLanguage === 'hi' ? scheme.nameHi || scheme.name : scheme.name}</strong> — {reasons[0]}</li>
                        ))}
                      </ul>
                    </details>
                  )}
                  <button className="button button-outline" type="button" onClick={backToAnswers}>
                    {preferredLanguage === 'hi' ? 'जवाब बदलें' : 'Edit answers'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="wizard-footer wizard-footer--quick">
          {step === 1 && (
            <>
              <span className="wizard-footer__hint">Free · no account</span>
              <button className="button button-primary" type="button" disabled={!formValid} onClick={findMatches}>
                {preferredLanguage === 'hi' ? 'योजनाएँ देखें' : 'Find my schemes'}
                <small>{preferredLanguage === 'hi' ? 'लगभग 10 सेकंड' : 'About 10 seconds'}</small>
                <ArrowRight size={20} aria-hidden="true" />
              </button>
            </>
          )}
          {step === 3 && (
            <>
              <button className="wizard-back" type="button" onClick={backToAnswers}>
                {preferredLanguage === 'hi' ? 'जवाब बदलें' : 'Edit answers'}
              </button>
              {!loading && !error && (
                <button className="button button-primary" type="button" onClick={onClose}>
                  {preferredLanguage === 'hi' ? 'हो गया' : 'Done'}
                  <Check size={20} aria-hidden="true" />
                </button>
              )}
              {(loading || error) && (
                <button className="button button-quiet" type="button" onClick={onClose}>
                  {preferredLanguage === 'hi' ? 'बंद करें' : 'Close'}
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function MatchCard({
  match,
  preferredLanguage,
  age,
  annualIncomeInr,
}: {
  match: Scheme;
  preferredLanguage: PreferredLanguage;
  age: number;
  annualIncomeInr: number;
}) {
  const action = applyAction(match);
  const nameCopy = preferredCopy(preferredLanguage, match.name, match.nameHi);
  const benefitCopy = preferredCopy(preferredLanguage, match.benefit, match.benefitHi);
  const group = TARGET_GROUPS.find((option) => option.id === match.targetGroup);
  const state = preferredLanguage === 'hi'
    ? STATE_LOCAL_NAME[match.stateCode] || stateLabel(match.stateCode)
    : stateLabel(match.stateCode);
  const localGroup = GROUP_LOCAL_NAME[match.targetGroup];
  const formatRupees = (value: number) => new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(value);
  const whyMatched = preferredLanguage === 'hi'
    ? `योजना ${state} में उपलब्ध · ${localGroup} के लिए${match.minAge !== null || match.maxAge !== null ? ` · आपकी उम्र (${age}) पात्रता सीमा में` : ''}${match.maxAnnualIncomeInr !== null ? ' · आपकी आय योजना की सीमा में' : ''}`
    : `Available in ${state} · For ${group?.label.toLowerCase() ?? 'you'}${match.minAge !== null || match.maxAge !== null ? ` · Age ${age} fits the scheme limit` : ''}${match.maxAnnualIncomeInr !== null ? ` · Income is within ${formatRupees(match.maxAnnualIncomeInr)}` : ''}`;
  const descriptionCopy = preferredCopy(preferredLanguage, match.description, match.descriptionHi);

  return (
    <article className="match-card match-card--scan">
      <div className="match-card__main">
        <h3 lang={nameCopy.lang}>{nameCopy.text}</h3>
        <p className={`match-card__benefit${benefitCopy.lang === 'hi' ? '-hi' : ''}`} lang={benefitCopy.lang}>
          {benefitCopy.text}
          {benefitCopy.fallback && (
            <small className="match-card__fallback">
              {preferredLanguage === 'hi' ? 'हिन्दी लाभ उपलब्ध नहीं · English benefit' : 'Hindi benefit unavailable'}
            </small>
          )}
        </p>
        <p className="match-card__why">
          <strong>{preferredLanguage === 'hi' ? 'क्यों मिलती है' : 'Why it may fit'}</strong>
          <span lang={preferredLanguage === 'hi' ? 'hi' : 'en'}>{whyMatched}</span>
        </p>
        {action.href ? (
          <a href={action.href} target="_blank" rel="noreferrer" className="match-card__next-step">
            <BadgeCheck size={19} aria-hidden="true" />
            <span>
              <small>{preferredLanguage === 'hi' ? 'सरकारी वेबसाइट पर अगला कदम' : 'OFFICIAL NEXT STEP'}</small>
              <strong>{preferredLanguage === 'hi' ? action.hindi : action.label}</strong>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        ) : (
          <p className="match-card__next-step match-card__next-step--text">
            {preferredLanguage === 'hi' ? 'आवेदन के लिए नीचे जानकारी देखें' : 'See next-step details below'}
          </p>
        )}
        <details className="match-card__details">
          <summary>{preferredLanguage === 'hi' ? 'पात्रता और दस्तावेज़' : 'Eligibility & documents'}</summary>
          <div className="match-card__details-body">
            <p className="match-card__description" lang={descriptionCopy.lang}>
              {descriptionCopy.text}
              {descriptionCopy.fallback && <small className="match-card__fallback">Hindi details unavailable</small>}
            </p>
            {match.eligibility.length > 0 && (
              <div className="match-card__conditions">
                <strong>{preferredLanguage === 'hi' ? 'जाँचने वाली शर्तें' : 'Check these conditions'}</strong>
                <ul>
                  {match.eligibility.map((condition, index) => {
                    const localCondition = match.eligibilityHi?.[index];
                    return <li key={`${index}-${condition}`}>{preferredLanguage === 'hi' && localCondition ? localCondition : condition}</li>;
                  })}
                </ul>
              </div>
            )}
            {match.documents.length > 0 && (
              <div className="match-card__docs">
                <strong>{preferredLanguage === 'hi' ? 'ज़रूरी दस्तावेज़' : 'Documents you may need'}</strong>
                <ul>
                  {match.documents.map((document, index) => {
                    const localDocument = match.documentsHi?.[index];
                    return <li key={`${index}-${document}`}>{preferredLanguage === 'hi' && localDocument ? localDocument : document}</li>;
                  })}
                </ul>
              </div>
            )}
            <p className="match-card__howto" lang={preferredLanguage === 'hi' && match.howToApplyHi ? 'hi' : 'en'}>
              <strong>{preferredLanguage === 'hi' ? 'कैसे आवेदन करें' : 'How to apply'}</strong>
              <span>{preferredLanguage === 'hi' && match.howToApplyHi ? match.howToApplyHi : match.howToApply}</span>
            </p>
          </div>
        </details>
      </div>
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
