import { useEffect, useRef, useState } from 'react';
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
import { postEligibility } from '../lib/api';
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
  const [targetGroup, setTargetGroup] = useState<TargetGroup | ''>('');
  const [age, setAge] = useState('');
  const [income, setIncome] = useState('');
  const [occupation, setOccupation] = useState<Occupation | ''>('');
  const [gender, setGender] = useState<Gender | ''>('');
  const [result, setResult] = useState<EligibilityResult>(EMPTY_RESULT);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestController = useRef<AbortController | null>(null);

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
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, loading, onClose]);

  if (!open) return null;

  const ageNumber = Number(age);
  const incomeNumber = Number(income);
  const stepOneValid = Boolean(stateCode && targetGroup);
  const stepTwoValid = age.trim() !== '' && Number.isInteger(ageNumber) && ageNumber >= 0 && ageNumber <= 150
    && income.trim() !== '' && Number.isFinite(incomeNumber) && incomeNumber >= 0;
  const stateName = stateCode ? stateLabel(stateCode) : '';
  const groupName = targetGroup ? TARGET_GROUPS.find((group) => group.id === targetGroup)?.label ?? targetGroup : '';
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
        const message = requestError instanceof Error ? requestError.message : '';
        setError(message || 'We could not reach the eligibility service. Please try again in a moment.');
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  function tryAgain() {
    setStep(2);
    setError('');
  }

  return (
    <div className="wizard-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="wizard-modal" role="dialog" aria-modal="true" aria-labelledby="wizard-title" aria-describedby="wizard-description">
        <div className="wizard-modal__topline" />
        <div className="wizard-modal__header">
          <div>
            <div className="wizard-kicker"><span className="wizard-kicker__symbol">Y</span>PERSONAL ELIGIBILITY CHECK</div>
            <h2 id="wizard-title">{step === 1 ? 'Let’s find what fits' : step === 2 ? 'A few details, then we check' : loading ? 'Finding your matches' : error ? 'One small hiccup' : 'Your next steps'}</h2>
            <p id="wizard-description">
              {step === 1 && 'A few details help us point you in the right direction.'}
              {step === 2 && 'Share only what is needed to check common eligibility criteria.'}
              {step === 3 && (loading ? 'We are checking the information you shared.' : error ? 'Your details are saved here. Try the check again when the service is available.' : 'Use these results as a starting point, then confirm the official guidelines.')}
            </p>
          </div>
          <button className="wizard-close" type="button" onClick={onClose} aria-label="Close eligibility check">
            <X size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="wizard-progress" aria-label={`Step ${step} of 3`}>
          {[1, 2, 3].map((number) => (
            <div className={`wizard-progress__step${step >= number ? ' is-active' : ''}${step > number ? ' is-complete' : ''}`} key={number}>
              <span className="wizard-progress__number">{step > number ? <Check size={13} /> : `0${number}`}</span>
              <span className="wizard-progress__label">{number === 1 ? 'Your community' : number === 2 ? 'A little more' : 'Your matches'}</span>
            </div>
          ))}
          <div className="wizard-progress__track"><span style={{ width: `${((step - 1) / 2) * 100}%` }} /></div>
        </div>

        <div className="wizard-body">
          {step === 1 && (
            <div className="wizard-step">
              <div className="wizard-question-block">
                <div className="wizard-question-heading">
                  <span className="wizard-question-index">01</span>
                  <div><h3>Where do you live?</h3><p>Choose a state or national schemes to see relevant programmes.</p></div>
                </div>
                <div className="wizard-state-grid">
                  <button
                    className={`wizard-state-option${stateCode === 'national' ? ' is-selected' : ''}`}
                    type="button"
                    onClick={() => setStateCode('national')}
                    aria-pressed={stateCode === 'national'}
                  >
                    <span className="wizard-state-option__initials">IN</span>
                    <span className="wizard-state-option__name">Across India</span>
                    <span className="wizard-option-check"><Check size={12} /></span>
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
                      <span className="wizard-state-option__name">{option.name}</span>
                      <span className="wizard-option-check"><Check size={12} /></span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="wizard-question-block wizard-question-block--last">
                <div className="wizard-question-heading">
                  <span className="wizard-question-index">02</span>
                  <div><h3>Which best describes you?</h3><p>Choose the group most relevant to your search.</p></div>
                </div>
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
                        <span className="wizard-group-option__icon"><Icon size={18} strokeWidth={1.7} /></span>
                        <span>{group.label}</span>
                        <span className="wizard-option-check"><Check size={12} /></span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="wizard-step wizard-step--details">
              <div className="profile-recap">
                <span className="profile-recap__icon"><MapPin size={16} /></span>
                <span>Checking options for <strong>{groupName}</strong> in <strong>{stateName}</strong></span>
                <button type="button" onClick={() => setStep(1)}>Edit</button>
              </div>
              <div className="wizard-question-heading wizard-question-heading--details">
                <span className="wizard-question-index">03</span>
                <div><h3>A little more about you</h3><p>Age and income are required. Occupation and gender are optional.</p></div>
              </div>
              <div className="details-fields">
                <label className="form-field">
                  <span>Age <span className="required-star">*</span></span>
                  <div className="form-input-wrap"><input type="number" min="0" max="150" inputMode="numeric" value={age} onChange={(event) => setAge(event.target.value)} placeholder="e.g. 30" /><span className="field-suffix">years</span></div>
                  <small>Enter your age in completed years.</small>
                </label>
                <label className="form-field">
                  <span>Annual household income <span className="required-star">*</span></span>
                  <div className="form-input-wrap form-input-wrap--rupee"><span className="field-prefix">₹</span><input type="number" min="0" step="1000" inputMode="numeric" value={income} onChange={(event) => setIncome(event.target.value)} placeholder="e.g. 200000" /></div>
                  <small>Before tax, in Indian rupees.</small>
                </label>
                <label className="form-field">
                  <span>Occupation <span className="optional-label">Optional</span></span>
                  <span className="select-control">
                    <select value={occupation} onChange={(event) => setOccupation(event.target.value as Occupation | '')}>
                      <option value="">Choose occupation</option>
                      {OCCUPATIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                    </select>
                    <span className="select-chevron" aria-hidden="true">⌄</span>
                  </span>
                  <small>Helps check occupation-specific criteria.</small>
                </label>
                <label className="form-field">
                  <span>Gender <span className="optional-label">Optional</span></span>
                  <span className="select-control">
                    <select value={gender} onChange={(event) => setGender(event.target.value as Gender | '')}>
                      <option value="">Choose gender</option>
                      {GENDERS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                    </select>
                    <span className="select-chevron" aria-hidden="true">⌄</span>
                  </span>
                  <small>Only used for criteria that specify gender.</small>
                </label>
              </div>
              <div className="privacy-note"><BadgeCheck size={16} aria-hidden="true" /><span>We only use these details to check scheme criteria. Do not share Aadhaar, bank or other sensitive IDs here.</span></div>
              {!stepTwoValid && (age || income) && (
                <p className="field-validation" role="status">Enter a whole-number age (0–150) and a non-negative annual income.</p>
              )}
            </div>
          )}

          {step === 3 && (
            <div className="wizard-step wizard-step--results">
              {loading ? (
                <div className="eligibility-loading" role="status" aria-live="polite">
                  <div className="eligibility-loading__mark"><LoaderCircle size={27} /></div>
                  <strong>Checking scheme criteria</strong>
                  <span>Matching {groupName.toLowerCase()} support in {stateName}…</span>
                  <div className="loading-bar"><span /></div>
                </div>
              ) : error ? (
                <div className="eligibility-error" role="alert">
                  <span className="eligibility-error__icon"><CircleAlert size={21} /></span>
                  <div><strong>We could not finish your check.</strong><p>{error}</p></div>
                  <button className="button button-outline" type="button" onClick={tryAgain}><RotateCcw size={15} /> Try again</button>
                </div>
              ) : hasResults ? (
                <>
                  <div className="matches-intro">
                    <div className="matches-intro__icon"><BadgeCheck size={19} /></div>
                    <div><strong>{result.eligible.length} possible {result.eligible.length === 1 ? 'match' : 'matches'}</strong><span>{result.ineligible.length} other {result.ineligible.length === 1 ? 'scheme needs' : 'schemes need'} a closer look at their criteria.</span></div>
                  </div>
                  {result.eligible.length > 0 && (
                    <section className="eligibility-result-section" aria-labelledby="eligible-title">
                      <h3 id="eligible-title">Potential matches</h3>
                      <div className="match-list">
                        {result.eligible.map((match) => <MatchCard match={match} key={match.id} />)}
                      </div>
                    </section>
                  )}
                  {result.ineligible.length > 0 && (
                    <section className="eligibility-result-section eligibility-result-section--ineligible" aria-labelledby="ineligible-title">
                      <h3 id="ineligible-title">Other schemes and why they did not match</h3>
                      <div className="match-list">
                        {result.ineligible.map(({ scheme, reasons }) => <IneligibleCard scheme={scheme} reasons={reasons} key={scheme.id} />)}
                      </div>
                    </section>
                  )}
                </>
              ) : (
                <div className="no-matches">
                  <span className="no-matches__icon"><HandCoins size={23} /></span>
                  <h3>No schemes came back this time</h3>
                  <p>This check did not find schemes for the details shared. Try another target group or explore the full feed.</p>
                  <button className="button button-outline" type="button" onClick={() => setStep(1)}>Change my answers <ArrowRight size={15} /></button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="wizard-footer">
          {step === 1 && (
            <>
              <span className="wizard-footer__hint">No account needed <span>·</span> Takes about a minute</span>
              <button className="button button-primary" type="button" disabled={!stepOneValid} onClick={() => setStep(2)}>Continue <ArrowRight size={16} /></button>
            </>
          )}
          {step === 2 && (
            <>
              <button className="wizard-back" type="button" onClick={() => setStep(1)}><ArrowLeft size={15} /> Back</button>
              <button className="button button-primary" type="button" disabled={!stepTwoValid} onClick={findMatches}>Find my schemes <ArrowRight size={16} /></button>
            </>
          )}
          {step === 3 && !loading && !error && (
            <>
              <span className="wizard-footer__hint">Your answers are not saved to an account.</span>
              <button className="button button-primary" type="button" onClick={onClose}>Done <Check size={16} /></button>
            </>
          )}
          {step === 3 && (loading || error) && (
            <>
              <button className="wizard-back" type="button" disabled={loading} onClick={() => setStep(2)}><ArrowLeft size={15} /> Back</button>
              <button className="button button-quiet" type="button" onClick={onClose}>Close</button>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function MatchCard({ match }: { match: Scheme }) {
  const Icon = groupIcon(match.targetGroup);
  return (
    <article className="match-card">
      <span className="match-card__icon"><Icon size={18} strokeWidth={1.8} /></span>
      <div className="match-card__main">
        <div className="match-card__eyebrow"><span>{match.targetGroup}</span><span className="match-card__status"><span />Potential match</span></div>
        <h3>{match.name}</h3>
        <p>{match.description}</p>
        <div className="match-card__meta"><MapPin size={13} />{stateLabel(match.stateCode)}<span>·</span>{match.benefit}</div>
      </div>
      {match.officialUrl && <a href={match.officialUrl} target="_blank" rel="noreferrer" className="match-card__link" aria-label={`View official information for ${match.name}`}><ArrowRight size={16} /></a>}
    </article>
  );
}

function IneligibleCard({ scheme, reasons }: { scheme: Scheme; reasons: string[] }) {
  const Icon = groupIcon(scheme.targetGroup);
  return (
    <article className="match-card ineligible-card">
      <span className="match-card__icon"><Icon size={18} strokeWidth={1.8} /></span>
      <div className="match-card__main">
        <div className="match-card__eyebrow"><span>{scheme.targetGroup}</span><span className="ineligible-card__status">Review required</span></div>
        <h3>{scheme.name}</h3>
        <p>{scheme.description}</p>
        {reasons.length > 0 && <ul className="ineligible-card__reasons">{reasons.map((reason, index) => <li key={`${scheme.id}-reason-${index}`}>{reason}</li>)}</ul>}
        <div className="match-card__meta"><MapPin size={13} />{stateLabel(scheme.stateCode)}<span>·</span>{scheme.benefit}</div>
      </div>
      {scheme.officialUrl && <a href={scheme.officialUrl} target="_blank" rel="noreferrer" className="match-card__link" aria-label={`View official information for ${scheme.name}`}><ArrowRight size={16} /></a>}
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
