import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const readJson = (path) => JSON.parse(read(path));

const STATE_CODES = new Set([
  'national',
  'up',
  'mp',
  'bihar',
  'rajasthan',
  'maharashtra',
  'andhra-pradesh',
  'arunachal-pradesh',
  'assam',
  'chhattisgarh',
  'goa',
  'gujarat',
  'haryana',
  'himachal-pradesh',
  'jharkhand',
  'karnataka',
  'kerala',
  'manipur',
  'meghalaya',
  'mizoram',
  'nagaland',
  'odisha',
  'punjab',
  'sikkim',
  'tamil-nadu',
  'telangana',
  'tripura',
  'uttarakhand',
  'west-bengal',
  'andaman-and-nicobar-islands',
  'chandigarh',
  'dadra-and-nagar-haveli-and-daman-and-diu',
  'delhi',
  'jammu-and-kashmir',
  'ladakh',
  'lakshadweep',
  'puducherry',
]);

/** The 28 states and 8 union territories, excluding the all-India code. */
const JURISDICTIONS = [...STATE_CODES].filter((code) => code !== 'national');

const catalogSource = read('client/src/data/catalog.ts');
const typesSource = read('client/src/types.ts');

const TARGET_GROUPS = new Set(['farmers', 'families', 'students', 'women', 'seniors']);
const OFFICIAL_HOST = /(^|\.)(gov\.in|nic\.in)$/i;

// State public-sector portals that are legitimately outside the .gov.in / .nic.in
// namespace. Every entry needs a justification, and adding one should be a
// deliberate review decision — not a way to silence a failing link.
const ALLOWED_PSU_HOSTS = new Set([
  'www.mahadiscom.in', // MSEDCL, the Maharashtra discom that runs Baliraja Vij
]);

const isOfficialHost = (hostname) =>
  OFFICIAL_HOST.test(hostname) || ALLOWED_PSU_HOSTS.has(hostname.toLowerCase());

const schemes = readJson('data/schemes.json');
const rules = readJson('data/rules.json');
const indexHtml = read('index.html');

test('bundled schemes are present and well formed', () => {
  assert.ok(Array.isArray(schemes), 'schemes.json must be an array');
  assert.ok(schemes.length >= 20, `expected at least 20 schemes, found ${schemes.length}`);
  assert.equal(new Set(schemes.map((item) => item.id)).size, schemes.length, 'scheme ids must be unique');
});

test('every scheme carries the fields the UI renders', () => {
  for (const scheme of schemes) {
    assert.ok(scheme.name?.trim(), `${scheme.id}: missing name`);
    assert.ok(scheme.description?.trim(), `${scheme.id}: missing description`);
    assert.ok(scheme.benefit?.trim(), `${scheme.id}: missing benefit`);
    assert.ok(scheme.howToApply?.trim(), `${scheme.id}: missing howToApply`);
    assert.ok(Array.isArray(scheme.eligibility) && scheme.eligibility.length > 0, `${scheme.id}: no eligibility rules`);
    assert.ok(Array.isArray(scheme.documents) && scheme.documents.length > 0, `${scheme.id}: no documents list`);
    assert.ok(STATE_CODES.has(scheme.stateCode), `${scheme.id}: unknown stateCode ${scheme.stateCode}`);
    assert.ok(TARGET_GROUPS.has(scheme.targetGroup), `${scheme.id}: unknown targetGroup ${scheme.targetGroup}`);
  }
});

test('every scheme carries a Hindi name for the bilingual cards', () => {
  for (const scheme of schemes) {
    assert.ok(scheme.nameHi?.trim(), `${scheme.id}: missing Hindi name`);
    assert.match(scheme.nameHi, /[\u0900-\u097F]/, `${scheme.id}: Hindi name has no Devanagari`);
    assert.notEqual(scheme.nameHi, scheme.name, `${scheme.id}: Hindi name is a copy of the English one`);
  }
});

