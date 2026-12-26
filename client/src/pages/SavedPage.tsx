import { useMemo } from 'react';
import { Inbox, RotateCcw } from 'lucide-react';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import { useBookmarks } from '../lib/bookmarks';
import { SchemeCard } from '../components/SchemeCard';
import { AppLink } from '../lib/router';
import type { OpenEligibility } from '../types';

export function SavedPage({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  const { ids, clear } = useBookmarks();
  const feed = useGovernmentFeed({ state: 'all', targetGroup: 'all', search: '' });

  const saved = useMemo(
    () => feed.schemes.items.filter((scheme) => ids.includes(scheme.id)),
    [feed.schemes.items, ids],
  );

  return (
    <>
      <section className="page-hero" aria-labelledby="saved-title">
        <div className="container">
          <h1 id="saved-title">Saved schemes</h1>
          <p className="page-hero__sub">
            schemes you bookmarked on this phone. They stay on your device — nothing is uploaded.
          </p>
          {ids.length > 0 && (
            <button className="button button-quiet" type="button" onClick={clear}>
              <RotateCcw size={18} aria-hidden="true" />
              Clear all saved
            </button>
          )}
        </div>
      </section>

      <section className="saved-section" aria-labelledby="saved-section-title">
        <div className="container">
          <h2 id="saved-section-title" className="section-title">
            {saved.length} {saved.length === 1 ? 'saved scheme' : 'saved schemes'}
          </h2>

          {saved.length > 0 ? (
            <div className="schemes-grid">
              {saved.map((scheme) => (
                <SchemeCard key={scheme.id} scheme={scheme} onCheckEligibility={onCheckEligibility} />
              ))}
            </div>
          ) : (
            <div className="empty empty--saved">
              <Inbox size={34} aria-hidden="true" />
              <p>No schemes saved yet.</p>
              <p className="empty__hint">
                Open the <AppLink to="/schemes">scheme explorer</AppLink> and tap “Save” on any scheme to keep it here.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
