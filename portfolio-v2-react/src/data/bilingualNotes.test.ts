// Regression test for splitBilingualNotes(). Run with:
//   npm test
// (node --experimental-strip-types; no test framework dependency added —
// see package.json's "test" script.)
//
// Uses only synthetic, deterministic fixtures. It deliberately does NOT read
// data/projects.json: Notion notes, dates and metrics change legitimately,
// and a text-matching test on live content would fail on every such edit.
// Validating the synced data itself is the job of the data checks
// (scripts/test-project-data.mjs). The main fixture mirrors the real
// Notes / Insights structure (🇮🇹 note, 🇬🇧 translation, then unmarked
// Italian technical paragraphs with links, dates and metrics) without
// copying any real project text.

import assert from 'node:assert/strict';
import { splitBilingualNotes } from './bilingualNotes.ts';

const NOTICE = 'Additional technical notes below are available in Italian only (not translated):';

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

const words = (text: string) => new Set(text.replace(/🇮🇹|🇬🇧/g, '').split(/\s+/).filter(Boolean));

/** Synthetic notes shaped like a real bilingual Notion card. Every variable
 *  value is a parameter, so the same assertions run on different content. */
function bilingualFixture(v: { date: string; metric: string; link: string }) {
  const itNote = `Pubblicazione di esempio (${v.date}): progetto sintetico pubblicato in un catalogo fittizio. Scheda: ${v.link}.`;
  const enNote = `Example publication (${v.date}): synthetic project listed in a fictional catalogue. Listing: ${v.link}.`;
  const docs = [
    'Pipeline di esempio dalla raccolta dei dati fino al layer finale.',
    `Metriche di esempio: F1 ${v.metric}, osservazioni 1.234.567.`,
    `Aggiornamento (${v.date}): job ogni 3 ore, controlli fail-closed.\nSeconda riga dello stesso paragrafo.`
  ];
  const raw = [`🇮🇹 ${itNote}`, `🇬🇧 ${enNote}`, ...docs].join('\n\n');
  return { raw, itNote, enNote, docs };
}

const VARIANTS = [
  { date: '7 dicembre 2026', metric: '0.8283', link: 'https://example.org/scheda/1' },
  // Same structure, different content: what a legitimate Notion edit looks like.
  { date: '15 gennaio 2027', metric: '0.9001', link: 'https://example.org/scheda/2?ref=x' }
];

for (const variant of VARIANTS) {
  console.log(`splitBilingualNotes — synthetic bilingual card (${variant.date}, F1 ${variant.metric})`);
  const { raw, itNote, enNote, docs } = bilingualFixture(variant);
  const { it, en } = splitBilingualNotes(raw);

  test('IT = IT note followed by every technical paragraph, in order, unmodified', () => {
    assert.equal(it, [itNote, ...docs].join('\n\n'));
  });

  test('EN = EN note, then the untranslated notice, then every technical paragraph unmodified', () => {
    assert.equal(en, [enNote, NOTICE, ...docs].join('\n\n'));
  });

  test('each publication note stays in its own language only', () => {
    assert.ok(!it.includes(enNote), 'EN note leaked into IT');
    assert.ok(!en.includes(itNote), 'IT note leaked into EN');
  });

  test('untranslated Italian text never appears before the EN notice', () => {
    const noticeIndex = en.indexOf(NOTICE);
    assert.ok(noticeIndex > en.indexOf(enNote));
    for (const doc of docs) assert.ok(en.indexOf(doc) > noticeIndex, `paragraph before notice: ${doc}`);
  });

  test('no flag-emoji markers remain in either output', () => {
    assert.doesNotMatch(it, /🇮🇹|🇬🇧/);
    assert.doesNotMatch(en, /🇮🇹|🇬🇧/);
  });

  test('lossless: every word of the source survives in IT or EN', () => {
    const combined = words(`${it}\n${en}`);
    const missing = [...words(raw)].filter((w) => !combined.has(w));
    assert.deepEqual(missing, []);
  });
}

console.log('splitBilingualNotes — marker edge cases');

test('unmarked preamble before any marker is shared by both languages, without notice', () => {
  const { it, en } = splitBilingualNotes('Intro comune.\n\n🇮🇹 Nota IT.\n\n🇬🇧 Note EN.');
  assert.equal(it, 'Intro comune.\n\nNota IT.');
  assert.equal(en, 'Intro comune.\n\nNote EN.');
});

