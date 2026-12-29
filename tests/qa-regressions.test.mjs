import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { degradedNotice, partialNotice } from '../client/src/lib/feedNotice.ts';
import { preferredCopy } from '../client/src/lib/schemeText.ts';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');

const css = read('client/src/styles.css');
const explore = read('client/src/components/ExploreSection.tsx');
const wizard = read('client/src/components/EligibilityWizard.tsx');
const card = read('client/src/components/SchemeCard.tsx');
const router = read('client/src/lib/router.tsx');
const header = read('client/src/components/AppHeader.tsx');
const api = read('client/src/lib/api.ts');
const nationalHub = read('client/src/pages/NationalHub.tsx');
const howItWorks = read('client/src/components/HowItWorks.tsx');
const schemes = JSON.parse(read('data/schemes.json'));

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
  assert.match(css, /@media \(max-width: 520px\)[\s\S]{0,900}\.text-size \{ gap: 0; padding: 0\.1rem 0\.15rem; \}/);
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
  assert.match(explore, /activeNotice && !activeFeed\.loading/);
  assert.match(explore, /activeNotice\.title/);
  assert.match(explore, /feed\.reload/);
  assert.match(read('client/src/hooks/useGovernmentFeed.ts'), /degraded: true/);
});

test('eligibility catalogues include the translated mission schemes and Karnataka student option', () => {
  const byId = new Map(schemes.map((scheme) => [scheme.id, scheme]));
  for (const id of ['national-matru-vandana', 'national-ujjwala']) {
    assert.ok(byId.has(id), `${id} is missing from the static snapshot`);
    assert.ok(byId.get(id).nameHi, `${id} must have a Hindi name`);
    assert.ok(byId.get(id).benefitHi, `${id} must have a Hindi benefit`);
    assert.ok(byId.get(id).eligibilityHi?.length, `${id} must have Hindi conditions`);
    assert.ok(byId.get(id).howToApplyHi, `${id} must have Hindi application guidance`);
  }
  assert.equal(byId.get('ka-yuvanidhi')?.requiresGraduate, true);
  assert.ok(byId.get('ka-yuvanidhi')?.eligibilityHi?.length);

  for (const id of ['up-post-matric-scholarship', 'pm-kisan', 'maharashtra-vayoshri', 'ka-sc-post-matric-scholarship']) {
    const scheme = byId.get(id);
    assert.ok(scheme, `${id} is missing from the snapshot`);
    assert.ok(scheme.descriptionHi?.trim(), `${id} needs a Hindi description`);
    assert.ok(scheme.benefitHi?.trim(), `${id} needs a Hindi benefit`);
    assert.ok(scheme.howToApplyHi?.trim(), `${id} needs Hindi application guidance`);
    assert.equal(scheme.eligibilityHi?.length, scheme.eligibility.length, `${id} conditions need Hindi counterparts`);
    assert.equal(scheme.documentsHi?.length, scheme.documents.length, `${id} documents need Hindi counterparts`);
    assert.match(scheme.descriptionHi, /[\u0900-\u097F]/);
    assert.match(scheme.benefitHi, /[\u0900-\u097F]/);
  }
  assert.equal(byId.get('ka-sc-post-matric-scholarship')?.stateCode, 'karnataka');
  assert.equal(byId.get('ka-sc-post-matric-scholarship')?.targetGroup, 'students');
  assert.equal(byId.get('ka-sc-post-matric-scholarship')?.maxAnnualIncomeInr, 250000);
});

test('Hindi card copy clearly falls back to English when a Hindi benefit is missing', () => {
  const scheme = { name: 'English scheme name', nameHi: 'हिन्दी योजना', benefit: 'English benefit', benefitHi: '' };
  const name = preferredCopy('hi', scheme.name, scheme.nameHi);
  const benefit = preferredCopy('hi', scheme.benefit, scheme.benefitHi);
  assert.equal(name.text, 'हिन्दी योजना');
  assert.equal(name.lang, 'hi');
  assert.equal(benefit.text, 'English benefit');
  assert.equal(benefit.lang, 'en');
  assert.equal(benefit.fallback, true);
  assert.match(wizard, /Hindi benefit unavailable/);
  assert.match(wizard, /हिन्दी लाभ उपलब्ध नहीं/);
  assert.match(wizard, /benefitCopy\.fallback/);
  assert.match(wizard, /Hindi benefit unavailable/);
  const matchCard = wizard.slice(wizard.indexOf('function MatchCard'), wizard.indexOf('function groupIcon'));
  assert.doesNotMatch(matchCard, /<p>\{match\.benefit\}<\/p>/, 'expanded details must not repeat the collapsed benefit');
});

