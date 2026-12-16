/** Project identity: one resolver for the public id (DOM id, #deep link,
 * filter key) of every Notion project, used by the React runtime, the sync
 * validator, the tests, the flagship check and deep-link navigation.
 *
 * - The persistent identity is the immutable Notion page id. The public slug
 *   is resolved from it, so changing a project's GitHub link never changes
 *   the id of an existing project.
 * - New projects need no code change: the optional Notion "Slug" (Text)
 *   becomes the id; without it, the id is generated from the Notion page id
 *   (project-<last 12 hex>), independent of the GitHub URL.
 * - Historical ids are preserved through a frozen registry (Notion page id
 *   -> slug) and the historical GitHub aliases. No new entries are ever
 *   needed here for new projects.
 * - Old GitHub-derived ids (project-<owner>-<repo>) stay valid as deep-link
 *   aliases. Historical aliases belong to their Notion page id, so they survive
 *   a GitHub URL change and can never be taken by another record's Slug.
 * Pure module: no imports, safe to load from Node tests and Vite. */

/** Frozen: the historical public id of each existing Notion record (by page id). */
const HISTORICAL_SLUG_BY_NOTION_ID: Readonly<Record<string, string>> = {
  '3f2dbce01b30816189c3d6b201ffa418': 'rome-transport',
  '406dbce01b30817aa75fd9945fc3a16e': 'rome-mobility-intelligence',
  '406dbce01b3081e4a7a8e7b2a87310ea': 'fts-eu-grants',
  '305dbce01b3080a09747c261b6447822': 'ispra-waste',
  '323dbce01b3081a687d5da5f28be4a62': 'quaero',
  '315dbce01b3080a8bc62f13d508d1f13': 'openbdap',
  '314dbce01b308075bbaaf648f7a7ce51': 'streaming-benchmark',
  '2cadbce01b30805eadaef86669f3d66b': 'streaming-metadata',
  '429dbce01b30812d8386f560ab2c8107': 'dataciviclab-platform',
  '407dbce01b3081a08479cc8416362f21': 'interview-copilot',
  '2cadbce01b3080e58baec0bbf0f71168': 'audience-segmentation-growth-intelligence'
};

/** Frozen: historical GitHub URL aliases (including entries not currently published). */
export const CANONICAL_SLUG_BY_GITHUB_URL: Readonly<Record<string, string>> = {
  'https://github.com/matteocavo/rome-public-transport-reliability': 'rome-transport',
  'https://github.com/matteocavo/rome-mobility-intelligence': 'rome-mobility-intelligence',
  'https://github.com/matteocavo/interview-copilot': 'interview-copilot',
  'https://github.com/matteocavo/fts-eu-grants': 'fts-eu-grants',
  'https://github.com/matteocavo/fts-eu-grants-powerbi': 'fts-eu-grants',
  'https://github.com/dataciviclab/dataset-incubator/tree/main/candidates/fts-eu-grants': 'fts-eu-grants',
  'https://github.com/matteocavo/audience-segmentation-growth-intelligence': 'audience-segmentation-growth-intelligence',
  'https://github.com/dataciviclab/progetto-pilota': 'ispra-waste',
  'https://github.com/matteocavo/Quaero': 'quaero',
  'https://github.com/dataciviclab/openbdap-saldi-storico-stato': 'openbdap',
  'https://github.com/matteocavo/Streaming_Competitive_Benchmark': 'streaming-benchmark',
  'https://github.com/matteocavo/streaming-metadata-analytics': 'streaming-metadata',
  'https://github.com/dataciviclab/data-explorer': 'dataciviclab-platform'
};

/** Static DOM ids of the page and id namespaces a project slug must never take. */
export const RESERVED_DOM_IDS: readonly string[] = [
  'hero-tech-card', 'mobile-obj-filter-select', 'mobile-tech-filter-select', 'objective-filter-select',
  'preview-about', 'preview-contact', 'preview-hero', 'preview-process', 'preview-projects',
  'preview-services', 'preview-skills', 'legal-document-title'
];
export const RESERVED_ID_PREFIXES: readonly string[] = ['preview-', 'project-details-title-'];

const SLUG_FORMAT = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** Shape of a generated id: reserved for ids derived from Notion page ids, never accepted as a Slug. */
const GENERATED_FORMAT = /^project-[0-9a-f]{12}$/;

const notionKey = (id: unknown): string => (typeof id === 'string' ? id.replace(/-/g, '').toLowerCase() : '');

