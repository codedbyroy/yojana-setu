import { useEffect, useState } from 'react';
import { SAMPLE_RULES, SAMPLE_SCHEMES } from '../data/catalog';
import { fetchCollection, normalizeRule, normalizeScheme, type FeedQuery } from '../lib/api';
import type { FeedSource, GovtRule, Scheme } from '../types';

interface FeedSlice<T> {
  items: T[];
  source: FeedSource;
  loading: boolean;
  error?: string;
}

interface GovernmentFeed {
  schemes: FeedSlice<Scheme>;
  rules: FeedSlice<GovtRule>;
}

const initialFeed = <T,>(items: T[]): FeedSlice<T> => ({
  items,
  source: 'preview',
  loading: true,
});

export function useGovernmentFeed(query: FeedQuery, retryKey = 0): GovernmentFeed {
  const [schemes, setSchemes] = useState<FeedSlice<Scheme>>(() => initialFeed(SAMPLE_SCHEMES));
  const [rules, setRules] = useState<FeedSlice<GovtRule>>(() => initialFeed(SAMPLE_RULES));

  useEffect(() => {
    const controller = new AbortController();
    setSchemes((current) => ({ ...current, loading: true, error: undefined }));
    setRules((current) => ({ ...current, loading: true, error: undefined }));

    const load = async () => {
      const [schemeResult, ruleResult] = await Promise.all([
        fetchCollection('/api/schemes', ['schemes', 'items', 'results', 'data'], normalizeScheme, query, controller.signal)
          .then((items) => ({ items, source: 'live' as const }))
          .catch(() => ({
            items: SAMPLE_SCHEMES,
            source: 'preview' as const,
            error: 'The scheme list could not be loaded. Try again or check your connection.',
          })),
        fetchCollection('/api/rules', ['rules', 'items', 'results', 'data'], normalizeRule, query, controller.signal)
          .then((items) => ({ items, source: 'live' as const }))
          .catch(() => ({
            items: SAMPLE_RULES,
            source: 'preview' as const,
            error: 'Government updates could not be loaded. Try again or check your connection.',
          })),
      ]);

      if (controller.signal.aborted) return;
      setSchemes({ ...schemeResult, loading: false });
      setRules({ ...ruleResult, loading: false });
    };

    void load();
    return () => controller.abort();
  }, [query.state, query.targetGroup, query.search, retryKey]);

  return { schemes, rules };
}