test('UP farmer accident and Rashtriya Vayoshri benefits have Hindi copy in each shipped catalogue', () => {
  const ids = ['up-kisan-durghatna', 'rashtriya-vayoshri-yojana'];
  for (const file of ['data/schemes.json', 'client/public/data/schemes.json']) {
    const records = new Map(JSON.parse(read(file)).map((scheme) => [scheme.id, scheme]));
    for (const id of ids) assert.match(records.get(id)?.benefitHi ?? '', /[\u0900-\u097F]/, `${id} must have Hindi benefit in ${file}`);
  }
});

test('result cards show why a scheme may fit and progressively disclose checks', () => {
  assert.match(wizard, /match\.eligibility/);
  assert.match(wizard, /match\.documents/);
  assert.match(wizard, /match\.howToApply/);
  assert.match(wizard, /match\.eligibilityHi/);
  assert.match(wizard, /match\.documentsHi/);
  assert.match(wizard, /match\.howToApplyHi/);
  assert.match(wizard, /<details className="match-card__details">/);
  assert.match(wizard, /Why it may fit/);
  assert.match(wizard, /OFFICIAL NEXT STEP/);
  assert.match(wizard, /<details className="ineligible-details">/, 'the ineligible reasons stay collapsed');
  assert.doesNotMatch(wizard, /May qualify/, 'the card must not claim eligibility the app cannot check');
  assert.match(wizard, /possible matches/);
});

