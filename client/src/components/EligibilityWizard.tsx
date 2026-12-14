import { useEffect, useRef, useState, type FormEvent } from 'react';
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
import { useLocalProfile, readLocalProfile } from '../context/LocalProfileContext';
import { clearProfile as clearStoredProfile, saveProfile as saveStoredProfile } from '../lib/profile';
import { checkEligibilityLocally } from '../lib/api';
import { formatAnnualBenefit, formatEligibilityCopy } from '../lib/format';
import { SchemeApplyActions } from './SchemeApplyActions';
import { SchemeFreshnessNote } from './SchemeFreshnessNote';
import { SchemeStatusBadges } from './SchemeStatusBadges';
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
  const { profile, saveProfile, clearProfile } = useLocalProfile();
  const [step, setStep] = useState<Step>(1);
  const [stateCode, setStateCode] = useState<StateCode | ''>('');
  const [targetGroup, setTargetGroup] = useState<TargetGroup | ''>('');
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [ageTouched, setAgeTouched] = useState(false);
  const [incomeTouched, setIncomeTouched] = useState(false);
  const [occupation, setOccupation] = useState<Occupation | ''>('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [rememberDetails, setRememberDetails] = useState(true);
  const [profileNotice, setProfileNotice] = useState('');
  const [result, setResult] = useState<EligibilityResult>(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [submitAttemptCount, setSubmitAttemptCount] = useState(0);
  const requestController = useRef<AbortController | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) {
      requestController.current?.abort();
      requestController.current = null;
      return;
    }
    const savedProfile = readLocalProfile();
    setStep(1);
    setStateCode(initial?.stateCode ?? savedProfile?.stateCode ?? '');
    setTargetGroup(initial?.targetGroup ?? '');
    setAge(savedProfile ? String(savedProfile.age) : '');
    setIncome(savedProfile ? String(savedProfile.annualIncomeInr) : '');
    setAgeTouched(false);
    setIncomeTouched(false);
    setOccupation(savedProfile?.occupation ?? '');
    setGender(savedProfile?.gender ?? '');
    setRememberDetails(true);
    setProfileNotice('');
    setResult(EMPTY_RESULT);
    setError('');
    setLoading(false);
    setSubmitAttemptCount(0);
    return () => requestController.current?.abort();
  }, [open, initial?.stateCode, initial?.targetGroup]);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !dialog) return;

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

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  useEffect(() => {
    if (submitAttemptCount > 0) errorSummaryRef.current?.focus();
  }, [submitAttemptCount]);

  if (!open) return null;

  const ageNumber = Number(age);
  const incomeNumber = Number(income);
  const stepOneValid = Boolean(stateCode && targetGroup);
  const ageIsValid = age.trim() !== '' && Number.isInteger(ageNumber) && ageNumber >= 18 && ageNumber <= 100;
  const incomeIsValid = income.trim() !== '' && Number.isInteger(incomeNumber) && Number.isFinite(incomeNumber) && incomeNumber >= 0;
  const stepTwoValid = ageIsValid && incomeIsValid;
  const ageError = (ageTouched || age.trim() !== '') && !ageIsValid
    ? 'Enter your age between 18 and 100.'
    : '';
  const incomeError = (incomeTouched || income.trim() !== '') && !incomeIsValid
    ? income.trim() === '' ? 'Enter your annual family income.' : 'Enter annual income as a whole number of ₹0 or more.'
    : '';
  const stateName = stateCode ? stateLabel(stateCode) : '';
  const hasResults = result.eligible.length > 0 || result.ineligible.length > 0;

  function submitStepTwo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAgeTouched(true);
    setIncomeTouched(true);
    if (!stepTwoValid) {
      setSubmitAttemptCount((count) => count + 1);
      return;
    }
    setSubmitAttemptCount(0);
    void findMatches();
  }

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

    if (rememberDetails) {
      const saved = saveStoredProfile({
        stateCode,
        age: ageNumber,
        annualIncomeInr: incomeNumber,
        ...(occupation ? { occupation } : {}),
        ...(gender ? { gender } : {}),
      });
      const contextSaved = saveProfile({
        stateCode,
        age: ageNumber,
        annualIncomeInr: incomeNumber,
        occupation: occupation || null,
        gender: gender || null,
      });
      setProfileNotice(saved && contextSaved
        ? 'Saved on this phone only · इस फोन पर ही सेव किया'
        : 'Could not save on this phone · इस फोन पर सेव नहीं हो सका');
    } else {
      clearProfile();
      clearStoredProfile();
      setProfileNotice('Not saved on this phone · इस फोन पर सेव नहीं किया');
    }

    setStep(3);
    setLoading(true);
    setError('');
    setResult(EMPTY_RESULT);
    try {
      const response = await checkEligibilityLocally(input, controller.signal);
      if (!controller.signal.aborted) setResult(response);
    } catch (requestError) {
      if (!controller.signal.aborted) {
        const message = requestError instanceof Error ? requestError.message : '';
        setError(message || 'We could not finish the check. Please try again.');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function tryAgain() {
    setStep(2);
    setError('');
  }

  function clearRememberedDetails() {
    clearProfile();
    setStateCode('');
    setAge('');
    setIncome('');
    setAgeTouched(false);
    setIncomeTouched(false);
    setOccupation('');
    setGender('');
    setRememberDetails(true);
    setProfileNotice('Your details have been cleared · आपकी जानकारी मिटा दी गई');
  }

  return (
    <div className="wizard-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={dialogRef} className="wizard-modal" role="dialog" aria-modal="true" aria-labelledby="wizard-title" tabIndex={-1}>
        <div className="wizard-modal__header">
          <div>
            <p className="wizard-kicker">Step {step} of 3<small>चरण {step} / 3</small></p>
            <h2 id="wizard-title">
              {step === 1 && 'Where do you live?'}
              {step === 2 && 'A few details'}
              {step === 3 && (loading ? 'Checking…' : error ? 'Something went wrong' : 'Your schemes')}
            </h2>
            <p className="wizard-hindi">
              {step === 1 && 'आप कहाँ रहते हैं?'}
              {step === 2 && 'कुछ जानकारी'}
              {step === 3 && (loading ? 'जाँच हो रही है…' : error ? 'कुछ गड़बड़ हुई' : 'आपकी योजनाएँ')}
            </p>
          </div>
          <button ref={closeButtonRef} className="wizard-close" type="button" onClick={onClose} aria-label="Close · बंद करें">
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
              <fieldset className="wizard-question" aria-required="true">
                <legend><span>1. Choose your state <span className="required-label">(required)</span></span><small>अपना राज्य चुनें</small></legend>
                <div className="wizard-state-grid">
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
                  {STATES.map((option) => (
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

              <fieldset className="wizard-question" aria-required="true">
                <legend><span>2. Who is this for? <span className="required-label">(required)</span></span><small>यह किसके लिए है?</small></legend>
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
            <form id="eligibility-step-two" className="wizard-step" noValidate onSubmit={submitStepTwo}>
              {submitAttemptCount > 0 && (ageError || incomeError) && (
                <div
                  ref={errorSummaryRef}
                  className="wizard-error-summary"
                  role="group"
                  aria-labelledby="wizard-error-summary-title"
                  tabIndex={-1}
                >
                  <h3 id="wizard-error-summary-title">
                    There’s a problem with your answers
                    <small>आपके जवाबों में कुछ जानकारी ठीक करें</small>
                  </h3>
                  <p>Review these fields:<small>इन जानकारी वाले स्थानों को देखें:</small></p>
                  <ul>
                    {ageError && (
                      <li>
                        <a href="#applicant-age" onClick={(event) => {
                          event.preventDefault();
                          document.getElementById('applicant-age')?.focus();
                        }}>
                          Age · उम्र: {ageError}
                        </a>
                      </li>
                    )}
                    {incomeError && (
                      <li>
                        <a href="#family-income" onClick={(event) => {
                          event.preventDefault();
                          document.getElementById('family-income')?.focus();
                        }}>
                          Yearly family income · सालाना आय: {incomeError}
                        </a>
                      </li>
                    )}
                  </ul>
                </div>
              )}
              <p className="profile-recap">
                <MapPin size={22} aria-hidden="true" />
                {stateCode ? (STATE_LOCAL_NAME[stateCode] || stateName) : ''} · {GROUP_LOCAL_NAME[targetGroup as TargetGroup] || ''}
                <button type="button" onClick={() => setStep(1)}><span>Change<small>बदलें</small></span></button>
              </p>

              <label className="form-field">
                <span className="form-field__label">
                  <span>3. How old are you? <span className="required-label">(required)</span></span>
                  <small>आपकी उम्र कितनी है?</small>
                </span>
                <input
                  id="applicant-age"
                  type="number"
                  min="18"
                  max="100"
                  step="1"
                  inputMode="numeric"
                  required
                  aria-invalid={Boolean(ageError)}
                  aria-describedby={ageError ? 'applicant-age-error' : undefined}
                  value={age}
                  onChange={(event) => setAge(event.target.value)}
                  onBlur={() => setAgeTouched(true)}
                  placeholder="For example: 45"
                />
                {ageError && (
                  <span id="applicant-age-error" className="field-validation" role="alert">
                    {ageError}<small>18 से 100 के बीच उम्र लिखें।</small>
                  </span>
                )}
              </label>

              <label className="form-field">
                <span className="form-field__label">
                  <span>4. Yearly family income (₹) <span className="required-label">(required)</span></span>
                  <small>परिवार की सालाना आय</small>
                </span>
                <input
                  id="family-income"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  required
                  aria-invalid={Boolean(incomeError)}
                  aria-describedby={incomeError ? 'family-income-hint family-income-error' : 'family-income-hint'}
                  value={income}
                  onChange={(event) => setIncome(event.target.value)}
                  onBlur={() => setIncomeTouched(true)}
                  placeholder="For example: 120000"
                />
                <small id="family-income-hint" className="form-field__hint">Add all income in one year. A rough number is fine.<br />एक साल की पूरी आय लिखें। अनुमानित रकम भी ठीक है।</small>
                {incomeError && (
                  <span id="family-income-error" className="field-validation" role="alert">
                    {incomeError}<small>एक साल की पारिवारिक आय अंकों में लिखें।</small>
                  </span>
                )}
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

              <label className="remember-profile">
                <input
                  type="checkbox"
                  checked={rememberDetails}
                  onChange={(event) => setRememberDetails(event.target.checked)}
                />
                <span>Remember my details on this phone<small>इस फोन पर मेरी जानकारी याद रखें</small></span>
              </label>

              <p className="privacy-note">
                <BadgeCheck size={22} aria-hidden="true" />
                <span>Your answers stay on this phone and are never sent to a government portal. We never ask for Aadhaar or bank-account details.<small>आपके जवाब इसी फोन पर रहते हैं, किसी सरकारी पोर्टल पर नहीं भेजे जाते। हम आधार या बैंक खाते की जानकारी नहीं माँगते।</small></span>
              </p>

              {profile && (
                <button className="clear-profile" type="button" onClick={clearRememberedDetails}>
                  Clear my details<small>मेरा विवरण मिटाएँ</small>
                </button>
              )}
              {profileNotice && <p className="profile-storage-status" role="status">{profileNotice}</p>}
            </form>
          )}

          {step === 3 && (
            <div className="wizard-step">
              {profileNotice && <p className="profile-storage-status" role="status">{profileNotice}</p>}
              {loading ? (
                <div className="eligibility-loading" role="status" aria-live="polite">
                  <LoaderCircle size={40} className="spin" aria-hidden="true" />
                  <strong>Checking which schemes fit you…</strong>
                  <span>आपके लिए योजनाएँ देखी जा रही हैं…</span>
                </div>
              ) : error ? (
                <div className="eligibility-error" role="status" aria-live="polite">
                  <CircleAlert size={30} aria-hidden="true" />
                  <strong>We could not finish the check.<small>जाँच पूरी नहीं हो सकी</small></strong>
                  <p>{error}<small>कृपया थोड़ी देर बाद फिर कोशिश करें।</small></p>
                  <button className="button button-outline" type="button" onClick={tryAgain}>
                    <RotateCcw size={20} aria-hidden="true" /><span>Retry<small>फिर से कोशिश करें</small></span>
                  </button>
                </div>
              ) : hasResults ? (
                <>
                  <p className="matches-intro">
                    <BadgeCheck size={26} aria-hidden="true" />
                    <span>
                      <strong>{result.eligible.length} schemes may fit you</strong>
                      <small>आपके लिए {result.eligible.length} योजनाएँ हो सकती हैं</small>
                    </span>
                  </p>

                  {result.eligible.length > 0 && (
                    <section className="eligibility-result-section" aria-labelledby="eligible-title">
                      <h3 id="eligible-title">Good news<small>अच्छी खबर</small></h3>
                      <div className="match-list">
                        {result.eligible.map((match) => <MatchCard match={match} key={match.id} />)}
                      </div>
                    </section>
                  )}

                  {result.ineligible.length > 0 && (
                    <section className="eligibility-result-section" aria-labelledby="ineligible-title">
                      <h3 id="ineligible-title">Why some schemes did not match<small>कुछ योजनाएँ क्यों नहीं मिलीं</small></h3>
                      <div className="match-list">
                        {result.ineligible.map(({ scheme, reasons }) => (
                          <IneligibleCard scheme={scheme} reasons={reasons} key={scheme.id} />
                        ))}
                      </div>
                    </section>
                  )}
                </>
              ) : (
                <div className="no-matches">
                  <HandCoins size={34} aria-hidden="true" />
                  <h3>Nothing matched this time<small>इस बार कोई योजना नहीं मिली</small></h3>
                  <p>Try a different group, or browse every scheme.<small>दूसरा समूह चुनें या सभी योजनाएँ देखें।</small></p>
                  <button className="button button-outline" type="button" onClick={() => setStep(1)}>
                    <span className="button__label">Change my answers<small>मेरे जवाब बदलें</small></span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="wizard-footer">
          {step === 1 && (
            <>
              <span className="wizard-footer__hint">No account needed<small>खाता ज़रूरी नहीं</small></span>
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
                <ArrowLeft size={20} aria-hidden="true" /><span>Back<small>वापस</small></span>
              </button>
              <button className="button button-primary" type="submit" form="eligibility-step-two">
                <span className="button__label">Show my schemes<small>मेरी योजनाएँ दिखाएँ</small></span>
                <ArrowRight size={22} aria-hidden="true" />
              </button>
            </>
          )}
          {step === 3 && !loading && !error && (
            <button className="button button-primary" type="button" onClick={onClose}>
              <span className="button__label">Done<small>हो गया</small></span>
              <Check size={22} aria-hidden="true" />
            </button>
          )}
          {step === 3 && (loading || error) && (
            <>
              <button className="wizard-back" type="button" disabled={loading} onClick={() => setStep(2)}>
                <ArrowLeft size={20} aria-hidden="true" /><span>Back<small>वापस</small></span>
              </button>
              <button className="button button-quiet" type="button" onClick={onClose}>Close<small>बंद करें</small></button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function MatchCard({ match }: { match: Scheme }) {
  const Icon = groupIcon(match.targetGroup);
  const applicationUrl = match.applyUrl ?? match.schemeUrl;
  return (
    <article className="match-card">
      <span className="match-card__icon" aria-hidden="true"><Icon size={26} strokeWidth={2} /></span>
      <div className="match-card__main">
        <span className="match-card__status"><Check size={16} /><span>May qualify<small>आप पात्र हो सकते हैं</small></span></span>
        <h3>{match.name}</h3>
        <SchemeStatusBadges scheme={match} />
        <p className="match-card__benefit">{formatAnnualBenefit(match.benefit)}</p>
        <SchemeFreshnessNote scheme={match} />
      </div>
      {applicationUrl ? (
        <a
          className="button button-primary"
          href={applicationUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Apply for ${match.name} on the official website`}
        >
          <span className="button__label">Apply on official portal<small>सरकारी वेबसाइट पर आवेदन करें</small></span>
        </a>
      ) : match.helpline ? (
        <a className="button button-outline" href={`tel:${match.helpline}`} aria-label={`Call helpline for ${match.name}: ${match.helpline}`}>
          <span className="button__label">Call helpline · {match.helpline}<small>हेल्पलाइन पर कॉल करें</small></span>
        </a>
      ) : (
        <div className="button button-outline" role="note" aria-disabled="true">
          <span className="button__label">Online application unavailable<small>ऑनलाइन आवेदन उपलब्ध नहीं है</small></span>
        </div>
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
        <span className="match-card__status match-card__status--muted"><span>Needs a closer look<small>थोड़ी और जाँच ज़रूरी है</small></span></span>
        <h3>{scheme.name}</h3>
        <SchemeStatusBadges scheme={scheme} />
        {reasons.length > 0 && (
          <ul className="ineligible-card__reasons">
            {reasons.map((reason, index) => <li key={`${scheme.id}-reason-${index}`}>{formatEligibilityCopy(reason)}</li>)}
          </ul>
        )}
      </div>
      <SchemeApplyActions scheme={scheme} />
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
