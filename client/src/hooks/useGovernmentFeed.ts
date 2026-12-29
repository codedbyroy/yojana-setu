import { useCallback, useEffect, useState } from 'react';
import { SAMPLE_RULES, SAMPLE_SCHEMES } from '../data/catalog';
import { HAS_API, fetchCollection, normalizeRule, normalizeScheme, type FeedQuery } from '../lib/api';
import type { FeedSource, GovtRule, Scheme } from '../types';

interface FeedSlice<T> {
  items: T[];
  source: FeedSource;
  loading: boolean;
  /** True when the real catalogue could not be read and the small sample set is showing. */
  degraded: boolean;
}

interface GovernmentFeed {
  schemes: FeedSlice<Scheme>;
  rules: FeedSlice<GovtRule>;
  reload: () => void;
}

const initialFeed = <T,>(items: T[]): FeedSlice<T> => ({
  items,
  source: 'preview',
  loading: true,
  degraded: false,
});

const isAbort = (error: unknown): boolean => error instanceof DOMException && error.name === 'AbortError';

export function useGovernmentFeed(query: FeedQuery): GovernmentFeed {
  const [schemes, setSchemes] = useState<FeedSlice<Scheme>>(() => initialFeed(SAMPLE_SCHEMES));
  const [rules, setRules] = useState<FeedSlice<GovtRule>>(() => initialFeed(SAMPLE_RULES));
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setSchemes((current) => ({ ...current, loading: true }));
    setRules((current) => ({ ...current, loading: true }));

    const load = async () => {
      // On a static deployment (no API base URL) the bundled snapshot is the source
      // of truth, so it is never treated as a degraded fallback.
      const source: FeedSource = HAS_API ? 'live' : 'static';
      const [schemeResult, ruleResult] = await Promise.all([
        fetchCollection('/api/schemes', ['schemes', 'items', 'results', 'data'], normalizeScheme, query, controller.signal)
          .then((items) => ({ items, source, degraded: false }))
          .catch((error: unknown) => {
            if (isAbort(error)) throw error;
            return { items: SAMPLE_SCHEMES, source: 'preview' as const, degraded: true };
          }),
        fetchCollection('/api/rules', ['rules', 'items', 'results', 'data'], normalizeRule, query, controller.signal)
          .then((items) => ({ items, source, degraded: false }))
          .catch((error: unknown) => {
            if (isAbort(error)) throw error;
            return { items: SAMPLE_RULES, source: 'preview' as const, degraded: true };
          }),
      ]);

      if (controller.signal.aborted) return;
      setSchemes({ ...schemeResult, loading: false });
      setRules({ ...ruleResult, loading: false });
    };

    void load().catch(() => {
      /* aborted on unmount or filter change */
    });
    return () => controller.abort();
  }, [query.state, query.targetGroup, query.search, reloadKey]);

  return { schemes, rules, reload };
}
