// Regression test for splitBilingualNotes(). Run with:
//   npm test
// (node --experimental-strip-types; no test framework dependency added —
// see package.json's "test" script.)
//
// Exercises the function against the REAL synced text for RPTR's
// Notes/Insights field (read live from data/projects.json, not a hand-typed
// fixture, so this fails if the real content or the real sync ever
// regresses) plus a synthetic edge case and the no-marker fallback used by
// every other Notion card.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { splitBilingualNotes } from './bilingualNotes.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECTS_JSON = path.resolve(__dirname, '../../../data/projects.json');

type Project = { title: string; notes: string };

function loadRealRptrNotes(): string {
  const projects: Project[] = JSON.parse(readFileSync(PROJECTS_JSON, 'utf8'));
  const rptr = projects.find((p) => p.title.includes('Rome Public Transport'));
  assert.ok(rptr, 'Rome Public Transport Reliability project not found in data/projects.json');
  assert.ok(
    rptr!.notes.includes('🇮🇹') && rptr!.notes.includes('🇬🇧'),
    'Fixture assumption broken: RPTR notes no longer contain bilingual markers — update this test'
  );
  return rptr!.notes;
}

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

console.log('splitBilingualNotes — real RPTR text (data/projects.json)');
{
  const raw = loadRealRptrNotes();
  const { it, en } = splitBilingualNotes(raw);

  test('IT output carries the Italian publication note', () => {
    assert.match(it, /Pubblicazione su dati\.gov\.it \(7 dicembre 2026\)/);
    assert.match(it, /Catalogo Nazionale dei Dati Aperti/);
  });

  test('IT output does NOT carry the English publication note', () => {
    assert.doesNotMatch(it, /Published on dati\.gov\.it/);
  });

  test('IT output keeps the full Italian technical documentation (nothing dropped)', () => {
    assert.match(it, /Pipeline Databricks completa dalla raccolta dei dati/);
    assert.match(it, /Scheduler ibrido \(28\/11\/2026\)/);
    assert.match(it, /100\.053\.604 osservazioni pipeline/);
  });

  test('IT output has no leftover flag-emoji markers', () => {
    assert.doesNotMatch(it, /🇮🇹|🇬🇧/);
  });

  test('EN output carries the English publication note', () => {
    assert.match(en, /Published on dati\.gov\.it \(7 December 2026\)/);
    assert.match(en, /National Open Data Catalog/);
  });

  test('EN output does NOT silently present the Italian publication note as English', () => {
    // The literal Italian sentence must not appear unqualified before any
    // "not translated" disclaimer — i.e. it may only appear inside the
    // explicitly-labelled untranslated block, never as the EN publication
    // note itself.
    const publicationLine = en.split('\n\n').find((p) => p.includes('National Open Data Catalog'));
    assert.ok(publicationLine, 'EN publication paragraph not found');
    assert.doesNotMatch(publicationLine!, /Pubblicazione su dati\.gov\.it/);
  });

  test('EN output preserves the Italian technical documentation (nothing dropped), clearly marked as untranslated', () => {
    assert.match(en, /available in Italian only \(not translated\)/i);
    assert.match(en, /Pipeline Databricks completa dalla raccolta dei dati/);
    const noticeIndex = en.indexOf('available in Italian only');
    const docsIndex = en.indexOf('Pipeline Databricks completa');
    assert.ok(noticeIndex >= 0 && docsIndex > noticeIndex, 'untranslated Italian text must appear AFTER the disclaimer, never before it');
  });

  test('EN output has no leftover flag-emoji markers', () => {
    assert.doesNotMatch(en, /🇮🇹|🇬🇧/);
  });

  test('every word of the raw source survives in IT or EN (lossless)', () => {
    const rawWords = new Set(raw.replace(/🇮🇹|🇬🇧/g, '').split(/\s+/).filter(Boolean));
    const combined = `${it}\n${en}`;
    const combinedWords = new Set(combined.split(/\s+/).filter(Boolean));
    const missing = [...rawWords].filter((w) => !combinedWords.has(w));
    assert.deepEqual(missing, [], `words dropped from both outputs: ${missing.slice(0, 20).join(', ')}`);
  });
}

console.log('splitBilingualNotes — synthetic multi-paragraph edge case');
{
  const raw = [
    '🇮🇹 Nota pubblicazione IT.',
    '🇬🇧 Publication note EN.',
    'Documentazione tecnica italiana non tradotta, paragrafo 1.',
    'Documentazione tecnica italiana non tradotta, paragrafo 2.'
  ].join('\n\n');
  const { it, en } = splitBilingualNotes(raw);

  test('IT keeps the IT note plus both untranslated technical paragraphs, in order', () => {
    assert.equal(
      it,
      'Nota pubblicazione IT.\n\nDocumentazione tecnica italiana non tradotta, paragrafo 1.\n\nDocumentazione tecnica italiana non tradotta, paragrafo 2.'
    );
  });

  test('EN keeps the EN note, then the disclaimer, then both untranslated paragraphs unmodified', () => {
    assert.equal(
      en,
      'Publication note EN.\n\nAdditional technical notes below are available in Italian only (not translated):\n\n' +
        'Documentazione tecnica italiana non tradotta, paragrafo 1.\n\nDocumentazione tecnica italiana non tradotta, paragrafo 2.'
    );
  });
}

console.log('splitBilingualNotes — no-marker fallback (every other Notion card)');
{
  const raw = 'Note descrittive normali, senza alcun marcatore di lingua, come per tutti gli altri progetti.';
  const { it, en } = splitBilingualNotes(raw);

  test('returns the raw string unchanged for both languages (backward compatible)', () => {
    assert.equal(it, raw);
    assert.equal(en, raw);
  });
}

test('empty string input', () => {
  const { it, en } = splitBilingualNotes('');
  assert.equal(it, '');
  assert.equal(en, '');
});

console.log('');
if (failures > 0) {
  console.error(`${failures} test(s) failed.`);
  process.exit(1);
} else {
  console.log('All tests passed.');
}
