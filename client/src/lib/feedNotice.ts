/**
 * Copy for the two catalogue feeds.
 *
 * Schemes and government updates load independently, so each one can fail on its own. These
 * helpers keep the warning honest: it always names the feed that failed, counts that feed's
 * rows, and calls them "schemes" or "updates" — never "example schemes" while showing updates.
 *
 * Pure and DOM-free so the data tests can import it directly.
 */

export type FeedKind = 'schemes' | 'rules';

export interface FeedNotice {
  title: string;
  body: string;
  hindi: string;
}

export function feedNoun(kind: FeedKind): 'schemes' | 'updates' {
  return kind === 'schemes' ? 'schemes' : 'updates';
}

export function feedTitle(kind: FeedKind): string {
  return kind === 'schemes' ? 'Schemes' : 'Government updates';
}

/** The feed on screen failed and is showing the small sample set. */
export function degradedNotice(kind: FeedKind, sampleCount: number): FeedNotice {
  const noun = feedNoun(kind);
  return {
    title: `${feedTitle(kind)} could not be loaded`,
    body: `Only ${sampleCount} example ${noun} are showing, not the complete list. Check your connection and try again.`,
    hindi:
      kind === 'schemes'
        ? 'पूरी योजना सूची लोड नहीं हो सकी — कुछ उदाहरण ही दिख रहे हैं।'
        : 'सरकारी अपडेट लोड नहीं हो सके — कुछ उदाहरण ही दिख रहे हैं।',
  };
}

/**
 * The other feed failed. The list on screen is complete, so this must not claim the visible
 * rows are examples.
 */
export function partialNotice(failed: FeedKind, showing: FeedKind): FeedNotice {
  const failedNoun = feedNoun(failed);
  const showingNoun = feedNoun(showing);
  return {
    title: `${feedTitle(failed)} could not be loaded`,
    body: `The ${showingNoun} below are complete; the ${failedNoun} tab is showing examples only.`,
    hindi:
      failed === 'schemes'
        ? 'योजनाएँ लोड नहीं हो सकीं — उस टैब पर कुछ उदाहरण ही हैं।'
        : 'सरकारी अपडेट लोड नहीं हो सके — उस टैब पर कुछ उदाहरण ही हैं।',
  };
}
