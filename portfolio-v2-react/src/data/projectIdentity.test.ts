// Tests for projectIdentity.ts (public project ids). Run with `npm test`.
// Synthetic, deterministic inputs; the historical Notion page ids are the real ones.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  RESERVED_DOM_IDS,
  findByPublicId,
  generatedSlug,
  isReservedDomId,
  resolveProjectIdentities,
  slugForGithubUrl,
  type IdentityInput
} from './projectIdentity.ts';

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
const one = (record: IdentityInput, others: IdentityInput[] = []) => resolveProjectIdentities([...others, record]).get(record.id)!;

const HISTORICAL: Record<string, [string, string]> = {
  'rome-transport': ['3f2dbce0-1b30-8161-89c3-d6b201ffa418', 'https://github.com/matteocavo/rome-public-transport-reliability'],
  'rome-mobility-intelligence': ['406dbce0-1b30-817a-a75f-d9945fc3a16e', 'https://github.com/matteocavo/rome-mobility-intelligence'],
  'fts-eu-grants': ['406dbce0-1b30-81e4-a7a8-e7b2a87310ea', 'https://github.com/matteocavo/fts-eu-grants-powerbi'],
  'ispra-waste': ['305dbce0-1b30-80a0-9747-c261b6447822', 'https://github.com/dataciviclab/progetto-pilota'],
  quaero: ['323dbce0-1b30-81a6-87d5-da5f28be4a62', 'https://github.com/matteocavo/Quaero'],
  openbdap: ['315dbce0-1b30-80a8-bc62-f13d508d1f13', 'https://github.com/dataciviclab/openbdap-saldi-storico-stato'],
  'streaming-benchmark': ['314dbce0-1b30-8075-bbaa-f648f7a7ce51', 'https://github.com/matteocavo/Streaming_Competitive_Benchmark'],
  'streaming-metadata': ['2cadbce0-1b30-805e-adae-f86669f3d66b', 'https://github.com/matteocavo/streaming-metadata-analytics'],
  'dataciviclab-platform': ['429dbce0-1b30-812d-8386-f560ab2c8107', 'https://github.com/dataciviclab/data-explorer'],
  'interview-copilot': ['407dbce0-1b30-81a0-8479-cc8416362f21', 'https://github.com/matteocavo/interview-copilot'],
  'audience-segmentation-growth-intelligence': ['2cadbce0-1b30-80e5-8bae-c0bbf0f71168', '']
};
const NEW_A = 'aaaaaaaa-1b30-8000-9000-00000000000a';
const NEW_B = 'bbbbbbbb-1b30-8000-9000-00000000000b';

console.log('projectIdentity — historical ids');

test('all 11 historical records keep their id (9 published + Interview Copilot + Audience Segmentation)', () => {
  const records = Object.values(HISTORICAL).map(([id, github]) => ({ id, github: github || null }));
  const resolved = resolveProjectIdentities(records);
  for (const [slug, [id]] of Object.entries(HISTORICAL)) {
    assert.equal(resolved.get(id)!.slug, slug);
    assert.equal(resolved.get(id)!.source, 'historical');
    assert.deepEqual(resolved.get(id)!.errors, []);
  }
});

test('a GitHub-derived id generated before a mapping existed still resolves (DataCivicLab, 10/12/2026)', () => {
  const [id, github] = HISTORICAL['dataciviclab-platform'];
  const r = one({ id, github });
  assert.equal(r.slug, 'dataciviclab-platform');
  assert.ok(r.aliases.includes('project-dataciviclab-data-explorer'));
  assert.ok(r.aliases.includes('project-f560ab2c8107'));
});

test('changing the GitHub URL of a historical record does not change its id', () => {
  const [id] = HISTORICAL['rome-transport'];
  assert.equal(one({ id, github: 'https://github.com/someone/another-repo' }).slug, 'rome-transport');
  assert.equal(one({ id, github: null }).slug, 'rome-transport');
});

test('a Notion Slug on a historical record is ignored (warning) and the historical id is kept', () => {
  const [id, github] = HISTORICAL.quaero;
  const r = one({ id, github, slug: 'quaero-new' });
  assert.equal(r.slug, 'quaero');
  assert.equal(r.errors.length, 0);
  assert.equal(r.warnings.length, 1);
  assert.equal(one({ id, github, slug: 'quaero' }).warnings.length, 0);
});

