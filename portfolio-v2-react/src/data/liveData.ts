// =============================================================================
// PHASE 3: LIVE DATA ADAPTER
// Maps the real Notion/GitHub sync output onto the shapes the approved
// Google AI Studio frontend already consumes (NotionProjectData /
// SecondaryRepoData / RawGithubRepo from portfolioData.ts).
//
// Nothing here invents KPI values, metrics or descriptions: every field
// either passes a real value through unchanged, or is mechanically derived
// from real fields already present (a slug from a GitHub URL, a category
// label from the real `tools` array). Fields the real data simply doesn't
// have (per-language title/dataset/notes, true-numeric keyKPI values) are
// NOT fabricated — the single real string is reused for both IT/EN.
// Unstructured keyKPIs remain labels. Reviewed numeric evidence is supplied
// separately by projectEvidence.ts, with pinned sources and evaluation scope.
//
// DATA LOADING STRATEGY (Phase 3 Priority 1 finalization):
// This module performs a RUNTIME FETCH of data/projects.json and
// data/github-repos.json, never a build-time static import. That choice is
// deliberate: the production GitHub Actions workflow (sync-notion.yml) runs
// hourly and commits straight to the two JSON files, independent of any
// React/Vite build. If this module statically imported those JSON files,
// Vite would bundle a frozen snapshot into the JS at build time, and every
// Notion edit would then need a full `npm run build` + redeploy to ever
// reach the live site. With a runtime fetch, each page load re-requests the
// JSON directly, so a sync-notion.yml commit becomes visible to visitors on
// their next page load — no JS rebuild required, and the frontend can never
// get stuck permanently displaying a frozen snapshot.
//
// For local development and `vite preview`, the canonicalPortfolioData
// plugin in vite.config.ts serves the same repo-root `data/*.json` files at
// the same URLs (and copies them into dist/data/), so there is no separate
// fixture copy that can drift from the Notion-synced data.
// =============================================================================

import { NotionProjectData, SecondaryRepoData, RawGithubRepo, BUSINESS_OBJECTIVES, BusinessObjectiveId, PROJECT_BUSINESS_OBJECTIVES_MAP } from './portfolioData';
import { splitBilingualNotes } from './bilingualNotes';
import { resolveOutputType, safeHttpUrl } from './outputTypes';
import { resolveProjectIdentities, slugForGithubUrl } from './projectIdentity';

// Re-exported for existing callers (tests, validator): historical GitHub-derived id rule.
export { slugForGithubUrl };
import {
  computeTechCategoryStats,
  deriveHighlightCategory,
  reportUnmappedTools,
  TechCategoryStat
} from './techCategories';

// ---------------------------------------------------------------------------
// Real schema shapes (as produced by scripts/fetch-notion.js and
// scripts/fetch-github-repos.js in the production repo). Kept loose/partial
// on purpose: we only read fields we actually use.
// ---------------------------------------------------------------------------
export interface RealProjectRecord {
  id: string;
  title: string;
  businessGoal?: string;
  businessGoalIt: string;
  businessGoalEn: string;
  status: string;
  tools: string[];
  keyKPIs: string[];
  github: string;
  dashboard: string | null;
  dataset: string;
  date: string;
  notes: string;
  image: string;
  // Added by the Phase 3 Priority 2 fetch-notion.js patch. Optional because
  // production data/projects.json will not carry this field until that
  // patched script is committed, pushed, and the next hourly sync runs.
  isFlagship?: boolean;
  // Notion "Output Type" select (optional): null when empty, absent in exports
  // written before the field was synced.
  outputType?: string | null;
  // Optional Notion "Slug" (Text) and "Business Objectives" (Multi-select): absent in older exports.
  slug?: string | null;
  businessObjectives?: string[];
}

interface RealGithubRepoRecord {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  topics: string[];
  stargazers_count: number;
  updated_at: string;
  archived?: boolean;
  fork?: boolean;
  owner: { login: string };
}

// Project ids (historical registry, GitHub aliases, Notion Slug, generated ids)
// are resolved in projectIdentity.ts, shared by runtime, validator and tests.

/** The stable fallback flagship: identified by its real, canonical GitHub
 *  repository URL (Phase 3 Priority 2 requirement), not a hardcoded Notion id. */
