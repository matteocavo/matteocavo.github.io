/** Independently-verified third-party recognition, keyed by repository identity —
 * same pattern as PROJECT_EVIDENCE (src/data/projectEvidence.ts): display metadata
 * only, never a new Notion property, never implying certification, partnership or
 * institutional endorsement. Add an entry only after checking the live source URL.
 */
export interface OfficialRecognition {
  labelIt: string;
  labelEn: string;
  sourceUrl: string;
  dateIt: string;
  dateEn: string;
}

const CORE = 'https://github.com/matteocavo/rome-public-transport-reliability';

export const OFFICIAL_RECOGNITION: Readonly<Record<string, OfficialRecognition>> = {
  [CORE]: {
    labelIt: 'Pubblicato sul Catalogo Nazionale dei Dati Aperti',
    labelEn: "Featured in Italy's National Open Data Catalog",
    sourceUrl: 'https://www.dati.gov.it/node/542',
    dateIt: '7 dicembre 2026',
    dateEn: '7 December 2026'
  }
};
