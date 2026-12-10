// Fail-closed gate for .github/workflows/sync-notion.yml.
//
// Runs after fetch-notion.js / fetch-github-repos.js and before the commit
// step. It blocks only data that would break the site or the single-flagship
// rule. Legitimate Notion edits (new projects, text, metrics) pass; things
// that need a follow-up code change are reported as warnings, not failures.
// The stricter checks for pull requests live in scripts/test-project-data.mjs.
//
// Usage:  node scripts/validate-synced-data.mjs
// Env:    PORTFOLIO_DATA_DIR   data directory (default: repo-root data/)
//         SYNC_BASELINE_FILE   previous projects.json to compare counts with
//                              (default: `git show HEAD:data/projects.json`)
// Exit:   0 = publishable (warnings allowed), 1 = blocking errors.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const APP_ROOT = fileURLToPath(new URL('../', import.meta.url));
const REPO_ROOT = path.resolve(APP_ROOT, '..');
const DATA_DIR = path.resolve(process.env.PORTFOLIO_DATA_DIR || path.join(REPO_ROOT, 'data'));
const READY = 'Portfolio Ready';
const SHRINK_WARNING_RATIO = 0.75; // warn when fewer than 75% of the previous projects remain

const errors = [];
const warnings = [];
const escape = (s) => String(s).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const error = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const notice = (msg) => console.log(`::notice title=Notion sync validation::${escape(msg)}`);

const isString = (v) => typeof v === 'string';
const isNonEmptyString = (v) => isString(v) && v.trim() !== '';
const isStringArray = (v) => Array.isArray(v) && v.every(isString);
function isHttpUrl(v) {
  if (!isNonEmptyString(v)) return false;
  try {
    const u = new URL(v);
    return (u.protocol === 'https:' || u.protocol === 'http:') && u.pathname.replace(/\/+$/, '').split('/').filter(Boolean).length >= 2;
  } catch {
    return false;
  }
}

function readJsonArray(file) {
  const full = path.join(DATA_DIR, file);
  let text;
  try {
    text = readFileSync(full, 'utf8');
  } catch {
    error(`${file} is missing (${full}).`);
    return null;
  }
  let data;
  try {
    data = JSON.parse(text);
  } catch (e) {
    error(`${file} is not valid JSON: ${e.message}`);
    return null;
  }
  if (!Array.isArray(data)) {
    error(`${file} must be a JSON array, got ${data === null ? 'null' : typeof data}.`);
    return null;
  }
  return data;
}

// --- 1. Structure of the raw export -----------------------------------------
const records = readJsonArray('projects.json');
const repos = readJsonArray('github-repos.json');

let ready = [];
if (records) {
  if (records.length === 0) error('projects.json is empty: the Notion export returned no projects.');
  records.forEach((r, i) => {
    if (r === null || typeof r !== 'object' || Array.isArray(r)) error(`projects.json[${i}] is not an object.`);
  });
  const objects = records.filter((r) => r && typeof r === 'object' && !Array.isArray(r));
  const others = objects.filter((r) => r.status !== READY);
  if (others.length) {
    notice(`${others.length} project(s) not in "${READY}" are ignored by the site: ${others.map((r) => `${r.title ?? '?'} (${r.status ?? 'no status'})`).join(', ')}`);
  }
  ready = objects.filter((r) => r.status === READY);
  if (records.length > 0 && ready.length === 0) error(`projects.json has no "${READY}" projects.`);

  ready.forEach((r) => {
    const label = `project "${isNonEmptyString(r.title) ? r.title : r.id ?? '?'}"`;
    if (!isNonEmptyString(r.id)) error(`${label}: missing Notion id.`);
    if (!isNonEmptyString(r.title)) error(`${label}: missing title.`);
    if (!isHttpUrl(r.github)) error(`${label}: GitHub URL is missing or invalid (${JSON.stringify(r.github)}).`);
    if (!isStringArray(r.tools)) error(`${label}: tools must be an array of strings.`);
    if (!isStringArray(r.keyKPIs)) error(`${label}: keyKPIs must be an array of strings.`);
    if (typeof r.isFlagship !== 'boolean') error(`${label}: isFlagship must be true or false.`);
    for (const field of ['businessGoalIt', 'businessGoalEn', 'dataset', 'notes']) {
      if (!isString(r[field])) error(`${label}: ${field} must be a string.`);
    }
    for (const field of ['dashboard', 'image', 'date', 'outputType']) {
      if (r[field] !== null && r[field] !== undefined && !isString(r[field])) error(`${label}: ${field} must be a string or null.`);
    }
  });

  const notionIds = ready.map((r) => r.id).filter(isNonEmptyString);
  const dupNotion = notionIds.filter((id, i) => notionIds.indexOf(id) !== i);
  if (dupNotion.length) error(`duplicate Notion ids: ${[...new Set(dupNotion)].join(', ')}`);

  const flagged = ready.filter((r) => r.isFlagship === true);
  if (flagged.length !== 1) {
    error(`expected exactly one Portfolio Flagship among "${READY}" projects, found ${flagged.length}${flagged.length ? `: ${flagged.map((r) => r.title).join(', ')}` : ''}.`);
  }
}