const FALLBACK_FLAGSHIP_GITHUB_URL = 'https://github.com/matteocavo/rome-public-transport-reliability';

function inferDashboardType(dashboardUrl: string | null): 'pdf' | 'live_powerbi' | 'internal' | null {
  if (!dashboardUrl) return null;
  if (dashboardUrl.toLowerCase().endsWith('.pdf')) return 'pdf';
  try {
    const hostname = new URL(dashboardUrl).hostname.toLowerCase();
    if (hostname === 'app.powerbi.com' || hostname.endsWith('.app.powerbi.com')) {
      return 'live_powerbi';
    }
  } catch {
    // Non-URL values are treated as non-Power BI dashboards.
  }
  return 'internal';
}

/** Business Objectives: the Notion multi-select when it has recognised values;
 * otherwise the historical mapping (historical projects only, during migration);
 * otherwise none, so the project appears under "All" only. An empty multi-select on a
 * historical project therefore keeps its historical objectives. */
const OBJECTIVE_BY_LABEL = new Map(
  BUSINESS_OBJECTIVES.filter((o) => o.id !== 'ALL').map((o) => [o.labelEn.trim().toLowerCase(), o.id as BusinessObjectiveId])
);
export function resolveBusinessObjectives(notionValues: unknown, projectId: string): BusinessObjectiveId[] {
  const names = Array.isArray(notionValues) ? notionValues.filter((v): v is string => typeof v === 'string') : [];
  const fromNotion = [...new Set(names.map((n) => OBJECTIVE_BY_LABEL.get(n.trim().toLowerCase())).filter((id): id is BusinessObjectiveId => !!id))];
  if (fromNotion.length > 0) return fromNotion;
  return [...(PROJECT_BUSINESS_OBJECTIVES_MAP[projectId] ?? [])];
}

export function buildProjects(realProjects: RealProjectRecord[]): NotionProjectData[] {
  const ready = realProjects.filter((p) => p.status === 'Portfolio Ready');
  const identities = resolveProjectIdentities(ready.map((p) => ({ id: p.id, github: p.github, slug: p.slug })));
  return ready
    .map((p) => {
      const identity = identities.get(p.id)!;
      // Only absolute http(s) links are used; anything else means no output button.
      const dashboardUrl = safeHttpUrl(p.dashboard);
      const highlightCategoryIt = deriveHighlightCategory(p.tools, 'it');
      const highlightCategoryEn = deriveHighlightCategory(p.tools, 'en');
      return {
        id: identity.slug,
        notionId: p.id,
        aliases: identity.aliases,
        businessObjectives: resolveBusinessObjectives(p.businessObjectives, identity.slug),
        titleIt: p.title,
        titleEn: p.title,
        businessGoalIt: p.businessGoalIt,
        businessGoalEn: p.businessGoalEn,
        tools: p.tools,
        keyKPIs: p.keyKPIs,
        // Same bilingual convention as Notes / Insights; a Dataset without
        // 🇮🇹/🇬🇧 markers is used unchanged in both languages.
        datasetIt: splitBilingualNotes(p.dataset).it,
        datasetEn: splitBilingualNotes(p.dataset).en,
        date: p.date,
        notesIt: splitBilingualNotes(p.notes).it,
        notesEn: splitBilingualNotes(p.notes).en,
        githubUrl: p.github,
        dashboardUrl,
        dashboardType: inferDashboardType(dashboardUrl),
        outputType: resolveOutputType(p.outputType, dashboardUrl),
        image: p.image,
        highlightCategory: highlightCategoryEn,
        highlightCategoryIt,
        highlightCategoryEn,
        isFlagship: p.isFlagship === true ? true : undefined
      };
    });
}

function buildSecondaryRepos(
  realGithubRepos: RealGithubRepoRecord[],
  projectGithubUrls: Set<string>
): SecondaryRepoData[] {
  return realGithubRepos
    .filter((repo) => !repo.archived && !repo.fork)
    .filter((repo) => !projectGithubUrls.has(repo.html_url))
    .map((repo) => ({
      name: repo.name,
      fullName: repo.full_name,
      descriptionIt: repo.description || '',
      descriptionEn: repo.description || '',
      htmlUrl: repo.html_url,
      topics: repo.topics,
      stars: repo.stargazers_count,
      updatedAt: repo.updated_at,
      ownerType: repo.owner.login === 'matteocavo' ? 'Personal' : 'Organization'
    }));
}

