import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = readFileSync(join(ROOT, 'client/src/styles.css'), 'utf8');

function block(selector) {
  const start = css.indexOf(selector);
  assert.notEqual(start, -1, `missing CSS block for ${selector}`);
  const open = css.indexOf('{', start);
  const close = css.indexOf('}', open);
  return css.slice(open + 1, close);
}

function tokens(text) {
  const map = {};
  for (const match of text.matchAll(/--([a-z-]+):\s*(#[0-9a-fA-F]{3,6})\b/g)) map[match[1]] = match[2];
  return map;
}

const light = tokens(block(':root {'));
const dark = tokens(block("html[data-theme='dark'] {"));

const channels = (hex) => {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const luminance = (hex) => {
  const [r, g, b] = channels(hex).map((channel) => {
    const ratio = channel / 255;
    return ratio <= 0.03928 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (foreground, background) => {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

test('dark theme defines every colour token the light theme uses', () => {
  const lightColours = Object.keys(light).sort();
  const missing = lightColours.filter((token) => !(token in dark));
  assert.deepEqual(missing, [], `dark theme is missing: ${missing.join(', ')}`);
});

test('both themes set the same colour tokens', () => {
  const extra = Object.keys(dark).filter((token) => !(token in light));
  assert.deepEqual(extra, [], `dark-only tokens with no light default: ${extra.join(', ')}`);
});

const TEXT_PAIRS = [
  ['body text on page', 'ink', 'paper'],
  ['soft body text on page', 'ink-soft', 'paper'],
  ['muted labels on page', 'muted', 'paper'],
  ['headings and brand on page', 'green-dark', 'paper'],
  ['links and accents on page', 'green', 'paper'],
  ['text on primary buttons', 'on-green', 'green'],
  ['small text on primary buttons', 'on-green-soft', 'green'],
  ['text on dark panels', 'on-green', 'green-dark'],
  ['small text on dark panels', 'on-green-soft', 'green-dark'],
  ['benefit chip text', 'amber-ink', 'amber-wash'],
  ['card text on cards', 'ink', 'white'],
  ['card labels on cards', 'muted', 'white'],
  ['link text on cards', 'green-dark', 'white'],
  ['text on light buttons', 'button-light-ink', 'button-light-bg'],
  ['text in washed panels', 'ink', 'green-wash'],
];

for (const [themeName, theme] of [['light', light], ['dark', dark]]) {
  for (const [label, fg, bg] of TEXT_PAIRS) {
    test(`${themeName}: ${label} meets WCAG AA (4.5:1)`, () => {
      assert.ok(theme[fg], `${themeName} is missing --${fg}`);
      assert.ok(theme[bg], `${themeName} is missing --${bg}`);
      const ratio = contrast(theme[fg], theme[bg]);
      assert.ok(
        ratio >= 4.5,
        `${label} is only ${ratio.toFixed(2)}:1 (--${fg} ${theme[fg]} on --${bg} ${theme[bg]})`,
      );
    });
  }
}

for (const [themeName, theme] of [['light', light], ['dark', dark]]) {
  test(`${themeName}: control boundaries meet WCAG 1.4.11 (3:1)`, () => {
    for (const surface of ['paper', 'white']) {
      const ratio = contrast(theme.line, theme[surface]);
      assert.ok(
        ratio >= 3,
        `--line is ${ratio.toFixed(2)}:1 against --${surface} (${theme.line} on ${theme[surface]})`,
      );
    }
  });

  for (const surface of ['paper', 'white']) {
    test(`${themeName}: focus ring is visible on --${surface}`, () => {
      const ratio = contrast(theme.focus, theme[surface]);
      assert.ok(ratio >= 3, `focus ring contrast is ${ratio.toFixed(2)}:1 on --${surface}`);
    });
  }
}

test('the toggle is wired end to end', () => {
  const header = readFileSync(join(ROOT, 'client/src/components/AppHeader.tsx'), 'utf8');
  const theme = readFileSync(join(ROOT, 'client/src/lib/theme.ts'), 'utf8');
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');

  assert.match(header, /className="theme-toggle"/, 'header has no theme toggle button');
  assert.match(header, /aria-pressed=\{theme === 'dark'\}/, 'toggle does not expose its state');
  assert.match(header, /watchSystemTheme/, 'toggle does not follow the system preference');
  assert.match(theme, /yojanasetu\.theme/, 'theme preference key missing');
  assert.match(theme, /prefers-color-scheme: dark/, 'system preference not read');
  assert.match(theme, /localStorage/, 'theme is not persisted');
  assert.match(html, /data-theme/, 'no pre-paint theme script: the page would flash');
  assert.match(html, /prefers-color-scheme: dark/, 'pre-paint script ignores the system preference');
});