test('historical GitHub aliases are unchanged (all FTS URLs, case and .git tolerant)', () => {
  for (const url of ['https://github.com/matteocavo/fts-eu-grants', 'https://github.com/matteocavo/fts-eu-grants-powerbi', 'https://github.com/dataciviclab/dataset-incubator/tree/main/candidates/fts-eu-grants']) assert.equal(slugForGithubUrl(url), 'fts-eu-grants');
  assert.equal(slugForGithubUrl('https://github.com/MatteoCavo/ROME-MOBILITY-INTELLIGENCE.git/'), 'rome-mobility-intelligence');
  assert.equal(slugForGithubUrl('https://github.com/matteocavo/audience-segmentation-growth-intelligence'), 'audience-segmentation-growth-intelligence');
});

test('a different record cannot appropriate a historical id, even with the historical GitHub URL', () => {
  const r = one({ id: NEW_A, github: HISTORICAL['rome-transport'][1] });
  assert.notEqual(r.slug, 'rome-transport');
  assert.ok(!r.aliases.includes('rome-transport'));
  const s = one({ id: NEW_A, github: 'https://github.com/x/y', slug: 'interview-copilot' });
  assert.notEqual(s.slug, 'interview-copilot');
  assert.equal(s.errors.length, 1);
});

console.log('projectIdentity — new projects');

test('without a Slug: generated id from the Notion page id, independent of GitHub, with a warning', () => {
  const r = one({ id: NEW_A, github: 'https://github.com/example/new-repo' });
  assert.equal(r.slug, 'project-00000000000a');
  assert.equal(r.source, 'generated');
  assert.equal(r.errors.length, 0);
  assert.equal(r.warnings.length, 1);
  assert.equal(one({ id: NEW_A, github: 'https://github.com/example/renamed' }).slug, 'project-00000000000a');
});

test('the old GitHub-derived id stays a deep-link alias, including punctuation and long names', () => {
  const r = one({ id: NEW_A, github: 'https://github.com/Some-Org/My.Long_Repository-Name.v2.git/' });
  assert.ok(r.aliases.includes('project-some-org-my-long-repository-name-v2'));
});

test('with a valid Slug: the Slug is the id, the generated id becomes an alias', () => {
  const r = one({ id: NEW_A, github: 'https://github.com/example/new-repo', slug: '  portfolio-site ' });
  assert.equal(r.slug, 'portfolio-site');
  assert.equal(r.source, 'notion-slug');
  assert.deepEqual(r.errors, []);
  assert.ok(r.aliases.includes('project-00000000000a'));
});

for (const bad of ['Portfolio', 'a', 'has space', 'double--hyphen', '-lead', 'trail-', 'àccent', 'x'.repeat(61)]) {
  test(`invalid Slug ${JSON.stringify(bad.length > 20 ? bad.slice(0, 8) + '…' : bad)} blocks (error) and falls back to the generated id`, () => {
    const r = one({ id: NEW_A, github: 'https://github.com/x/y', slug: bad });
    assert.equal(r.errors.length, 1);
    assert.equal(r.slug, 'project-00000000000a');
  });
}

for (const reserved of ['preview-projects', 'preview-contact', 'hero-tech-card', 'objective-filter-select', 'preview-anything', 'project-details-title-x']) {
  test(`page-reserved Slug "${reserved}" blocks`, () => {
    const r = one({ id: NEW_A, github: 'https://github.com/x/y', slug: reserved });
    assert.equal(r.errors.length, 1);
    assert.ok(isReservedDomId(reserved));
  });
}

test('duplicate Slug: deterministic winner by Notion id, the other blocks with an error', () => {
  const a = { id: NEW_A, github: 'https://github.com/x/a', slug: 'same-slug' };
  const b = { id: NEW_B, github: 'https://github.com/x/b', slug: 'same-slug' };
  for (const order of [[a, b], [b, a]]) {
    const resolved = resolveProjectIdentities(order);
    assert.equal(resolved.get(NEW_A)!.slug, 'same-slug');
    assert.equal(resolved.get(NEW_B)!.errors.length, 1);
    assert.equal(resolved.get(NEW_B)!.slug, 'project-00000000000b');
  }
});