function buildRawGithubRepos(realGithubRepos: RealGithubRepoRecord[]): RawGithubRepo[] {
  return realGithubRepos
    .filter((repo) => !repo.archived && !repo.fork)
    .map((repo) => ({
      name: repo.name,
      fullName: repo.full_name,
      descriptionIt: repo.description || '',
      descriptionEn: repo.description || '',
      htmlUrl: repo.html_url,
      topics: repo.topics,
      stars: repo.stargazers_count,
      updatedAt: repo.updated_at,
      pushedAt: repo.updated_at,
      ownerType: repo.owner.login === 'matteocavo' ? 'Personal' : 'Organization',
      ownerLogin: repo.owner.login
    }));
}

// ---------------------------------------------------------------------------
// Phase 3 Priority 2 — dynamic flagship selection.
//
// Rules:
//  - Exactly one eligible (Portfolio Ready) project with isFlagship === true -> use it.
//  - Zero -> deterministic fallback: the project whose githubUrl matches
//    FALLBACK_FLAGSHIP_GITHUB_URL.
//  - More than one -> console.warn (dev-visible signal, never a silent pick)
//    and apply the same deterministic fallback.
// ---------------------------------------------------------------------------
export function selectFlagship(projects: NotionProjectData[]): NotionProjectData | null {
  if (projects.length === 0) return null;
  const flagged = projects.filter((p) => p.isFlagship === true);
  const fallback =
    projects.find((p) => p.githubUrl === FALLBACK_FLAGSHIP_GITHUB_URL) || [...projects].sort((a, b) => a.id.localeCompare(b.id))[0];

  if (flagged.length === 1) {
    return flagged[0];
  }
  if (flagged.length > 1) {
    console.warn(
      `[Flagship Selection] ${flagged.length} projects are marked isFlagship=true ` +
        `(${flagged.map((p) => p.id).join(', ')}). Exactly one is expected. ` +
        `Falling back to the deterministic default (${fallback.id}) until the Notion data is corrected.`
    );
  }
  return fallback;
}

export interface LiveData {
  projects: NotionProjectData[];
  projectGithubUrls: Set<string>;
  secondaryRepos: SecondaryRepoData[];
  rawRepos: RawGithubRepo[];
  flagship: NotionProjectData | null;
  techStats: TechCategoryStat[];
  unmappedTools: string[];
}

/**
 * Fetches the two live JSON files at runtime and builds every derived shape
 * App.tsx needs. `baseUrl` defaults to Vite's configured base path so this
 * resolves correctly whether the app is served from the domain root or a
 * sub-path, in both `npm run dev` and a production build.
 */
export async function fetchLiveData(baseUrl: string = import.meta.env.BASE_URL): Promise<LiveData> {
  const base = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

  const [projectsRes, reposRes] = await Promise.all([
    fetch(`${base}data/projects.json`, { cache: 'no-cache' }),
    fetch(`${base}data/github-repos.json`, { cache: 'no-cache' })
  ]);

  if (!projectsRes.ok) {
    throw new Error(`Failed to load data/projects.json (HTTP ${projectsRes.status})`);
  }
  if (!reposRes.ok) {
    throw new Error(`Failed to load data/github-repos.json (HTTP ${reposRes.status})`);
  }

  const realProjects = (await projectsRes.json()) as RealProjectRecord[];
  const realGithubRepos = (await reposRes.json()) as RealGithubRepoRecord[];

  const projects = buildProjects(realProjects);
  const projectGithubUrls = new Set(projects.map((p) => p.githubUrl));
  const secondaryRepos = buildSecondaryRepos(realGithubRepos, projectGithubUrls);
  const rawRepos = buildRawGithubRepos(realGithubRepos);
  const flagship = selectFlagship(projects);
  const techStats = computeTechCategoryStats(projects);
  const unmappedTools = reportUnmappedTools(projects);

  return {
    projects,
    projectGithubUrls,
    secondaryRepos,
    rawRepos,
    flagship,
    techStats,
    unmappedTools
  };
}
