import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const server = await createServer({ root: fileURLToPath(new URL('../', import.meta.url)), server: { middlewareMode: true }, appType: 'custom' });
try {
  const { buildProjects, selectFlagship, slugForGithubUrl } = await server.ssrLoadModule('/src/data/liveData.ts');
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
  // Every project must resolve to a canonical slug (deep links, objective filters); a Notion GitHub URL change must fail here.
  for (const p of projects) assert.ok(PROJECT_BUSINESS_OBJECTIVES_MAP[p.id], `non-canonical project id "${p.id}" (${p.githubUrl}): add its GitHub URL to CANONICAL_SLUG_BY_GITHUB_URL`);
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
