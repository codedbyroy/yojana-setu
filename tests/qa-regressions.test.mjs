import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

const css = read('client/src/styles.css');
const explore = read('client/src/components/ExploreSection.tsx');
const wizard = read('client/src/components/EligibilityWizard.tsx');
const card = read('client/src/components/SchemeCard.tsx');
const router = read('client/src/lib/router.tsx');

test('grid columns can shrink below their preferred width on a 320px phone', () => {
  const minmax = [...css.matchAll(/grid-template-columns:[^;]*?(minmax\([^)]*\)[^;]*);/g)].map((m) => m[1]);
  assert.ok(minmax.length >= 4, 'expected the responsive grids to still exist');

  // A bare `minmax(20rem, 1fr)` forces a 360px column; the minimum has to be capped.
  const rigid = minmax.filter((value) => {
    const minimum = value.match(/minmax\(([^,]+),/)?.[1].trim() ?? '';
    if (minimum.startsWith('min(100%') || minimum === '0') return false;
    const rem = Number.parseFloat(minimum);
    return Number.isFinite(rem) && rem >= 12;
  });
  assert.deepEqual(rigid, [], `these grids force a column wider than a phone: ${rigid.join(' | ')}`);
  assert.match(css, /\.how-steps \{ grid-template-columns: 1fr; \}/, 'how-it-works must stack on a phone');
});

test('the state filter cannot widen the page', () => {
  assert.match(css, /\.filter-row > \* \{ min-width: 0; max-width: 100%; \}/);
  assert.match(css, /\.state-select \{[^}]*min-width: 0; max-width: 100%;/s);
  assert.match(css, /\.state-select select \{[^}]*width: 100%; min-width: 0;/s);
  assert.match(css, /\.match-card__main \{[^}]*min-width: 0;/s);
});

test('phone users keep the text-size control and a labelled theme button', () => {
  assert.doesNotMatch(css, /\.text-size \{ display: none; \}/);
  assert.match(css, /@media \(max-width: 520px\)[\s\S]{0,600}\.text-size \{ gap: 0\.1rem;/);
  // At most the Hindi sub-label is dropped; the "Dark"/"Light" word stays visible.
  assert.match(css, /@media \(max-width: 720px\)[\s\S]{0,200}\.theme-toggle__copy small \{ display: none; \}/);
  assert.doesNotMatch(css, /\.theme-toggle__copy \{ display: none; \}/);
});

test('the All-India toggle only appears for a specific state and is reset', () => {
  assert.match(explore, /const showNationalToggle = state !== 'all' && state !== 'national';/);
  assert.match(explore, /\{showNationalToggle && \(/);
  const clear = explore.slice(explore.indexOf('function clearFilters'), explore.indexOf('function clearFilters') + 300);
  assert.match(clear, /setIncludeNational\(true\)/, 'Clear filters must reset the All-India toggle');
});

test('a failed catalogue load is disclosed, not hidden', () => {
  assert.match(explore, /degraded && !activeFeed\.loading/);
  assert.match(explore, /example schemes/);
  assert.match(explore, /feed\.reload/);
  assert.match(read('client/src/hooks/useGovernmentFeed.ts'), /degraded: true/);
});

test('eligibility results show the conditions, documents and how to apply', () => {
  assert.match(wizard, /Check these before you apply/);
  assert.match(wizard, /match\.eligibility/);
  assert.match(wizard, /Documents you will need/);
  assert.match(wizard, /How to apply:/);
  assert.match(wizard, /applyAction\(match\)/);
  assert.match(wizard, /<details className="ineligible-details">/, 'the ineligible list must be collapsed');
  assert.doesNotMatch(wizard, /May qualify/, 'the card must not claim eligibility the app cannot check');
  assert.match(wizard, /possible matches/);
});

test('scheme cards describe the destination honestly and show instructions', () => {
  assert.match(card, /const action = applyAction\(scheme\);/);
  assert.match(card, /\{action\.label\}/);
  assert.match(card, /How to apply:/);
  assert.doesNotMatch(card, /Official website/);
});

test('client-side navigation honours a hash instead of jumping to the top', () => {
  assert.match(router, /function scrollToHash/);
  assert.match(router, /scrollIntoView/);
  assert.match(router, /requestAnimationFrame/);
});

test('the copy does not promise fewer questions than the wizard asks', () => {
  assert.doesNotMatch(read('client/src/pages/NationalHub.tsx'), /three easy questions/i);
  assert.doesNotMatch(read('client/src/components/HowItWorks.tsx'), /Answer 3 questions/);
  assert.match(read('client/src/pages/NationalHub.tsx'), /four quick questions/i);
});

test('the search box advertises both scripts', () => {
  assert.match(explore, /placeholder="Search: kisan, pension, किसान"/);
});