/** Historical rule, unchanged: a GitHub URL maps to its historical alias, or to project-<owner>-<repo>. */
export function slugForGithubUrl(githubUrl: string): string {
  const url = new URL(githubUrl);
  const path = url.pathname.replace(/\/+$/, '').replace(/\.git$/i, '');
  const canonical = `https://github.com${path}`;
  const known = Object.entries(CANONICAL_SLUG_BY_GITHUB_URL).find(([key]) => key.toLowerCase() === canonical.toLowerCase());
  if (known) return known[1];
  return `project-${path.slice(1).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
}

/** Id for a project without a Slug: derived from the immutable Notion page id. */
export function generatedSlug(notionId: unknown): string | null {
  const key = notionKey(notionId);
  return /^[0-9a-f]{12,}$/.test(key) ? `project-${key.slice(-12)}` : null;
}

export function historicalSlugForNotionId(notionId: unknown): string | null {
  return HISTORICAL_SLUG_BY_NOTION_ID[notionKey(notionId)] ?? null;
}

export function isReservedDomId(slug: string): boolean {
  return RESERVED_DOM_IDS.includes(slug) || RESERVED_ID_PREFIXES.some((prefix) => slug.startsWith(prefix));
}

export interface IdentityInput {
  id: string;
  github?: string | null;
  slug?: string | null;
}

export interface ResolvedIdentity {
  slug: string;
  aliases: string[];
  source: 'historical' | 'notion-slug' | 'generated';
  errors: string[];
  warnings: string[];
}

const legacyGithubSlug = (github: unknown): string | null => {
  if (typeof github !== 'string') return null;
  try { return slugForGithubUrl(github); } catch { return null; }
};
/** The GitHub-derived id ignoring the historical map (ids that were generated before a mapping existed). */
const rawGithubSlug = (github: unknown): string | null => {
  if (typeof github !== 'string') return null;
  try {
    const path = new URL(github).pathname.replace(/\/+$/, '').replace(/\.git$/i, '');
    return `project-${path.slice(1).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  } catch { return null; }
};

/** Frozen ownership of every historical id and alias, by Notion page id, computed from the two
 * registries above: the historical id, the generated id of the historical page, and the
 * GitHub-derived id of every historical GitHub URL of that project. These stay owned by the same
 * record whatever its current GitHub URL and whether or not it is published (Portfolio Ready). */
const HISTORICAL_OWNER_BY_ALIAS: ReadonlyMap<string, string> = (() => {
  const owner = new Map<string, string>();
  const keyBySlug = new Map(Object.entries(HISTORICAL_SLUG_BY_NOTION_ID).map(([key, slug]) => [slug, key]));
  for (const [key, slug] of Object.entries(HISTORICAL_SLUG_BY_NOTION_ID)) {
    owner.set(slug, key);
    owner.set(`project-${key.slice(-12)}`, key);
  }
  for (const [url, slug] of Object.entries(CANONICAL_SLUG_BY_GITHUB_URL)) {
    const key = keyBySlug.get(slug);
    const alias = rawGithubSlug(url);
    if (key && alias && !owner.has(alias)) owner.set(alias, key);
  }
  return owner;
})();
const HISTORICAL_SLUGS = new Set(Object.values(HISTORICAL_SLUG_BY_NOTION_ID));

/** Resolves every record's public id at once, so collisions are detected consistently.
 * Errors mark data the sync must not publish; the runtime still gets a deterministic id.
 *
 * Ownership of ids and aliases is settled before any Slug is assigned, with this precedence:
 *   1. historical ids and aliases (frozen, by Notion page id, published or not);
 *   2. the generated id of each record (project-<last 12 hex of its Notion page id>);
 *   3. the GitHub-derived ids of each record's current GitHub URL; an alias claimed by more than
 *      one record goes to none of them, with a warning on each.
 * A Slug may never take an id or alias owned by another record. Every alias a record loses to a
 * conflict is reported as a warning, never dropped silently.
 *
 * Aliases a new project (outside the historical registry) keeps without any registry: its
 * generated id, always, and the GitHub-derived id of its current GitHub URL. After a GitHub URL
 * change the previous GitHub-derived alias is no longer served; the validator warns about it by
 * comparing with the previous export. Its public id (Slug or generated) never depends on GitHub. */
