import { useEffect, useRef, useState, type Ref } from 'react';
import { schemes, sectors, states } from './schemes';
import { AiAssistantModal } from './AiAssistantModal';
import { Bot } from 'lucide-react';

type Filters = {
  state: keyof typeof states;
  sector: keyof typeof sectors;
};

const defaultFilters: Filters = { state: 'all', sector: 'all' };

function isOption<Options extends Record<string, string>>(
  value: string | null,
  options: Options,
): value is keyof Options & string {
  return value !== null && Object.hasOwn(options, value);
}

function readFilters(): Filters {
  const query = new URLSearchParams(window.location.search);
  const state = query.get('state');
  const sector = query.get('sector');

  return {
    state: isOption(state, states) ? state : defaultFilters.state,
    sector: isOption(sector, sectors) ? sector : defaultFilters.sector,
  };
}

function Picker<Option extends string>({
  label,
  options,
  value,
  onSelect,
  allButtonRef,
}: {
  label: string;
  options: Record<Option, string>;
  value: Option;
  onSelect: (option: Option) => void;
  allButtonRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <fieldset className="picker">
      <legend>{label}</legend>
      <div className="choices">
        {(Object.keys(options) as Option[]).map((option) => (
          <button
            key={option}
            type="button"
            ref={option === 'all' ? allButtonRef : undefined}
            aria-pressed={value === option}
            onClick={() => onSelect(option)}
          >
            {options[option]}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function App() {
  const [filters, setFilters] = useState(readFilters);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const allStatesButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const restore = () => setFilters(readFilters());
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, []);

  function select(next: Filters) {
    const url = new URL(window.location.href);

    for (const key of ['state', 'sector'] as const) {
      if (next[key] === defaultFilters[key]) {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, next[key]);
      }
    }

    if (url.href !== window.location.href) {
      try {
        window.history.pushState(null, '', url);
      } catch {
        // Browsers can rate-limit history updates. Keep the filters responsive.
      }
    }
    setFilters(next);
  }

  function clearFilters() {
    select(defaultFilters);
    allStatesButtonRef.current?.focus();
  }

  const matches = schemes.filter(
    (scheme) =>
      (filters.state === 'all' || scheme.state === filters.state) &&
      (filters.sector === 'all' || scheme.sector === filters.sector),
  );

  return (
    <>
      <header className="site-header">
        <div className="frame brand flex items-center justify-between w-full">
          <span>YojanaSetu</span>
          <button
            type="button"
            onClick={() => setIsAiOpen(true)}
            className="flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 px-3.5 py-1.5 text-xs font-bold text-amber-400 hover:bg-amber-500/20 transition cursor-pointer"
          >
            <Bot className="h-4 w-4" /> AI Advisor
          </button>
        </div>
      </header>
      <main className="frame">
        <h1>Find government schemes</h1>
        <div className="filters" aria-label="Filter schemes" role="group">
          <Picker
            label="State"
            options={states}
            value={filters.state}
            onSelect={(state) => select({ ...filters, state })}
            allButtonRef={allStatesButtonRef}
          />
          <Picker
            label="Sector"
            options={sectors}
            value={filters.sector}
            onSelect={(sector) => select({ ...filters, sector })}
          />
        </div>
        <section className="results" aria-labelledby="match-count">
          <div className="results-header">
            <h2 id="match-count">
              <span role="status">
                {matches.length} {matches.length === 1 ? 'match' : 'matches'}
              </span>
            </h2>
            {(filters.state !== 'all' || filters.sector !== 'all') && (
              <button className="reset" type="button" onClick={clearFilters}>
                Clear filters
              </button>
            )}
          </div>
          {matches.length > 0 ? (
            <ul className="schemes">
              {matches.map((scheme) => (
                <li className="scheme" key={scheme.name}>
                  <p className="scheme-meta">
                    {states[scheme.state]} · {sectors[scheme.sector]}
                  </p>
                  <h3>
                    <a href={scheme.url}>{scheme.name}</a>
                  </h3>
                  <p>{scheme.summary}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">No schemes in this catalog match these filters. Try another state or sector.</p>
          )}
        </section>
      </main>
      <AiAssistantModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        currentState={filters.state}
        currentSector={filters.sector}
      />
    </>
  );
}