test('a Slug equal to another project\'s generated id is a duplicate', () => {
  const resolved = resolveProjectIdentities([{ id: NEW_A, github: 'https://github.com/x/a' }, { id: NEW_B, github: 'https://github.com/x/b', slug: 'project-00000000000a' }]);
  assert.equal(resolved.get(NEW_A)!.slug, 'project-00000000000a');
  assert.equal(resolved.get(NEW_B)!.errors.length, 1);
  assert.notEqual(resolved.get(NEW_B)!.slug, 'project-00000000000a');
});

test('an alias shared by two records goes to neither, with a warning on both (never silent)', () => {
  const resolved = resolveProjectIdentities([
    { id: NEW_A, github: 'https://github.com/x/shared' },
    { id: NEW_B, github: 'https://github.com/x/shared' }
  ]);
  for (const id of [NEW_A, NEW_B]) {
    assert.ok(!resolved.get(id)!.aliases.includes('project-x-shared'));
    assert.ok(resolved.get(id)!.warnings.some((w) => w.includes('"project-x-shared"') && w.includes('shared')));
    assert.deepEqual(resolved.get(id)!.errors, []);
  }
});

console.log('projectIdentity — alias ownership (Codex F1)');

const DCL = HISTORICAL['dataciviclab-platform'];
const FTS = HISTORICAL['fts-eu-grants'];

for (const taken of ['project-f560ab2c8107', 'project-dataciviclab-data-explorer']) {
  test(`a Slug equal to DataCivicLab's alias "${taken}" is rejected and the alias stays with DataCivicLab`, () => {
    for (const order of [0, 1]) {
      const records = [{ id: DCL[0], github: DCL[1] }, { id: NEW_A, github: 'https://github.com/x/new', slug: taken }];
      const resolved = resolveProjectIdentities(order ? records.reverse() : records);
      assert.equal(resolved.get(NEW_A)!.errors.length, 1);
      assert.match(resolved.get(NEW_A)!.errors[0], /deep link of another project/);
      assert.equal(resolved.get(NEW_A)!.slug, 'project-00000000000a');
      assert.ok(resolved.get(DCL[0])!.aliases.includes(taken));
      const projects = [...resolved].map(([notionId, r]) => ({ notionId, id: r.slug, aliases: r.aliases }));
      assert.equal(findByPublicId(projects, taken)!.notionId, DCL[0]);
    }
  });
}

test('historical aliases stay protected when the historical project is not Portfolio Ready (absent)', () => {
  for (const taken of ['project-cc8416362f21', 'project-matteocavo-interview-copilot', 'project-dataciviclab-data-explorer', 'project-e7b2a87310ea', 'project-matteocavo-fts-eu-grants']) {
    const r = one({ id: NEW_A, github: 'https://github.com/x/new', slug: taken });
    assert.equal(r.errors.length, 1, taken);
    assert.notEqual(r.slug, taken);
  }
});

test('a Slug equal to another new project\'s GitHub-derived alias is rejected; its own alias is allowed', () => {
  const resolved = resolveProjectIdentities([
    { id: NEW_A, github: 'https://github.com/example/tool' },
    { id: NEW_B, github: 'https://github.com/example/other', slug: 'project-example-tool' }
  ]);
  assert.equal(resolved.get(NEW_B)!.errors.length, 1);
  assert.ok(resolved.get(NEW_A)!.aliases.includes('project-example-tool'));
  const own = one({ id: NEW_B, github: 'https://github.com/example/other', slug: 'project-example-other' });
  assert.deepEqual(own.errors, []);
  assert.equal(own.slug, 'project-example-other');
  assert.ok(!own.aliases.includes('project-example-other'));
});

test('a Slug shaped like a generated id is reserved for the record it belongs to', () => {
  assert.equal(one({ id: NEW_A, github: null, slug: 'project-123456789abc' }).errors.length, 1);
  assert.deepEqual(one({ id: NEW_A, github: null, slug: 'project-00000000000a' }).errors, []);
});

test('a GitHub URL of a historical project gives a new record no alias of it, with a warning', () => {
  const r = one({ id: NEW_A, github: DCL[1] });
  assert.ok(!r.aliases.includes('project-dataciviclab-data-explorer'));
  assert.ok(!r.aliases.includes('dataciviclab-platform'));
  assert.ok(r.warnings.some((w) => w.includes('belongs to another project')));
});