test('several alternating marked blocks keep their own language and order', () => {
  const { it, en } = splitBilingualNotes('🇮🇹 IT uno.\n\n🇬🇧 EN one.\n\n🇮🇹 IT due.\n\n🇬🇧 EN two.\n\nDoc.');
  assert.equal(it, 'IT uno.\n\nIT due.\n\nDoc.');
  assert.equal(en, `EN one.\n\nEN two.\n\n${NOTICE}\n\nDoc.`);
});

test('only an IT marker: EN shows only the notice and the untranslated paragraphs', () => {
  const { it, en } = splitBilingualNotes('🇮🇹 Solo IT.\n\nDoc IT.');
  assert.equal(it, 'Solo IT.\n\nDoc IT.');
  assert.equal(en, `${NOTICE}\n\nDoc IT.`);
});

test('only an EN marker: IT keeps the untranslated paragraphs', () => {
  const { it, en } = splitBilingualNotes('🇬🇧 Only EN.\n\nDoc IT.');
  assert.equal(it, 'Doc IT.');
  assert.equal(en, `Only EN.\n\n${NOTICE}\n\nDoc IT.`);
});

test('markers preceded by indentation are still recognised', () => {
  const { it, en } = splitBilingualNotes('  🇮🇹 Nota IT.\n\n  🇬🇧 Note EN.');
  assert.equal(it, 'Nota IT.');
  assert.equal(en, 'Note EN.');
});

test('a flag inside a sentence is not a language marker', () => {
  const raw = 'Testo con 🇬🇧 nel mezzo, non un marcatore.';
  const { it, en } = splitBilingualNotes(raw);
  assert.equal(it, raw);
  assert.equal(en, raw);
});

console.log('splitBilingualNotes — language sections (flag alone on its own line)');

test('fully bilingual sections: each language shows only its own sections, no notice, no flags', () => {
  const raw = [
    '🇮🇹',
    'Sezione uno\nTesto italiano uno.',
    'Sezione due\n• punto a\n• punto b',
    '🇬🇧',
    'Section one\nEnglish text one.',
    'Section two\n• point a\n• point b'
  ].join('\n\n');
  const { it, en } = splitBilingualNotes(raw);
  assert.equal(it, 'Sezione uno\nTesto italiano uno.\n\nSezione due\n• punto a\n• punto b');
  assert.equal(en, 'Section one\nEnglish text one.\n\nSection two\n• point a\n• point b');
  assert.ok(!it.includes('English') && !en.includes('italiano'));
  assert.ok(!en.includes(NOTICE));
});

test('a flag line may be followed directly by its first section (single newline)', () => {
  const { it, en } = splitBilingualNotes('🇮🇹\nSezione\nTesto.\n\nAltro.\n\n🇬🇧\nSection\nText.\n\nMore.');
  assert.equal(it, 'Sezione\nTesto.\n\nAltro.');
  assert.equal(en, 'Section\nText.\n\nMore.');
});

test('flag lines separated by single line breaks (no blank lines) still open sections', () => {
  const raw = '🇮🇹\nRiga uno: 1.234 voci.\nRiga due: 5 giorni.\n🇬🇧\nLine one: 1,234 items.\nLine two: 5 days.';
  const { it, en } = splitBilingualNotes(raw);
  assert.equal(it, 'Riga uno: 1.234 voci.\nRiga due: 5 giorni.');
  assert.equal(en, 'Line one: 1,234 items.\nLine two: 5 days.');
});

test('lossless across sections, and the order of sections is preserved', () => {
  const raw = '🇮🇹\n\nA uno.\n\nA due.\n\n🇬🇧\n\nB one.\n\nB two.';
  const { it, en } = splitBilingualNotes(raw);
  assert.equal(it, 'A uno.\n\nA due.');
  assert.equal(en, 'B one.\n\nB two.');
  const missing = [...words(raw)].filter((w) => !words(`${it}\n${en}`).has(w));
  assert.deepEqual(missing, []);
});

test('an inline-marked paragraph after a section falls back to the per-paragraph rules', () => {
  const { it, en } = splitBilingualNotes('🇮🇹\n\nSezione.\n\n🇬🇧 Inline EN.\n\nDoc.');
  assert.equal(it, 'Sezione.\n\nDoc.');
  assert.equal(en, `Inline EN.\n\n${NOTICE}\n\nDoc.`);
});

console.log('splitBilingualNotes — no-marker fallback (every other Notion card)');

test('returns the raw string unchanged for both languages (backward compatible)', () => {
  const raw = 'Note descrittive normali.\n\nSecondo paragrafo, senza alcun marcatore di lingua.';
  const { it, en } = splitBilingualNotes(raw);
  assert.equal(it, raw);
  assert.equal(en, raw);
});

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
