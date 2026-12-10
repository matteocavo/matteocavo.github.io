// Tests for outputTypes.ts (Notion "Output Type" + URL fallback). Run with `npm test`.
// Synthetic, deterministic inputs only: no dependency on live Notion data.

import assert from 'node:assert/strict';
import {
  OUTPUT_TYPES,
  isPdfUrl,
  isPowerBiUrl,
  outputTypeFromNotion,
  outputTypeLabel,
  resolveOutputType,
  safeHttpUrl,
  type OutputTypeKey
} from './outputTypes.ts';

let failures = 0;
function test(name: string, fn: () => void): void {
  try {
    fn();
    console.log(`  ok - ${name}`);
  } catch (err) {
    failures++;
    console.error(`  FAIL - ${name}`);
    console.error(err instanceof Error ? err.message : err);
  }
}

const PBI = 'https://app.powerbi.com/view?r=abc';
const PDF = 'https://github.com/org/repo/blob/main/report.pdf';
const WEB = 'https://explorer.example.org/';

console.log('outputTypes — the five Notion values');

const EXPECTED: Record<string, [OutputTypeKey, string, string]> = {
  'Power BI': ['power_bi', 'BI Live', 'Live BI'],
  'Web Platform': ['web_platform', 'Apri piattaforma', 'Open Platform'],
  'Live Demo': ['live_demo', 'Apri demo', 'Open Demo'],
  PDF: ['pdf', 'Dashboard PDF', 'PDF Dashboard'],
  Other: ['other', 'Vedi output', 'View Output']
};

test('exactly the five canonical values are configured', () => {
  assert.deepEqual(Object.values(OUTPUT_TYPES).map((t) => t.notion).sort(), Object.keys(EXPECTED).sort());
});

for (const [notion, [key, it, en]] of Object.entries(EXPECTED)) {
  test(`"${notion}" maps to ${key} with IT "${it}" and EN "${en}"`, () => {
    assert.equal(outputTypeFromNotion(notion), key);
    assert.equal(outputTypeLabel(key, 'it'), it);
    assert.equal(outputTypeLabel(key, 'en'), en);
  });
  test(`"${notion}" wins over the URL domain`, () => {
    assert.equal(resolveOutputType(notion, WEB), key);
    assert.equal(resolveOutputType(notion, PBI), key);
  });
}

console.log('outputTypes — empty, missing or unknown Notion value (URL fallback)');

for (const value of [null, undefined, '', '   ', 'power bi', 'Dashboard', 42, {}]) {
  test(`${JSON.stringify(value) ?? 'undefined'} is not a Notion value and falls back to the URL`, () => {
    assert.equal(outputTypeFromNotion(value), null);
    assert.equal(resolveOutputType(value, PBI), 'power_bi');
    assert.equal(resolveOutputType(value, PDF), 'pdf');
    assert.equal(resolveOutputType(value, WEB), 'other');
  });
}

test('a generic web URL is never labelled as a BI dashboard', () => {
  assert.equal(outputTypeLabel(resolveOutputType(null, WEB), 'it'), 'Vedi output');
  assert.equal(outputTypeLabel(resolveOutputType(null, WEB), 'en'), 'View Output');
});

test('Power BI hosts: app.powerbi.com and its subdomains only', () => {
  assert.equal(isPowerBiUrl(PBI), true);
  assert.equal(isPowerBiUrl('https://eu.app.powerbi.com/view?r=x'), true);
  assert.equal(isPowerBiUrl('https://powerbi.example.com/view'), false);
  assert.equal(isPowerBiUrl('https://app.powerbi.com.evil.example/'), false);
});

test('PDF detection follows the existing rule (link ends with .pdf)', () => {
  assert.equal(isPdfUrl(PDF), true);
  assert.equal(isPdfUrl('https://example.org/Report.PDF'), true);
  assert.equal(isPdfUrl('https://example.org/report.pdf?download=1'), false);
});

console.log('outputTypes — missing or unsafe output URL');

for (const url of [null, undefined, '', 'not a url', 'javascript:alert(1)', 'data:text/html,x', 'ftp://example.org/file', '/relative/path']) {
  test(`${JSON.stringify(url) ?? 'undefined'} gives no output button, even with an Output Type`, () => {
    assert.equal(safeHttpUrl(url), null);
    assert.equal(resolveOutputType('Web Platform', url), null);
    assert.equal(resolveOutputType(null, url), null);
  });
}

test('http and https URLs are accepted (trimmed)', () => {
  assert.equal(safeHttpUrl('  https://example.org/a  '), 'https://example.org/a');
  assert.equal(safeHttpUrl('http://example.org/'), 'http://example.org/');
});

test('a missing type falls back to the "Other" label instead of breaking', () => {
  assert.equal(outputTypeLabel(null, 'it'), 'Vedi output');
  assert.equal(outputTypeLabel(undefined, 'en'), 'View Output');
});

console.log('');
if (failures > 0) {
  console.error(`${failures} test(s) failed.`);
  process.exit(1);
} else {
  console.log('All tests passed.');
}