if (repos) {
  if (repos.length === 0) warn('github-repos.json is empty: no secondary repositories will be shown.');
  repos.forEach((r, i) => {
    const label = `github-repos.json[${i}]${r && isString(r.full_name) ? ` (${r.full_name})` : ''}`;
    if (r === null || typeof r !== 'object' || Array.isArray(r)) return error(`${label} is not an object.`);
    if (!isNonEmptyString(r.name)) error(`${label}: missing name.`);
    if (!isString(r.full_name) || !/^[^/\s]+\/[^/\s]+$/.test(r.full_name)) error(`${label}: full_name must be "owner/repo".`);
    if (!isHttpUrl(r.html_url)) error(`${label}: html_url is missing or invalid.`);
    if (!isStringArray(r.topics)) error(`${label}: topics must be an array of strings.`);
    if (typeof r.stargazers_count !== 'number') error(`${label}: stargazers_count must be a number.`);
    if (!isNonEmptyString(r.updated_at)) error(`${label}: missing updated_at.`);
    if (!r.owner || !isNonEmptyString(r.owner.login)) error(`${label}: missing owner.login.`);
    if (r.description !== null && r.description !== undefined && !isString(r.description)) error(`${label}: description must be a string or null.`);
    for (const flag of ['archived', 'fork']) {
      if (r[flag] !== undefined && typeof r[flag] !== 'boolean') error(`${label}: ${flag} must be true or false.`);
    }
  });
}