test('the results pane is glanceable on 360px and 390px phones, with details on demand', () => {
  assert.match(css, /\.match-card--scan \{ display: block;[^}]*padding: 0\.75rem/);
  assert.match(css, /\.match-card__why \{ display: flex; flex-direction: column/);
  assert.match(css, /\.match-card__next-step \{ display: flex; align-items: center/);
  assert.match(css, /@media \(max-width: 600px\)[\s\S]*?\.match-list \{ grid-template-columns: 1fr;/);
  assert.match(css, /@media \(max-width: 360px\)[\s\S]*?\.quick-group-option/);
  assert.match(wizard, /role="group" aria-label="Preferred language/);
  assert.match(wizard, /result\.eligible\.slice\(0, 2\)/);
  assert.match(wizard, /See \$\{result\.eligible\.length - 2\} more possible matches/);
  const matchCard = wizard.slice(wizard.indexOf('function MatchCard'), wizard.indexOf('function groupIcon'));
  assert.match(matchCard, /<h3 lang=\{nameCopy\.lang\}>\{nameCopy\.text\}<\/h3>/);
  assert.match(matchCard, /\{benefitCopy\.text\}/);
  assert.match(matchCard, /Why it may fit/);
  assert.match(matchCard, /OFFICIAL NEXT STEP/);
  assert.match(matchCard, /<details className="match-card__details">/);
});

test('the short finder keeps the four required answers together and makes refinements optional', () => {
  assert.match(wizard, /1\. State where you live/);
  assert.match(wizard, /2\. Who is this for/);
  assert.match(wizard, /3\. Age/);
  assert.match(wizard, /4\. Yearly family income/);
  assert.match(wizard, /label: '₹2\.5L'/);
  assert.match(wizard, /<details className="quick-advanced">/);
  assert.match(wizard, /disabled=\{!formValid\} onClick=\{findMatches\}/);
  assert.doesNotMatch(wizard, /step === 2/);
  assert.match(wizard, /checkEligibilityLocally\(input\)/);
  assert.match(api, /export function checkEligibilityLocally/);
  assert.match(api, /export function warmEligibilitySnapshot/);
  assert.match(read('client/src/App.tsx'), /warmEligibilitySnapshot\(\)/);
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

test('landing page leads with the single quick-check action and truthful timing', () => {
  assert.match(nationalHub, /Find schemes for you/);
  assert.match(nationalHub, /Find my schemes/);
  assert.match(nationalHub, /About 10 seconds/);
  assert.doesNotMatch(nationalHub, /takes about a minute/i);
  assert.match(howItWorks, /Four answers\. Clear next steps/);
  assert.doesNotMatch(howItWorks, /description/);
});

test('a failed feed is described with its own noun and count', () => {
  // Rules feed down while the Schemes tab is open: the schemes on screen are complete.
  const partial = partialNotice('rules', 'schemes');
  assert.match(partial.title, /Government updates/i);
  assert.doesNotMatch(partial.title, /scheme/i);
  assert.match(partial.body, /schemes below are complete/i);
  assert.match(partial.body, /updates tab is showing examples only/i);

  // Rules feed itself degraded: 3 sample updates, never "example schemes".
  const rulesDown = degradedNotice('rules', 3);
  assert.match(rulesDown.title, /Government updates/i);
  assert.match(rulesDown.body, /3 example updates/i);
  assert.doesNotMatch(rulesDown.body, /scheme/i);

  // Schemes feed down: 10 sample schemes, never "updates".
  const schemesDown = degradedNotice('schemes', 10);
  assert.match(schemesDown.body, /10 example schemes/i);
  assert.doesNotMatch(schemesDown.body, /update/i);

  assert.match(rulesDown.hindi, /[\u0900-\u097F]/);
  assert.match(partial.hindi, /[\u0900-\u097F]/);
});

test('the explore notices follow the active feed instead of one global flag', () => {
  assert.match(explore, /const activeKind: FeedKind/);
  assert.match(explore, /activeFeed\.degraded/);
  assert.match(explore, /degradedNotice\(activeKind, activeFeed\.items\.length\)/);
  assert.match(explore, /partialNotice\(otherKind, activeKind\)/);
  assert.doesNotMatch(explore, /feed\.schemes\.degraded \|\| feed\.rules\.degraded/);
  assert.doesNotMatch(explore, /example schemes</);
});

test('the search box advertises both scripts', () => {
  assert.match(explore, /placeholder="Search: kisan, pension, किसान"/);
});

test('anchor jumps clear the real sticky header at every breakpoint', () => {
  assert.match(css, /scroll-margin-top: calc\(var\(--header-offset/);
  // Offsetting the scroll container *and* the target would double the gap.
  assert.doesNotMatch(css, /scroll-padding-top: calc\(var\(--header-offset/);
  assert.doesNotMatch(css, /scroll-padding-top: 7rem/);
  // AppHeader measures itself, so the offset follows the text size and the nav drawer.
  assert.match(header, /--header-offset/);
  assert.match(header, /new ResizeObserver/);
});

test('the phone header stays short instead of eating a third of the screen', () => {
  const phoneBlock = css.slice(css.indexOf('@media (max-width: 520px)'));
  assert.match(phoneBlock, /\.site-header__inner \{ min-height: 0;/);
  assert.match(phoneBlock, /\.brand__mark \{ width: 2\.4rem;/);
  // The primary action is still available, in the menu drawer.
  // Scoped above `.button`, which sets its own display and would otherwise win.
  assert.match(phoneBlock, /\.site-nav \.site-nav__cta \{ display: inline-flex; width: 100%;/);
  assert.match(css, /\.site-nav \.site-nav__cta \{ display: none;/);
  assert.match(header, /className="site-nav__cta/);
  // Nothing is hidden without a label.
  assert.match(header, /aria-label="Check eligibility"/);
});

test('long state names cannot widen the page at 320px or largest text', () => {
  // `break-word` prevents mid-word splits while still wrapping long names that cannot fit.
  assert.match(css, /\.state-card__copy strong,\s*\.state-card__copy em,\s*\.state-card__copy small \{ overflow-wrap: break-word; word-break: normal; hyphens: none; \}/);
  assert.match(css, /\.state-card \{ min-width: 0; \}/);
  assert.match(css, /@media \(max-width: 380px\)[\s\S]{0,400}\.state-card \{ gap: 0\.7rem;/);
  // Text anywhere in the page may break rather than push the layout sideways.
  const guard = /\.site-footer\)\s*\n?\s*:where\(h1, h2, h3, p, li, strong, em, small, a, button\) \{ overflow-wrap: anywhere; \}/;
  assert.match(css, guard);
  // The wizard renders outside those sections, so it needs the same guard.
  assert.match(css, /:where\(\.hero, \.how-section, \.state-section, \.state-landing, \.explore-section,\s*\.closing-section, \.wizard-modal, \.site-footer\)/);
  assert.match(css, /img, svg, video \{ flex: 0 0 auto; max-width: 100%; \}/);
  // No wizard grid may demand a fixed column wider than the phone.
  const chipGrid = css.match(/\.wizard-chip-grid \{[^}]+\}/)?.[0] ?? '';
  assert.match(chipGrid, /minmax\(min\(100%, 8\.5rem\), 1fr\)/);
});

test('root TypeScript configuration supports the included React TSX sources', () => {
  const rootTsconfig = JSON.parse(read('tsconfig.json'));
  assert.equal(rootTsconfig.compilerOptions.jsx, 'react-jsx');
});

test('the eligibility dialog moves, traps, and restores keyboard focus', () => {
  assert.match(wizard, /modalRef = useRef<HTMLElement>\(null\)/);
  assert.match(wizard, /modal\?\.querySelector<HTMLElement>\('\.wizard-close'\)\?\.focus\(\)/);
  assert.match(wizard, /event\.key !== 'Tab'/);
  assert.match(wizard, /focusOutsideDialog/);
  assert.match(wizard, /last\.focus\(\)/);
  assert.match(wizard, /first\.focus\(\)/);
  assert.match(wizard, /previouslyFocused\?\.isConnected && previouslyFocused\.getClientRects\(\)\.length > 0/);
  assert.match(wizard, /visibleFallback/);
  assert.match(wizard, /returnFocus\?\.focus\(\)/);
});

test('the state selector exposes a visible focus-within ring', () => {
  assert.match(css, /\.state-select:focus-within \{[^}]*border-color: var\(--focus\);[^}]*outline: 3px solid var\(--focus\);[^}]*outline-offset: 3px;/s);
  assert.match(css, /\.state-select select:focus \{ outline: none; \}/);
});

test('the wizard primary action gets a full-width, no-wrap footer on phones', () => {
  const phoneCss = css.slice(css.indexOf('@media (max-width: 520px)'));
  assert.match(phoneCss, /\.wizard-footer \{[\s\S]{0,180}flex-direction: column;/);
  assert.match(phoneCss, /\.wizard-footer \.button \{[\s\S]{0,220}width: 100%;[\s\S]{0,220}white-space: nowrap;[\s\S]{0,220}overflow-wrap: normal;/);
  assert.match(phoneCss, /\.wizard-footer \.button-primary \{ order: -1; \}/);
  assert.match(phoneCss, /\.wizard-body \{ min-height: 0; \}/);
});

test('initial deep links and hash changes scroll after their targets render', () => {
  assert.match(router, /window\.addEventListener\('hashchange', onHashChange\)/);
  assert.match(router, /window\.removeEventListener\('hashchange', onHashChange\)/);
  const initialHashEffect = router.slice(router.indexOf('export function usePathname'), router.indexOf('function scrollToHash'));
  assert.match(initialHashEffect, /useEffect\(\(\) => \{[\s\S]*window\.location\.hash[\s\S]*scrollToHash/);
  assert.match(router, /nextFrame\(\(\) => scrollToHash\(window\.location\.hash\)\)/);
});

test('How it works mirrors the four required answers and compact next-step flow', () => {
  assert.match(howItWorks, /Your state/);
  assert.match(howItWorks, /Who it is for/);
  assert.match(howItWorks, /Age \+ yearly income/);
  assert.match(howItWorks, /Matches \+ next step/);
  assert.match(howItWorks, /चार जवाब/);
});

test('the wizard failure state is plain language and really retries', () => {
  assert.match(api, /export const CHECK_UNAVAILABLE_MESSAGE/);
  // The technical message may still be logged for developers, but never rendered.
  assert.match(api, /console\.warn\('Scheme list unavailable/);
  assert.match(api, /checkAgainstSnapshot/);
  assert.doesNotMatch(wizard, /requestError\.message/);
  assert.match(wizard, /setError\(CHECK_UNAVAILABLE_MESSAGE\)/);
  // "Try again" re-sends the check; a separate action returns to the answers.
  assert.match(wizard, /onClick=\{findMatches\}[\s\S]{0,200}Try again/);
  assert.match(wizard, /onClick=\{backToAnswers\}/);
  assert.doesNotMatch(wizard, /function tryAgain\(\)/);
});
