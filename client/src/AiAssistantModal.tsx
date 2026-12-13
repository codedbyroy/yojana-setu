import { useEffect, useRef, useState, type FormEvent } from 'react';

type AssistResponse = {
  answerEn: string;
  answerHi: string;
  providerUsed: string | null;
  sources: { name: string; url: string }[];
};

export function AiAssistantModal({ isOpen, onClose, currentState, currentSector }: {
  isOpen: boolean;
  onClose: () => void;
  currentState?: string;
  currentSector?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [result, setResult] = useState<AssistResponse | null>(null);

  useEffect(() => {
    if (isOpen) dialog.current?.showModal();
    else dialog.current?.close();
  }, [isOpen]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!query.trim() || loading) return;
    setLoading(true);
    setResult(null);
    setError(false);
    try {
      const response = await fetch('/api/assist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query, state: currentState, sector: currentSector, lang }),
      });
      if (!response.ok) throw new Error('Assist failed');
      setResult(await response.json() as AssistResponse);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  const hindi = lang === 'hi';
  return (
    <dialog className="assistant" ref={dialog} onClose={onClose} aria-labelledby="assistant-title" lang={lang}>
      <div className="assistant-header">
        <h2 id="assistant-title">{hindi ? 'योजना सहायक' : 'Scheme assistant'}</h2>
        <button type="button" onClick={onClose}>{hindi ? 'बंद करें' : 'Close'}</button>
      </div>
      <button type="button" lang={hindi ? 'en' : 'hi'} onClick={() => setLang(hindi ? 'en' : 'hi')}>
        {hindi ? 'English' : 'हिंदी'}
      </button>
      <p id="assistant-help">
        {hindi
          ? 'योजना का नाम या विषय लिखें। मौजूदा फ़िल्टर लागू होंगे। आधार, आय, पता या दस्तावेज़ की जानकारी न दें।'
          : 'Enter a scheme name or topic. Your current filters apply. Leave out Aadhaar, income, addresses, and document details.'}
      </p>
      <form onSubmit={submit}>
        <label>
          {hindi ? 'योजना या विषय' : 'Scheme or topic'}
          <input value={query} onChange={(event) => setQuery(event.target.value)}
            maxLength={300} required aria-describedby="assistant-help" />
        </label>
        <button type="submit" disabled={loading || !query.trim()}>{hindi ? 'खोजें' : 'Find sources'}</button>
      </form>
      <p role="status">
        {loading && (hindi ? 'खोज जारी है…' : 'Searching…')}
        {error && (hindi ? 'खोज पूरी नहीं हुई। फिर से कोशिश करें।' : 'Search failed. Try again.')}
        {result && (hindi ? result.answerHi : result.answerEn)}
      </p>
      {result && result.sources.length > 0 && (
        <>
          <ul>
            {result.sources.map((source) => (
              <li key={source.url}><a lang="en" href={source.url} rel="noreferrer">{source.name}</a></li>
            ))}
          </ul>
          {result.providerUsed && <p>{hindi ? 'सूची का क्रम तय करने में एआई का उपयोग हुआ।' : 'AI helped order these results.'}</p>}
        </>
      )}
    </dialog>
  );
}
