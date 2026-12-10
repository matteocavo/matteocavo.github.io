/** Language-aware cover and reviewed secondary links for project cards.
 *
 * Covers: Notion's single "Cover URL" property stays the source of truth.
 * When that URL follows the `<name>_it.<ext>` / `<name>-it.<ext>` convention
 * (e.g. the RPT Power BI screenshots), the English page uses the sibling
 * `_en` / `-en` file. Any other URL is used unchanged in both languages, so
 * covers without a language suffix behave exactly as before. Callers keep the
 * Notion URL as an onError fallback in case the sibling file is missing.
 *
 * Secondary links: display metadata keyed by repository identity, the same
 * pattern as OFFICIAL_RECOGNITION / PROJECT_EVIDENCE. Notion has a single
 * "Dashboard / Output" property (the primary button); a second output has no
 * Notion property, so it is listed here after checking the live URL.
 */

const LANG_SUFFIX = /([_-])(it|en)(\.[a-z0-9]+)(\?.*)?$/i;

export function localizedCover(url: string, lang: 'it' | 'en'): string {
  if (!url) return url;
  const match = url.match(LANG_SUFFIX);
  if (!match || match[2].toLowerCase() === lang) return url;
  return url.replace(LANG_SUFFIX, `$1${lang}$3$4`);
}

export interface SecondaryProjectLink {
  labelIt: string;
  labelEn: string;
  url: string;
}

const CORE = 'https://github.com/matteocavo/rome-public-transport-reliability';

export const SECONDARY_PROJECT_LINKS: Readonly<Record<string, readonly SecondaryProjectLink[]>> = {
  [CORE]: [
    {
      labelIt: 'Databricks PDF',
      labelEn: 'Databricks PDF',
      url: `${CORE}/blob/main/dashboard/databricks/pdf/Affidabilita_Trasporto_Pubblico_Roma.pdf`
    }
  ]
};