test('every id and alias points to exactly one record (all 11 historical + new records)', () => {
  const records: IdentityInput[] = [...Object.values(HISTORICAL).map(([id, github]) => ({ id, github: github || null })),
    { id: NEW_A, github: 'https://github.com/example/a', slug: 'brand-new' }, { id: NEW_B, github: 'https://github.com/example/b' }];
  const seen = new Map<string, string>();
  for (const [id, r] of resolveProjectIdentities(records)) for (const link of [r.slug, ...r.aliases]) {
    assert.ok(!seen.has(link) || seen.get(link) === id, `"${link}" points to two records`);
    seen.set(link, id);
  }
});

console.log('projectIdentity — historical aliases survive a GitHub change (Codex F2)');

test('DataCivicLab with a renamed repository keeps canonical id, historical, current and generated aliases', () => {
  const r = one({ id: DCL[0], github: 'https://github.com/dataciviclab/platform' });
  assert.equal(r.slug, 'dataciviclab-platform');
  for (const a of ['project-dataciviclab-data-explorer', 'project-dataciviclab-platform', 'project-f560ab2c8107']) assert.ok(r.aliases.includes(a), a);
  assert.deepEqual(r.warnings, []);
});

test('FTS EU Grants keeps every historical GitHub alias whatever its current URL', () => {
  const historical = ['project-matteocavo-fts-eu-grants', 'project-matteocavo-fts-eu-grants-powerbi', 'project-dataciviclab-dataset-incubator-tree-main-candidates-fts-eu-grants', 'project-e7b2a87310ea'];
  for (const github of [FTS[1], 'https://github.com/matteocavo/fts-eu-grants', 'https://github.com/matteocavo/fts-eu-grants-dashboard', null]) {
    const r = one({ id: FTS[0], github });
    assert.equal(r.slug, 'fts-eu-grants');
    for (const a of historical) assert.ok(r.aliases.includes(a), `${github}: ${a}`);
  }
  assert.ok(one({ id: FTS[0], github: 'https://github.com/matteocavo/fts-eu-grants-dashboard' }).aliases.includes('project-matteocavo-fts-eu-grants-dashboard'));
});

test('a new project keeps its generated id and current GitHub alias; the previous GitHub alias is not kept', () => {
  const before = one({ id: NEW_A, github: 'https://github.com/example/old-name', slug: 'my-project' });
  const after = one({ id: NEW_A, github: 'https://github.com/example/new-name', slug: 'my-project' });
  assert.equal(after.slug, before.slug);
  assert.ok(after.aliases.includes('project-00000000000a'));
  assert.ok(after.aliases.includes('project-example-new-name'));
  assert.ok(!after.aliases.includes('project-example-old-name'));
});

test('deep-link lookup prefers a public id over an alias', () => {
  const projects = [{ id: 'a', aliases: ['b'] }, { id: 'b', aliases: [] }];
  assert.equal(findByPublicId(projects, 'b')!.id, 'b');
  assert.equal(findByPublicId([{ id: 'a', aliases: ['x'] }], 'x')!.id, 'a');
  assert.equal(findByPublicId(projects, 'missing'), undefined);
});

test('a missing or invalid Notion page id cannot get a stable id (error)', () => {
  assert.equal(generatedSlug('not-a-notion-id'), null);
  const r = one({ id: 'not-a-notion-id', github: 'https://github.com/x/y' });
  assert.equal(r.errors.length, 1);
});

console.log('projectIdentity — page ids stay reserved');

test('every static id="…" in App.tsx is reserved', () => {
  const here = path.dirname(fileURLToPath(import.meta.url));
  const app = readFileSync(path.resolve(here, '../App.tsx'), 'utf8');
  const ids = [...new Set([...app.matchAll(/\bid="([a-zA-Z0-9_-]+)"/g)].map((m) => m[1]))];
  assert.ok(ids.length >= 11);
  for (const id of ids) assert.ok(RESERVED_DOM_IDS.includes(id) || isReservedDomId(id), `App.tsx id "${id}" is not reserved in projectIdentity.ts`);
});

console.log('');
if (failures > 0) {
  console.error(`${failures} test(s) failed.`);
  process.exit(1);
} else {
  console.log('All tests passed.');
}
