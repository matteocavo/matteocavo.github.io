import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const server = await createServer({ root: fileURLToPath(new URL('../', import.meta.url)), server: { middlewareMode: true }, appType: 'custom' });
try {
  const { buildProjects, selectFlagship, slugForGithubUrl } = await server.ssrLoadModule('/src/data/liveData.ts');
  const { findByPublicId } = await server.ssrLoadModule('/src/data/projectIdentity.ts');
  const { PROJECT_EVIDENCE, formatVerifiedMetric } = await server.ssrLoadModule('/src/data/projectEvidence.ts');
  const { getCategoriesForTool, reportUnmappedTools } = await server.ssrLoadModule('/src/data/techCategories.ts');
  const { splitBilingualNotes } = await server.ssrLoadModule('/src/data/bilingualNotes.ts');
  const { PROJECT_BUSINESS_OBJECTIVES_MAP } = await server.ssrLoadModule('/src/data/portfolioData.ts');
  // Single source of truth: the repo-root export written by sync-notion.yml (served to dev/preview by vite.config.ts).
  const records = JSON.parse(await readFile(new URL('../../data/projects.json', import.meta.url), 'utf8'));
  for (const record of records) {
    const [mapped] = buildProjects([record]);
    if (!mapped) continue;
    const notes = splitBilingualNotes(record.notes);
    assert.equal(mapped.notesIt, notes.it);
    assert.equal(mapped.notesEn, notes.en);
    const dataset = splitBilingualNotes(record.dataset);
    assert.equal(mapped.datasetIt, dataset.it);
    assert.equal(mapped.datasetEn, dataset.en);
  }
  const ready = records.filter(r => r.status === 'Portfolio Ready');
  const projects = buildProjects(records);
  assert.equal(projects.length, ready.length);
  // Output Type: Notion value when set, URL fallback otherwise; works with exports with or without the field.
  const { resolveOutputType, safeHttpUrl, isPowerBiUrl } = await server.ssrLoadModule('/src/data/outputTypes.ts');
  for (const record of ready) {
    const [mapped] = buildProjects([record]);
    assert.equal(mapped.dashboardUrl, safeHttpUrl(record.dashboard));
    assert.equal(mapped.outputType, resolveOutputType(record.outputType, record.dashboard));
  }
  // The Power BI dashboard count stays tied to real Power BI reports, whatever the label.
  assert.equal(projects.filter(p => p.dashboardType === 'live_powerbi').length, projects.filter(p => isPowerBiUrl(p.dashboardUrl)).length);
  const sample = ready.find(r => isPowerBiUrl(r.dashboard));
  const [relabelled] = buildProjects([{ ...sample, outputType: 'Web Platform' }]);
  assert.equal(relabelled.outputType, 'web_platform');
  assert.equal(relabelled.dashboardType, 'live_powerbi');
  const [mislabelled] = buildProjects([{ ...sample, dashboard: 'https://explorer.example.org/', outputType: 'Power BI' }]);
  assert.equal(mislabelled.outputType, 'power_bi');
  assert.notEqual(mislabelled.dashboardType, 'live_powerbi');
  const [unsafe] = buildProjects([{ ...sample, dashboard: 'javascript:alert(1)', outputType: 'Web Platform' }]);
  assert.equal(unsafe.dashboardUrl, null);
  assert.equal(unsafe.outputType, null);
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
  assert.deepEqual(buildProjects([...records].reverse()).map(p => p.id).sort(), projects.map(p => p.id).sort());
  // Identity: historical ids are pinned to their Notion records; new projects need no code mapping.
  const HISTORICAL = { '3f2dbce0-1b30-8161-89c3-d6b201ffa418': 'rome-transport', '406dbce0-1b30-817a-a75f-d9945fc3a16e': 'rome-mobility-intelligence',
    '406dbce0-1b30-81e4-a7a8-e7b2a87310ea': 'fts-eu-grants', '305dbce0-1b30-80a0-9747-c261b6447822': 'ispra-waste', '323dbce0-1b30-81a6-87d5-da5f28be4a62': 'quaero',
    '315dbce0-1b30-80a8-bc62-f13d508d1f13': 'openbdap', '314dbce0-1b30-8075-bbaa-f648f7a7ce51': 'streaming-benchmark', '2cadbce0-1b30-805e-adae-f86669f3d66b': 'streaming-metadata',
    '429dbce0-1b30-812d-8386-f560ab2c8107': 'dataciviclab-platform' };
  for (const p of projects) {
    if (HISTORICAL[p.notionId]) assert.equal(p.id, HISTORICAL[p.notionId], `historical id changed for ${p.notionId}`);
    // Objectives: Notion when set, else the historical mapping, else none ("All" only) — never a failure.
    if (!p.businessObjectives.length) console.warn(`[objectives] "${p.id}" has no Business Objectives: listed under "All" only.`);
  }
  for (const [notionId, slug] of Object.entries(HISTORICAL)) {
    const r = ready.find((x) => x.id === notionId);
    // With the Notion multi-select empty, a historical project keeps exactly its historical objectives.
    if (r && !r.businessObjectives?.length) assert.deepEqual(buildProjects([r])[0].businessObjectives, PROJECT_BUSINESS_OBJECTIVES_MAP[slug]);
  }
  // A new Portfolio Ready record (no Slug, unmapped GitHub URL, no objectives) is published, can be flagship, and its old GitHub-derived id stays a deep-link alias.
  const fresh = { ...ready[0], id: 'aaaaaaaa-1b30-8000-9000-0123456789ab', title: 'Brand new project', github: 'https://github.com/example/brand-new.project', slug: null, businessObjectives: [], isFlagship: true };
  const mixed = buildProjects([...ready.map((r) => ({ ...r, isFlagship: false })), fresh]);
  const newProject = mixed.find((p) => p.notionId === fresh.id);
  assert.equal(newProject.id, 'project-0123456789ab');
  assert.deepEqual(newProject.businessObjectives, []);
  assert.ok(newProject.aliases.includes('project-example-brand-new-project'));
  assert.equal(selectFlagship(mixed).notionId, fresh.id);
  assert.equal(new Set(mixed.map((p) => p.id)).size, mixed.length);
  const withSlug = buildProjects([...ready, { ...fresh, slug: 'brand-new', businessObjectives: ['Decision Support & BI', 'Unknown'] }]).find((p) => p.notionId === fresh.id);
  assert.equal(withSlug.id, 'brand-new');
  assert.deepEqual(withSlug.businessObjectives, ['decision-support-bi']);
  // Deep links (Codex F1/F2): a new Slug cannot take DataCivicLab's aliases, which still open DataCivicLab, also after a repository rename.
  const dcl = ready.find((r) => HISTORICAL[r.id] === 'dataciviclab-platform');
  if (dcl) {
    for (const taken of ['project-f560ab2c8107', 'project-dataciviclab-data-explorer']) {
      const site = buildProjects([...ready, { ...fresh, isFlagship: false, slug: taken }]);
      assert.equal(findByPublicId(site, taken).notionId, dcl.id, `#${taken} must open DataCivicLab`);
      assert.notEqual(site.find((p) => p.notionId === fresh.id).id, taken);
    }
    const renamed = buildProjects(ready.map((r) => r.id === dcl.id ? { ...r, github: 'https://github.com/dataciviclab/platform' } : r));
    for (const hash of ['dataciviclab-platform', 'project-dataciviclab-data-explorer', 'project-dataciviclab-platform', 'project-f560ab2c8107']) assert.equal(findByPublicId(renamed, hash).notionId, dcl.id, `#${hash}`);
  }
  // Every id and alias of the current site points to exactly one project.
  const links = projects.flatMap((p) => [p.id, ...p.aliases].map((l) => [l, p.id]));
  assert.equal(new Set(links.map(([l]) => l)).size, links.length);
  // Changing the GitHub URL of a historical record does not change its id.
  const moved = ready.find((r) => HISTORICAL[r.id] === 'rome-transport');
  assert.equal(buildProjects([{ ...moved, github: 'https://github.com/someone/renamed-repo' }])[0].id, 'rome-transport');
  // Exactly one Notion flagship among Portfolio Ready projects, and it is the one rendered.
  const flagged = ready.filter(r => r.isFlagship === true);
  assert.equal(flagged.length, 1, `expected exactly one Portfolio Flagship, found ${flagged.length}`);
  assert.equal(selectFlagship(projects).githubUrl, flagged[0].github);
  const unflagged = projects.map(p => ({ ...p, isFlagship: false }));
  assert.equal(selectFlagship(unflagged).id, 'rome-transport');
  // Intentional negative scenario: every project flagged. The multi-flagship warning is expected here,
  // so capture it and assert it fired instead of printing it as if the real data were wrong.
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));
  try {
    assert.equal(selectFlagship(unflagged.map(p => ({ ...p, isFlagship: true }))).id, 'rome-transport');
  } finally { console.warn = originalWarn; }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /^\[Flagship Selection\] \d+ projects are marked isFlagship=true/);
  assert.equal(selectFlagship(projects.map(p => ({ ...p, isFlagship: p.id === 'quaero' }))).id, 'quaero');
  assert.equal(selectFlagship([]), null);
  assert.equal(selectFlagship(unflagged.filter(p => p.id !== 'rome-transport')).id,
    selectFlagship([...unflagged].reverse().filter(p => p.id !== 'rome-transport')).id);
  assert.equal(slugForGithubUrl('https://github.com/MatteoCavo/ROME-MOBILITY-INTELLIGENCE.git/'), 'rome-mobility-intelligence');
  assert.notEqual(slugForGithubUrl('https://github.com/a/demo'), slugForGithubUrl('https://github.com/b/demo'));
  for (const url of ['https://github.com/dataciviclab/dataset-incubator/tree/main/candidates/fts-eu-grants', 'https://github.com/matteocavo/fts-eu-grants-powerbi']) assert.equal(slugForGithubUrl(url), 'fts-eu-grants');
  assert.ok(projects.find(p => p.id === 'fts-eu-grants'));
  const rmi = PROJECT_EVIDENCE['https://github.com/matteocavo/rome-mobility-intelligence'];
  const core = PROJECT_EVIDENCE['https://github.com/matteocavo/rome-public-transport-reliability'];
  assert.deepEqual(rmi.metrics.map(m => formatVerifiedMetric(m, 'en')), ['9,975,703', '0.9565', '0.7842', '0.7991', '0.7916', '0.9717', '0.8742']);
  assert.equal(formatVerifiedMetric(rmi.metrics[0], 'it'), '9.975.703');
  assert.equal(rmi.metrics.filter(m => m.scope === 'dataset').length, 1);
  assert.equal(rmi.metrics.filter(m => m.scope === 'test-classification').length, 6);
  assert.equal(core.metrics.find(m => m.id === 'f1').value, 0.8283);
  assert(rmi.contextIt.includes('p ≥ 0,35'));
  assert(rmi.stackIt.includes('può'));
  assert(rmi.metrics[1].labelIt.includes('TEST · Accuratezza'));
  assert.equal(rmi.evaluation.testRows, 25000);
  assert.equal(rmi.evaluation.threshold, 0.35);
  assert.equal(core.relatedGithubUrl, projects.find(p => p.id === 'rome-mobility-intelligence').githubUrl);
  assert.equal(rmi.relatedGithubUrl, projects.find(p => p.id === 'rome-transport').githubUrl);
  assert.match(rmi.sourceUrl, /blob\/[a-f0-9]{40}\/docs\/REAL_MODEL_EVALUATION.md$/);
  for (const tool of ['Render', 'Render Free', 'GitHub Pages']) assert.deepEqual(getCategoriesForTool(tool), []);
  assert.deepEqual(reportUnmappedTools([{ tools: ['Render', 'Render Free', 'GitHub Pages', 'Neon'] }]), []);
  assert.equal(getCategoriesForTool('Neon')[0].id, 'sql-modeling');
  console.log(`PASS: ${projects.length} projects, stable identity/order, flagship scenarios, metrics/scopes/locales, provenance, Rome relationships, hosting categories`);
} finally { await server.close(); }
