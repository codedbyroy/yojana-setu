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
import { conditionInputChecksFor } from '../../../shared/eligibilityConditions';
import { applyAction, browserPreferredLanguage, preferredCopy } from '../lib/schemeText';
import type { PreferredLanguage } from '../lib/schemeText';
import type {
  EligibilityInput,
  EligibilityLaunch,
  EligibilityResult,
  Gender,
  EligibilityCheck,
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

const CONDITION_QUESTIONS: Array<{ id: EligibilityCheck; en: string; hi: string }> = [
  { id: 'sc-community', en: 'I belong to a Scheduled Caste (SC) community', hi: 'मैं अनुसूचित जाति (SC) समुदाय से हूँ' },
  { id: 'currently-enrolled', en: 'I am currently enrolled in the required course', hi: 'मैं आवश्यक पाठ्यक्रम में अभी नामांकित हूँ' },
  { id: 'widow', en: 'I am widowed', hi: 'मैं विधवा हूँ' },
  { id: 'has-disability', en: 'I meet the scheme’s disability or physical-weakness condition', hi: 'मैं योजना की दिव्यांगता या शारीरिक कमजोरी संबंधी शर्त पूरी करता/करती हूँ' },
  { id: 'no-other-pension', en: 'I do not receive another government pension', hi: 'मुझे अन्य सरकारी पेंशन नहीं मिलती' },
  { id: 'secc-listed', en: 'My household meets the applicable SECC listing criteria', hi: 'मेरा परिवार लागू SECC सूची के मानदंडों में आता है' },
  { id: 'rural-no-pucca-house', en: 'I live in a rural household without a pucca house', hi: 'मैं ऐसे ग्रामीण परिवार में रहता/रहती हूँ जिसके पास पक्का घर नहीं है' },
  { id: 'no-adult-income-limit', en: 'No adult in my household exceeds the scheme income limit', hi: 'मेरे परिवार का कोई वयस्क योजना की आय सीमा से अधिक नहीं कमाता' },
  { id: 'farmer-household', en: 'I belong to an eligible farmer household', hi: 'मैं पात्र किसान परिवार से हूँ' },
  { id: 'aadhaar-linked-bank-account', en: 'I have an Aadhaar-linked bank account', hi: 'मेरा बैंक खाता आधार से जुड़ा है' },
  { id: 'e-kyc-completed', en: 'I have completed Aadhaar e-KYC', hi: 'मैंने आधार ई-केवाईसी पूरी कर ली है' },
  { id: 'no-existing-lpg', en: 'My household has no LPG connection', hi: 'मेरे परिवार में एलपीजी कनेक्शन नहीं है' },
  { id: 'female-applicant', en: 'I am a woman applicant', hi: 'मैं महिला आवेदक हूँ' },
  { id: 'pregnant-or-lactating', en: 'I am pregnant or breastfeeding', hi: 'मैं गर्भवती हूँ या शिशु को स्तनपान करा रही हूँ' },
  { id: 'first-living-child', en: 'This is my first living child', hi: 'यह मेरी पहली जीवित संतान है' },
  { id: 'not-regular-government-employee', en: 'I am not in regular government employment', hi: 'मैं नियमित सरकारी सेवा में नहीं हूँ' },
  { id: 'regular-attendance', en: 'I meet the scheme’s attendance requirement', hi: 'मैं योजना की उपस्थिति संबंधी शर्त पूरी करता/करती हूँ' },
  { id: 'graduate-or-diploma', en: 'I have completed a graduate or diploma course', hi: 'मैंने स्नातक या डिप्लोमा पाठ्यक्रम पूरा किया है' },
];

export function EligibilityWizard({ open, initial, onClose }: EligibilityWizardProps) {
  const [step, setStep] = useState<Step>(1);
  const [stateCode, setStateCode] = useState<StateCode | ''>('');
  const [targetGroup, setTargetGroup] = useState<TargetGroup | ''>('');
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [occupation, setOccupation] = useState<Occupation | ''>('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [conditions, setConditions] = useState<Partial<Record<EligibilityCheck, boolean>>>({});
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
    setConditions({});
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
  const visibleConditionChecks = conditionInputChecksFor(stateCode, targetGroup);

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
    input.conditions = conditions;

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
            <p className="wizard-kicker">{preferredLanguage === 'hi' ? 'लगभग 10 सेकंड' : 'About 10 seconds'}</p>
            <h2 id="wizard-title">
              {step === 1 ? (preferredLanguage === 'hi' ? 'मेरे लिए योजनाएँ खोजें' : 'Find schemes for me') : loading ? (preferredLanguage === 'hi' ? 'आपके लिए योजनाएँ खोजी जा रही हैं…' : 'Finding your matches…') : error ? (preferredLanguage === 'hi' ? 'जाँच उपलब्ध नहीं है' : 'Check unavailable') : preferredLanguage === 'hi' ? 'आपके लिए संभावित योजनाएँ' : 'Your possible matches'}
            </h2>
          </div>
          <div className="wizard-header-actions">
            <div className="language-toggle" role="group" aria-label="Preferred language / पसंदीदा भाषा">
              <button type="button" aria-pressed={preferredLanguage === 'en'} onClick={() => chooseLanguage('en')}>EN</button>
              <button type="button" aria-pressed={preferredLanguage === 'hi'} onClick={() => chooseLanguage('hi')}>हिन्दी</button>
            </div>
            <button className="wizard-close" type="button" onClick={onClose} aria-label={preferredLanguage === 'hi' ? 'बंद करें' : 'Close'}>
              <X size={24} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-step wizard-step--quick">
              <label className="quick-field quick-state-field">
                <span className="quick-field__label">{preferredLanguage === 'hi' ? '1. आपका राज्य' : '1. State where you live'}</span>
                <select value={stateCode} onChange={(event) => setStateCode(event.target.value as StateCode | '')}>
                  <option value="">{preferredLanguage === 'hi' ? 'राज्य या केंद्रशासित प्रदेश चुनें' : 'Choose a state or union territory'}</option>
                  <option value="national">{preferredLanguage === 'hi' ? 'भारत में कहीं भी' : 'Anywhere in India'}</option>
                  {STATES.map((state) => (
                    <option key={state.id} value={state.id}>{preferredLanguage === 'hi' ? STATE_LOCAL_NAME[state.id] : state.name}</option>
                  ))}
                </select>
              </label>

              <fieldset className="quick-group-field">
                <legend>{preferredLanguage === 'hi' ? '2. यह किसके लिए है?' : '2. Who is this for?'}</legend>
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
                        <span>{preferredLanguage === 'hi' ? GROUP_LOCAL_NAME[group.id] : group.label}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div className="quick-number-grid">
                <label className="quick-field">
                  <span className="quick-field__label">{preferredLanguage === 'hi' ? '3. उम्र' : '3. Age'}</span>
                  <input
                    type="number" min="0" max="150" step="1" inputMode="numeric"
                    value={age} onChange={(event) => setAge(event.target.value)} placeholder={preferredLanguage === 'hi' ? 'जैसे, 35' : 'e.g. 35'}
                  />
                </label>
                <label className="quick-field">
                  <span className="quick-field__label">{preferredLanguage === 'hi' ? '4. परिवार की सालाना आय' : '4. Yearly family income'}</span>
                  <span className="quick-income-input"><b aria-hidden="true">₹</b>
                    <input
                      type="number" min="0" step="10000" inputMode="numeric"
                      value={income} onChange={(event) => setIncome(event.target.value)} placeholder={preferredLanguage === 'hi' ? 'जैसे, 250000' : 'e.g. 250000'}
                    />
                  </span>
                  <small className="quick-field__hint">{preferredLanguage === 'hi' ? 'त्वरित अनुमान' : 'Quick estimate'}</small>
                  <span className="income-presets" aria-label={preferredLanguage === 'hi' ? 'सालाना आय के सामान्य अनुमान' : 'Common annual income estimates'}>
                    {[
                      { label: preferredLanguage === 'hi' ? '₹1 लाख' : '₹1L', value: 100000 },
                      { label: preferredLanguage === 'hi' ? '₹2.5 लाख' : '₹2.5L', value: 250000 },
                      { label: preferredLanguage === 'hi' ? '₹5 लाख' : '₹5L', value: 500000 },
                      { label: preferredLanguage === 'hi' ? '₹10 लाख' : '₹10L', value: 1000000 },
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
                <summary>{preferredLanguage === 'hi' ? 'बेहतर मिलान (वैकल्पिक)' : 'Improve matches (optional)'}</summary>
                <div className="quick-advanced__body">
                  <fieldset className="quick-extra-field">
                    <legend>{preferredLanguage === 'hi' ? 'काम' : 'Work'}</legend>
                    <div className="wizard-chip-grid">
                      {OCCUPATIONS.map((option) => (
                        <button
                          key={option.id} className={`wizard-chip${occupation === option.id ? ' is-selected' : ''}`}
                          type="button" aria-pressed={occupation === option.id}
                          onClick={() => setOccupation(occupation === option.id ? '' : option.id)}
                        >{preferredLanguage === 'hi' ? OCCUPATION_LOCAL_NAME[option.id] : option.label}</button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="quick-extra-field">
                    <legend>{preferredLanguage === 'hi' ? 'लिंग' : 'Gender'}</legend>
                    <div className="wizard-chip-grid wizard-chip-grid--three">
                      {GENDERS.map((option) => (
                        <button
                          key={option.id} className={`wizard-chip${gender === option.id ? ' is-selected' : ''}`}
                          type="button" aria-pressed={gender === option.id}
                          onClick={() => setGender(gender === option.id ? '' : option.id)}
                        >{preferredLanguage === 'hi' ? GENDER_LOCAL_NAME[option.id] : option.label}</button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset className="quick-extra-field">
                    <legend>{preferredLanguage === 'hi' ? 'योजना की विशेष शर्तें' : 'Scheme-specific conditions'}</legend>
                    <p>{preferredLanguage === 'hi' ? 'अनिश्चित जवाब को हाँ नहीं माना जाएगा और उससे योजना का मिलान नहीं होगा।' : 'Unknown answers stay unconfirmed and will not count as a match.'}</p>
                    {CONDITION_QUESTIONS.filter((question) => visibleConditionChecks.includes(question.id)).map((question) => (
                      <div className="condition-answer" key={question.id}>
                        <span>{preferredLanguage === 'hi' ? question.hi : question.en}</span>
                        <div className="condition-answer__choices" role="group" aria-label={preferredLanguage === 'hi' ? question.hi : question.en}>
                          {([
                            { value: true, label: preferredLanguage === 'hi' ? 'हाँ' : 'Yes' },
                            { value: false, label: preferredLanguage === 'hi' ? 'नहीं' : 'No' },
                          ] as const).map((answer) => (
                            <button
                              type="button"
                              key={String(answer.value)}
                              aria-pressed={conditions[question.id] === answer.value}
                              className={`wizard-chip${conditions[question.id] === answer.value ? ' is-selected' : ''}`}
                              onClick={() => setConditions((current) => ({ ...current, [question.id]: current[question.id] === answer.value ? undefined : answer.value }))}
                            >{answer.label}</button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </fieldset>
                </div>
              </details>
              <p className="quick-privacy">{preferredLanguage === 'hi' ? 'निःशुल्क · खाता ज़रूरी नहीं · आपके जवाब यहीं रहते हैं' : 'Free · No account · Your answers stay on this device'}</p>
              {!formValid && (age.trim() !== '' || income.trim() !== '') && (
                <p className="field-validation" role="status">{preferredLanguage === 'hi' ? 'उम्र 0–150 के बीच और आय शून्य या उससे अधिक दर्ज करें।' : 'Enter age from 0–150 and income as a non-negative number.'}</p>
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
                          <li key={scheme.id}><strong>{preferredLanguage === 'hi' ? scheme.nameHi || scheme.name : scheme.name}</strong> — {preferredLanguage === 'hi' ? 'योजना की आवश्यक पात्रता शर्त पूरी नहीं हुई या उसकी पुष्टि नहीं की गई।' : reasons[0]}</li>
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
                          <li key={scheme.id}><strong>{preferredLanguage === 'hi' ? scheme.nameHi || scheme.name : scheme.name}</strong> — {preferredLanguage === 'hi' ? 'योजना की आवश्यक पात्रता शर्त पूरी नहीं हुई या उसकी पुष्टि नहीं की गई।' : reasons[0]}</li>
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