test('the client preview catalogue is Hindi-labelled too', () => {
  const catalog = read('client/src/data/catalog.ts');
  const previewCount = (catalog.match(/previewScheme\(\{/g) || []).length;
  const hindiCount = (catalog.match(/nameHi: '/g) || []).length;
  assert.ok(previewCount > 0, 'no preview schemes found');
  assert.equal(hindiCount, previewCount, 'preview schemes without a Hindi name');
});

test('official links are https and point at government hosts', () => {
  for (const scheme of schemes) {
    if (scheme.officialUrl === null || scheme.officialUrl === undefined) continue;
    const url = new URL(scheme.officialUrl);
    assert.equal(url.protocol, 'https:', `${scheme.id}: link must be https`);
    assert.ok(isOfficialHost(url.hostname), `${scheme.id}: ${url.hostname} is not a government host`);
  }
});

test('all 36 jurisdictions carry at least two of their own schemes', () => {
  assert.equal(JURISDICTIONS.length, 36, 'expected 28 states + 8 union territories');
  for (const code of JURISDICTIONS) {
    const count = schemes.filter((scheme) => scheme.stateCode === code).length;
    assert.ok(count >= 2, `${code} has only ${count} schemes`);
  }
});

test('central schemes are present for every jurisdiction', () => {
  assert.ok(schemes.filter((scheme) => scheme.stateCode === 'national').length >= 8);
});

test('the client catalogue and type union cover every jurisdiction', () => {
  for (const code of JURISDICTIONS) {
    assert.ok(catalogSource.includes(`'${code}'`), `catalog.ts is missing ${code}`);
    assert.ok(typesSource.includes(`'${code}'`), `types.ts StateCode union is missing ${code}`);
    const labelsSource = read('client/src/data/labels.ts');
    assert.ok(
      labelsSource.includes(`'${code}':`) || labelsSource.includes(`\n  ${code}:`),
      `labels.ts is missing a Hindi name for ${code}`,
    );
  }
});

test('every jurisdiction has at least one government update', () => {
  const withRules = new Set(rules.map((rule) => rule.stateCode));
  for (const code of STATE_CODES) {
    assert.ok(withRules.has(code) || code === 'national', `no rules for ${code}`);
  }
});

test('bundled rules are present and well formed', () => {
  assert.ok(Array.isArray(rules), 'rules.json must be an array');
  assert.ok(rules.length >= 10, `expected at least 10 rules, found ${rules.length}`);
  assert.equal(new Set(rules.map((item) => item.id)).size, rules.length, 'rule ids must be unique');
  for (const rule of rules) {
    assert.ok(rule.title?.trim(), `${rule.id}: missing title`);
    assert.ok(rule.summary?.trim(), `${rule.id}: missing summary`);
    assert.ok(STATE_CODES.has(rule.stateCode), `${rule.id}: unknown stateCode ${rule.stateCode}`);
    if (rule.sourceUrl) {
      const url = new URL(rule.sourceUrl);
      assert.equal(url.protocol, 'https:', `${rule.id}: source must be https`);
      assert.ok(isOfficialHost(url.hostname), `${rule.id}: ${url.hostname} is not a government host`);
    }
  }
});

test('entry document ships the mobile and accessibility baseline', () => {
  assert.match(indexHtml, /<meta name="viewport"[^>]*width=device-width/i, 'missing responsive viewport');
  assert.match(indexHtml, /<html lang="[a-z-]+"/i, 'missing lang attribute');
  assert.match(indexHtml, /class="skip-link"/, 'missing skip-to-content link');
  assert.match(indexHtml, /<noscript>/, 'missing noscript fallback');
  assert.match(indexHtml, /rel="icon"/, 'missing favicon');
  assert.match(indexHtml, /<title>[^<]+<\/title>/, 'missing title');
  assert.match(indexHtml, /<meta name="description"/, 'missing meta description');
});

test('every asset referenced by index.html exists on disk', () => {
  const referenced = [...indexHtml.matchAll(/(?:src|href)="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((value) => value.startsWith('/yojana-setu/'))
    .map((value) => value.replace('/yojana-setu/', ''));

  assert.ok(referenced.length >= 2, 'expected at least a script and a stylesheet');
  for (const asset of referenced) {
    assert.ok(existsSync(join(ROOT, asset)), `referenced asset missing: ${asset}`);
    assert.ok(statSync(join(ROOT, asset)).size > 0, `referenced asset is empty: ${asset}`);
  }
});

test('404.html re-boots the same bundle for deep links', () => {
  assert.ok(existsSync(join(ROOT, '404.html')), '404.html missing — deep links will break on refresh');
  const notFound = read('404.html');
  const script = (html) => html.match(/<script[^>]+src="([^"]+)"/)?.[1];
  assert.equal(script(notFound), script(indexHtml), '404.html must load the same entry bundle');
});

test('the client is buildable in CI (lockfile present) and docs exist', () => {
  assert.ok(existsSync(join(ROOT, 'client/package-lock.json')), 'client/package-lock.json missing — npm ci would fail');
  assert.ok(existsSync(join(ROOT, 'client/package.json')), 'client/package.json missing');
  assert.ok(existsSync(join(ROOT, 'DEPLOY.md')), 'DEPLOY.md missing');
});

test('the committed site matches the current data snapshot', () => {
  const builtSchemes = readJson('data/schemes.json');
  assert.equal(builtSchemes.length, schemes.length);
  const sourceSchemes = readJson('client/public/data/schemes.json');
  assert.equal(
    sourceSchemes.length,
    schemes.length,
    'client/public/data/schemes.json and the deployed data/ snapshot disagree — rebuild the site',
  );
});