// --- 2. Same transformation the site runs (only if the structure is sound) ---
if (errors.length === 0) {
  const server = await createServer({ root: APP_ROOT, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { fetchLiveData, slugForGithubUrl } = await server.ssrLoadModule('/src/data/liveData.ts');
    const { PROJECT_BUSINESS_OBJECTIVES_MAP } = await server.ssrLoadModule('/src/data/portfolioData.ts');

    // Feed fetchLiveData the local files instead of the network, so the check
    // exercises exactly the code path the browser runs.
    const originalFetch = globalThis.fetch;
    const originalWarn = console.warn;
    const runtimeWarnings = [];
    globalThis.fetch = async (url) => {
      const file = path.basename(String(url));
      const body = readFileSync(path.join(DATA_DIR, file), 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(body) };
    };
    console.warn = (...args) => runtimeWarnings.push(args.join(' '));
    let live;
    try {
      live = await fetchLiveData('/');
    } catch (e) {
      error(`the site's data transformation failed: ${e.message}`);
    } finally {
      globalThis.fetch = originalFetch;
      console.warn = originalWarn;
    }
    runtimeWarnings.forEach((w) => warn(`site runtime warning: ${w}`));

    if (live) {
      const ids = live.projects.map((p) => p.id);
      const dupIds = ids.filter((id, i) => ids.indexOf(id) !== i);
      if (dupIds.length) error(`duplicate project ids after transformation: ${[...new Set(dupIds)].join(', ')}`);
      if (live.projects.length !== ready.length) error(`the site would show ${live.projects.length} projects, the export has ${ready.length} "${READY}" projects.`);

      const declared = ready.find((r) => r.isFlagship === true);
      const declaredId = declared ? slugForGithubUrl(declared.github) : null;
      if (!live.flagship) error('the site would show no flagship project.');
      else if (declaredId && live.flagship.id !== declaredId) error(`the site would show "${live.flagship.id}" as flagship, Notion declares "${declaredId}".`);

      for (const p of live.projects) {
        if (!PROJECT_BUSINESS_OBJECTIVES_MAP[p.id]) {
          warn(`new or renamed GitHub URL ${p.githubUrl} has no canonical slug (id "${p.id}"): it is published, but without objective filters and with a generated deep link. Add it to CANONICAL_SLUG_BY_GITHUB_URL and PROJECT_BUSINESS_OBJECTIVES_MAP.`);
        }
      }

      // Notion "Output Type" (optional): never blocks; flags what the site will do differently.
      const { OUTPUT_TYPES, outputTypeFromNotion, safeHttpUrl, isPowerBiUrl } = await server.ssrLoadModule('/src/data/outputTypes.ts');
      for (const r of ready) {
        const name = `project "${r.title}"`;
        const declared = isNonEmptyString(r.outputType) ? r.outputType.trim() : null;
        const type = outputTypeFromNotion(declared);
        const url = safeHttpUrl(r.dashboard);
        if (r.dashboard && !url) warn(`${name}: output URL is not an http(s) link, no output button is shown.`);
        if (declared && !type) warn(`${name}: unknown Output Type "${declared}"; the button type is inferred from the URL.`);
        if (type && !url) warn(`${name}: Output Type "${declared}" is set but there is no usable output URL, so no button is shown.`);
        if (type === 'power_bi' && url && !isPowerBiUrl(url)) warn(`${name}: Output Type is Power BI but the URL is not a Power BI report; it is labelled "${OUTPUT_TYPES.power_bi.labelEn}" but not counted as a Power BI dashboard.`);
        if (type && type !== 'power_bi' && isPowerBiUrl(url)) warn(`${name}: the URL is a Power BI report but Output Type is "${declared}"; it is still counted as a Power BI dashboard.`);
      }
    }
  } finally {
    await server.close();
  }
}

// --- 3. Shrink check against the last published export ----------------------
if (records && ready.length > 0) {
  let baselineText = null;
  try {
    baselineText = process.env.SYNC_BASELINE_FILE
      ? readFileSync(process.env.SYNC_BASELINE_FILE, 'utf8')
      : execFileSync('git', ['show', 'HEAD:data/projects.json'], { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    notice('no previous export available, project count not compared.');
  }
  if (baselineText) {
    try {
      const previous = JSON.parse(baselineText).filter((r) => r && r.status === READY).length;
      if (previous > 0 && ready.length < previous * SHRINK_WARNING_RATIO) {
        warn(`"${READY}" projects dropped from ${previous} to ${ready.length}. If unintended, check the Notion statuses and the integration's access before the next sync.`);
      }
    } catch {
      notice('previous export is not valid JSON, project count not compared.');
    }
  }
}

// --- Report -------------------------------------------------------------------
for (const w of warnings) console.log(`::warning title=Notion sync validation::${escape(w)}`);
for (const e of errors) console.log(`::error title=Notion sync validation::${escape(e)}`);
if (errors.length) {
  console.log(`Notion sync validation FAILED: ${errors.length} error(s), ${warnings.length} warning(s). Nothing will be committed.`);
  process.exit(1);
}
console.log(`Notion sync validation passed: ${ready.length} "${READY}" projects, ${repos.length} GitHub repositories, ${warnings.length} warning(s).`);