export function resolveProjectIdentities(records: readonly IdentityInput[]): Map<string, ResolvedIdentity> {
  const result = new Map<string, ResolvedIdentity>();
  const warningsByKey = new Map<string, string[]>();
  const warnFor = (key: string, message: string) => { const list = warningsByKey.get(key) ?? []; if (!list.includes(message)) list.push(message); warningsByKey.set(key, list); };

  // --- 1. Ownership of every id and alias, before any Slug is considered ---------------
  const owner = new Map<string, string>(HISTORICAL_OWNER_BY_ALIAS);
  for (const record of records) {
    const key = notionKey(record.id);
    const generated = generatedSlug(record.id);
    if (generated && !owner.has(generated)) owner.set(generated, key);
  }
  const githubClaims = new Map<string, Set<string>>();
  for (const record of records) {
    const key = notionKey(record.id);
    if (!key) continue;
    for (const alias of [legacyGithubSlug(record.github), rawGithubSlug(record.github)]) {
      if (!alias) continue;
      const current = owner.get(alias);
      if (current === key) continue;
      if (current !== undefined) { warnFor(key, `deep-link alias "${alias}" (from the GitHub URL) belongs to another project and is not assigned to this one.`); continue; }
      if (isReservedDomId(alias)) { warnFor(key, `deep-link alias "${alias}" (from the GitHub URL) is reserved by the page and is not assigned.`); continue; }
      const claimers = githubClaims.get(alias) ?? new Set<string>();
      claimers.add(key);
      githubClaims.set(alias, claimers);
    }
  }
  const CONTESTED = '\u0000contested';
  for (const [alias, claimers] of githubClaims) {
    if (claimers.size === 1) owner.set(alias, [...claimers][0]);
    else {
      owner.set(alias, CONTESTED);
      for (const key of claimers) warnFor(key, `deep-link alias "${alias}" (from the GitHub URL) is shared with another project and is not assigned to either.`);
    }
  }

  // --- 2. Public ids. Deterministic order: historical records first, then by Notion id ---
  const ordered = [...records].sort((a, b) => {
    const ha = historicalSlugForNotionId(a.id) ? 0 : 1;
    const hb = historicalSlugForNotionId(b.id) ? 0 : 1;
    return ha - hb || notionKey(a.id).localeCompare(notionKey(b.id));
  });
  const taken = new Set<string>();

  for (const record of ordered) {
    const key = notionKey(record.id);
    const errors: string[] = [];
    const warnings: string[] = [];
    const historical = historicalSlugForNotionId(record.id);
    const generated = generatedSlug(record.id);
    const requested = typeof record.slug === 'string' && record.slug.trim() !== '' ? record.slug.trim() : null;
    let slug: string | null = null;
    let source: ResolvedIdentity['source'] = 'generated';

    if (historical) {
      slug = historical;
      source = 'historical';
      if (requested && requested !== historical) warnings.push(`Slug "${requested}" is ignored: this project keeps its historical id "${historical}".`);
    } else if (requested) {
      const requestedOwner = owner.get(requested);
      if (!SLUG_FORMAT.test(requested) || requested.length < 3 || requested.length > 60) errors.push(`Slug "${requested}" is not valid (lowercase letters, digits and single hyphens, 3-60 characters).`);
      else if (HISTORICAL_SLUGS.has(requested)) errors.push(`Slug "${requested}" is reserved for a historical project.`);
      else if (isReservedDomId(requested)) errors.push(`Slug "${requested}" is reserved by the page.`);
      else if (requestedOwner !== undefined && requestedOwner !== key) errors.push(`Slug "${requested}" is already a deep link of another project.`);
      else if (GENERATED_FORMAT.test(requested) && requested !== generated) errors.push(`Slug "${requested}" has the shape of a generated id (project-<12 hex>), which is reserved.`);
      else if (taken.has(requested)) errors.push(`Slug "${requested}" is already used by another project.`);
      else { slug = requested; source = 'notion-slug'; }
    }
    if (!slug) {
      slug = generated;
      source = 'generated';
      if (!slug) errors.push('the Notion page id is missing or invalid, no stable id can be generated.');
      else if (!requested) warnings.push(`no Slug set: published with the generated id "${slug}".`);
    }
    if (slug && taken.has(slug)) {
      errors.push(`id "${slug}" is already used by another project.`);
      slug = `${slug}-${key.slice(0, 6) || 'x'}`;
    }
    const finalSlug = slug ?? `project-unknown-${result.size}`;
    taken.add(finalSlug);
    result.set(record.id, { slug: finalSlug, aliases: [], source, errors, warnings });
  }

  // --- 3. Aliases: everything this record owns, except its own public id --------------
  for (const record of records) {
    const key = notionKey(record.id);
    const identity = result.get(record.id)!;
    if (!key) continue;
    identity.aliases = [...owner].filter(([alias, ownerKey]) => ownerKey === key && alias !== identity.slug).map(([alias]) => alias).sort();
    identity.warnings.push(...(warningsByKey.get(key) ?? []));
  }
  return result;
}

/** Deep-link target of a #hash: the project whose public id it is, else the one owning it as an alias. */
export function findByPublicId<T extends { id: string; aliases?: readonly string[] }>(projects: readonly T[], hash: string): T | undefined {
  return projects.find((p) => p.id === hash) ?? projects.find((p) => p.aliases?.includes(hash));
}
