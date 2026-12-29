import { useMemo, useState } from 'react';
import { Check, Inbox, RotateCcw, X } from 'lucide-react';
import { useGovernmentFeed } from '../hooks/useGovernmentFeed';
import { useBookmarks } from '../lib/bookmarks';
import { SchemeCard } from '../components/SchemeCard';
import { AppLink } from '../lib/router';
import type { OpenEligibility } from '../types';

export function SavedPage({ onCheckEligibility }: { onCheckEligibility: OpenEligibility }) {
  const { ids, clear } = useBookmarks();
  const feed = useGovernmentFeed({ state: 'all', targetGroup: 'all', search: '' });
  const [confirming, setConfirming] = useState(false);

  const saved = useMemo(
    () => feed.schemes.items.filter((scheme) => ids.includes(scheme.id)),
    [feed.schemes.items, ids],
  );

  function handleClear() {
    clear();
    setConfirming(false);
  }

  return (
    <>
      <section className="page-hero" aria-labelledby="saved-title">
        <div className="container">
          <h1 id="saved-title">Saved schemes</h1>
          <p className="page-hero__sub">
            Schemes you bookmarked on this phone. They stay on your device — nothing is uploaded.
          </p>
          {ids.length > 0 && (
            <div className="saved-actions">
              {confirming ? (
                <div className="saved-confirm" role="alertdialog" aria-label="Confirm clearing saved schemes">
                  <span>Remove all saved schemes?</span>
                  <div className="saved-confirm__buttons">
                    <button className="button button-quiet" type="button" onClick={() => setConfirming(false)}>
                      <X size={18} aria-hidden="true" /> Keep them
                    </button>
                    <button className="button button-primary" type="button" onClick={handleClear}>
                      <Check size={18} aria-hidden="true" /> Clear all
                    </button>
                  </div>
                </div>
              ) : (
                <button className="button button-quiet" type="button" onClick={() => setConfirming(true)}>
                  <RotateCcw size={18} aria-hidden="true" />
                  Clear all saved
                </button>
              )}
            </div>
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
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  onCheckEligibility={onCheckEligibility}
                  anchorId={`scheme-${scheme.id}`}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state empty-state--saved">
              <Inbox size={34} aria-hidden="true" />
              <h3>No schemes saved yet</h3>
              <p>
                Open the{' '}
                <AppLink className="empty-state__link" to="/schemes">scheme explorer</AppLink>{' '}
                and tap “Save” on any scheme to keep it here.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
