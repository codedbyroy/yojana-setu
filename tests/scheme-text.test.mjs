import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  applyAction,
  expandQuery,
  hindiSummary,
  isDeepLink,
  matchesQuery,
  normalizeText,
} from '../client/src/lib/schemeText.ts';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCHEMES = JSON.parse(readFileSync(join(ROOT, 'data/schemes.json'), 'utf8')).schemes
  ?? JSON.parse(readFileSync(join(ROOT, 'data/schemes.json'), 'utf8'));

test('normalisation keeps Devanagari instead of emptying the query', () => {
  assert.equal(normalizeText('किसान'), 'किसान');
  assert.equal(normalizeText('  PM-KISAN  '), 'pm kisan');
  assert.equal(normalizeText('₹1,000 — per month'), '1 000 per month');
});

test('a Hindi query is not treated as an empty search', () => {
  assert.notEqual(normalizeText('किसान'), '');
  assert.deepEqual(expandQuery(''), []);
  assert.ok(expandQuery('किसान').includes('farmer'));
});

test('Hindi and English find the same schemes', () => {
  const kisanHaystack = normalizeText('PM-KISAN Samman Nidhi farmers income support');
  const pensionHaystack = normalizeText('Indira Gandhi Pyari Behna monthly pension women');

  assert.ok(matchesQuery(kisanHaystack, 'किसान'));
  assert.ok(matchesQuery(kisanHaystack, 'Kisan'));
  assert.ok(matchesQuery(pensionHaystack, 'पेंशन'));
  assert.ok(matchesQuery(pensionHaystack, 'pension'));
});

test('unrelated queries still return nothing', () => {
  const haystack = normalizeText('Gruha Lakshmi Scheme Karnataka women household');
  assert.equal(matchesQuery(haystack, 'किसान'), false);
  assert.equal(matchesQuery(haystack, 'aeroplane'), false);
  assert.equal(matchesQuery(haystack, ''), true);
});

test('deep links are told apart from portal home pages', () => {
  assert.equal(isDeepLink('https://subhadra.odisha.gov.in'), false);
  assert.equal(isDeepLink('https://socialjusticehry.gov.in/old-age-samman-allowance-scheme/'), true);
  assert.equal(isDeepLink('https://empmis.gov.in/?scheme=1'), true);
  assert.equal(isDeepLink(null), false);
  assert.equal(isDeepLink('not a url'), false);
});

test('application labels describe where the link really goes', () => {
  const online = applyAction({
    officialUrl: 'https://socialjusticehry.gov.in/old-age-samman-allowance-scheme/',
    howToApply: 'Apply on the portal with your Aadhaar number.',
  });
  assert.equal(online.kind, 'online');
  assert.match(online.label, /Apply on the official portal/);
  assert.ok(online.hindi);

  // A department root that *is* the application portal is labelled as a portal, not "Apply".
  const schemePortal = applyAction({
    officialUrl: 'https://kmut.tn.gov.in',
    howToApply: 'Register on the KMUT portal with Aadhaar and OTP.',
  });
  assert.equal(schemePortal.kind, 'portal');
  assert.match(schemePortal.label, /department portal/);

  const office = applyAction({
    officialUrl: 'https://www.andaman.gov.in',
    howToApply: 'Apply through the fisheries department office in Port Blair.',
  });
  assert.equal(office.kind, 'office');
  assert.match(office.label, /Office details|local office/);
  assert.doesNotMatch(office.label, /^Apply on official site$/);

  const portal = applyAction({
    officialUrl: 'https://punjab.gov.in',
    howToApply: 'See the department notice.',
  });
  assert.equal(portal.kind, 'portal');
  assert.match(portal.label, /department portal/);
});

test('explicit offline schemes never advertise an online application', () => {
  const offline = applyAction({
    officialUrl: 'https://ladakh.gov.in',
    howToApply: 'Visit the social welfare office in Leh.',
    applyMode: 'offline',
  });
  assert.equal(offline.kind, 'office');
});

test('the Hindi summary line keeps the numbers and localises the units', () => {
  const line = hindiSummary(
    { benefit: '₹1,000 per month', targetGroup: 'women', stateCode: 'west-bengal' },
    'महिलाएँ',
    'पश्चिम बंगाल',
  );
  assert.match(line, /महिलाएँ/);
  assert.match(line, /पश्चिम बंगाल/);
  assert.match(line, /₹1,000/);
  assert.match(line, /प्रति माह/);
});

test('searching in Hindi by a scheme name finds that scheme', () => {
  const byHindiName = (query) =>
    SCHEMES.filter((scheme) =>
      matchesQuery(
        normalizeText([scheme.name, scheme.nameHi, scheme.description, scheme.benefit].join(' ')),
        query,
      ),
    );

  const kisan = byHindiName('सम्मान निधि');
  assert.ok(
    kisan.some((scheme) => scheme.id === 'pm-kisan'),
    'Hindi name search did not find PM-KISAN',
  );

  const garib = byHindiName('लाड़ली');
  assert.ok(garib.length >= 2, 'Hindi name search for लाड़ली found too few schemes');

  assert.equal(byHindiName('zzzz-not-a-scheme').length, 0);
});
