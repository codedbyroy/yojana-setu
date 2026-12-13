import { useState, type FormEvent } from 'react';
import { checkCriteria, type Answer, type Scheme } from './schemes';

const outcomes = {
  unverified: 'We cannot check eligibility from the criteria available here. Check the official source for current rules.',
  incomplete: 'We cannot tell from these answers. Check the official criteria before applying.',
  'criterion-not-met': 'At least one published condition appears unmet. If you are unsure, confirm with the scheme office.',
  'criteria-met': 'Your answers appear to meet these published conditions. The scheme office verifies eligibility and documents.',
};

export function SchemeDetails({ scheme }: { scheme: Scheme }) {
  const [outcome, setOutcome] = useState<keyof typeof outcomes>();
  const criteriaAvailable = checkCriteria(scheme.eligibility, []) !== 'unverified';
  const criteria = scheme.eligibility?.criteria ?? [];

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const answers = criteria.map((_, index): Answer => {
      const value = form.get(String(index));
      return value === 'yes' || value === 'no' ? value : 'unsure';
    });
    setOutcome(checkCriteria(scheme.eligibility, answers));
  }

  return (
    <details className="scheme-details">
      <summary>Eligibility and how to apply<span className="sr-only"> for {scheme.name}</span></summary>
      {criteriaAvailable ? (
        <>
          <p>Check the published conditions using the answers below. This check stays on this page.</p>
          <form onSubmit={check} onChange={() => setOutcome(undefined)}>
            {criteria.map((criterion, index) => (
              <label key={criterion}>
                {criterion}
                <select name={String(index)} defaultValue="unsure">
                  <option value="unsure">Not sure</option>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </label>
            ))}
            <button type="submit">Check my answers</button>
          </form>
          <p role="status">{outcome && outcomes[outcome]}</p>
          <p>Criteria reviewed on <time dateTime={scheme.eligibility?.reviewedOn}>{scheme.eligibility?.reviewedOn}</time>.</p>
        </>
      ) : <p>{outcomes.unverified}</p>}
      {scheme.applicationNote && <p>{scheme.applicationNote}</p>}
      <a href={scheme.url} rel="noreferrer">
        {scheme.applicationUrl === scheme.url ? 'Official criteria and application options' : 'Open official scheme source'}
      </a>
      {scheme.relatedSource && <a href={scheme.relatedSource.url} rel="noreferrer">{scheme.relatedSource.title}</a>}
      {scheme.applicationUrl && scheme.applicationUrl !== scheme.url &&
        <a href={scheme.applicationUrl} rel="noreferrer">Open official application page</a>}
    </details>
  );
}
