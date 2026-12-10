/** Notion's "Notes / Insights" property sometimes carries both languages in a
 * single rich-text field, each paragraph led by its flag emoji (🇮🇹 .../🇬🇧 ...)
 * — the convention used for the dati.gov.it publication note. The document is
 * NOT a simple two-way split: a bilingual intro (🇮🇹 note, then its 🇬🇧
 * translation) is typically followed by single-language technical
 * documentation in Italian, with no marker and no English translation.
 *
 * splitBilingualNotes() walks the text paragraph-by-paragraph (split on
 * blank lines) and tracks which language block is active:
 *  - a paragraph starting with 🇮🇹 goes to the Italian output (marker
 *    stripped) and switches the active language to 'it';
 *  - a paragraph starting with 🇬🇧 goes to the English output (marker
 *    stripped) and switches the active language to 'en';
 *  - an unmarked paragraph BEFORE any marker has no translation either way,
 *    so it is shown in both outputs unchanged (matches the plain,
 *    single-language notes every other Notion card uses, with no markers at
 *    all — see the full-fallback branch below, which keeps those cards'
 *    behaviour byte-for-byte unchanged);
 *  - an unmarked paragraph AFTER a marker has already appeared is treated as
 *    this repo's default-language (Italian) continuation, not a translation
 *    of whichever marked block preceded it. It is always kept in the
 *    Italian output. It is also kept in the English output — nothing is
 *    ever dropped — but only behind an explicit "not translated" disclaimer,
 *    so it is never presented as if it were English prose.
 *
 * Language sections: a flag alone on its own line (🇮🇹 or 🇬🇧, optionally
 * followed on the next lines by that paragraph's text) opens a whole
 * language section. Every following paragraph, marked or not, belongs to
 * that language until the next flag-only line. This lets a fully bilingual
 * note be written as "🇮🇹 / sections… / 🇬🇧 / sections…" without a flag on
 * every paragraph, and without the untranslated notice. A flag followed by
 * text on the same line keeps the per-paragraph behaviour described above.
 *
 * When the text has no 🇮🇹/🇬🇧 markers at all, both outputs are the raw
 * string, unchanged — this is the pre-existing behaviour for every other
 * Notion-sourced project's Notes/Insights field and stays untouched here. */

const IT_FLAG = '🇮🇹';
const EN_FLAG = '🇬🇧';

const UNTRANSLATED_NOTICE_EN =
  'Additional technical notes below are available in Italian only (not translated):';

export function splitBilingualNotes(raw: string): { it: string; en: string } {
  if (!raw) return { it: raw, en: raw };
  if (!raw.includes(IT_FLAG) && !raw.includes(EN_FLAG)) {
    return { it: raw, en: raw };
  }

  // A line holding only a flag starts a language section even when Notion
  // separates it with a single line break: give it its own paragraph.
  const paragraphs = raw
    .replace(/\r\n/g, '\n')
    .replace(/(^|\n)[ \t]*(🇮🇹|🇬🇧)[ \t]*(?=\n|$)/g, '\n\n$2\n\n')
    .replace(/^\n+/, '')
    .split(/\n{2,}/);
  const itParts: string[] = [];
  const enParts: string[] = [];
  const untranslated: string[] = [];
  let activeLang: 'it' | 'en' | null = null;
  let section: 'it' | 'en' | null = null;

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    const [firstLine, ...rest] = trimmed.split('\n');
    const sectionFlag = firstLine.trim() === IT_FLAG ? 'it' : firstLine.trim() === EN_FLAG ? 'en' : null;
    if (sectionFlag) {
      section = sectionFlag;
      activeLang = sectionFlag;
      const body = rest.join('\n').trim();
      if (body) (sectionFlag === 'it' ? itParts : enParts).push(body);
    } else if (section && !trimmed.startsWith(IT_FLAG) && !trimmed.startsWith(EN_FLAG)) {
      (section === 'it' ? itParts : enParts).push(paragraph);
    } else if (trimmed.startsWith(IT_FLAG)) {
      section = null;
      activeLang = 'it';
      itParts.push(trimmed.slice(IT_FLAG.length).trim());
    } else if (trimmed.startsWith(EN_FLAG)) {
      section = null;
      activeLang = 'en';
      enParts.push(trimmed.slice(EN_FLAG.length).trim());
    } else if (activeLang === null) {
      itParts.push(paragraph);
      enParts.push(paragraph);
    } else {
      itParts.push(paragraph);
      untranslated.push(paragraph);
    }
  }

  const it = itParts.join('\n\n').trim() || raw;
  let en = enParts.join('\n\n').trim();
  if (untranslated.length > 0) {
    en = (en ? `${en}\n\n` : '') + UNTRANSLATED_NOTICE_EN + '\n\n' + untranslated.join('\n\n');
  }
  en = en.trim() || raw;

  return { it, en };
}
