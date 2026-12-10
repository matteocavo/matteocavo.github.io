/** Output Type: what the project's "Dashboard / Output" link opens, and how
 * its button is labelled. Single source of truth for every card, the flagship
 * and the Read more view.
 *
 * The Notion select property "Output Type" (Power BI, Web Platform, Live Demo,
 * PDF, Other) is optional. When it holds one of those values it wins, whatever
 * the link's domain. When it is empty or unknown, the type is inferred from the
 * URL: a Power BI host means Power BI, a .pdf link means PDF, anything else is
 * Other, so a generic web link is never labelled as a BI dashboard.
 *
 * Notion data is untrusted: only http(s) URLs are ever used for a link. */

export type OutputTypeKey = 'power_bi' | 'web_platform' | 'live_demo' | 'pdf' | 'other';

export const OUTPUT_TYPES: Readonly<Record<OutputTypeKey, { notion: string; labelIt: string; labelEn: string }>> = {
  power_bi: { notion: 'Power BI', labelIt: 'BI Live', labelEn: 'Live BI' },
  web_platform: { notion: 'Web Platform', labelIt: 'Apri piattaforma', labelEn: 'Open Platform' },
  live_demo: { notion: 'Live Demo', labelIt: 'Apri demo', labelEn: 'Open Demo' },
  pdf: { notion: 'PDF', labelIt: 'Dashboard PDF', labelEn: 'PDF Dashboard' },
  other: { notion: 'Other', labelIt: 'Vedi output', labelEn: 'View Output' }
};

/** The URL itself when it is an absolute http(s) URL, otherwise null. */
export function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.trim() === '') return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? value.trim() : null;
  } catch {
    return null;
  }
}

/** Same rule the site already uses to recognise a published Power BI report. */
export function isPowerBiUrl(url: string | null): boolean {
  const safe = safeHttpUrl(url);
  if (!safe) return false;
  const host = new URL(safe).hostname.toLowerCase();
  return host === 'app.powerbi.com' || host.endsWith('.app.powerbi.com');
}

export function isPdfUrl(url: string | null): boolean {
  const safe = safeHttpUrl(url);
  return !!safe && safe.toLowerCase().endsWith('.pdf');
}

/** The key for a Notion "Output Type" value, or null when empty or not one of the five. */
export function outputTypeFromNotion(value: unknown): OutputTypeKey | null {
  if (typeof value !== 'string') return null;
  const name = value.trim();
  const match = (Object.keys(OUTPUT_TYPES) as OutputTypeKey[]).find((key) => OUTPUT_TYPES[key].notion === name);
  return match ?? null;
}

/** The output type to show, or null when there is no usable output link (no button). */
export function resolveOutputType(notionValue: unknown, url: unknown): OutputTypeKey | null {
  const safe = safeHttpUrl(url);
  if (!safe) return null;
  return outputTypeFromNotion(notionValue) ?? (isPowerBiUrl(safe) ? 'power_bi' : isPdfUrl(safe) ? 'pdf' : 'other');
}

export function outputTypeLabel(type: OutputTypeKey | null | undefined, lang: 'it' | 'en'): string {
  const entry = OUTPUT_TYPES[type ?? 'other'];
  return lang === 'it' ? entry.labelIt : entry.labelEn;
}
