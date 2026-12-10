require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Client } = require('@notionhq/client');
const fs = require('fs');
const path = require('path');

function githubOgImage(githubUrl) {
  if (!githubUrl) return null;
  const match = githubUrl.match(/github\.com\/([^/]+)\/([^/?#]+)/);
  if (!match) return null;
  return `https://opengraph.githubassets.com/1/${match[1]}/${match[2]}`;
}

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const DATABASE_ID = process.env.NOTION_DATABASE_ID;

async function fetchProjects() {
  const response = await notion.dataSources.query({
    data_source_id: DATABASE_ID,
    filter: {
      property: 'Status',
      status: { equals: 'Portfolio Ready' }
    },
    sorts: [{ property: 'Date', direction: 'descending' }]
  });

  const projects = response.results.map(page => {
    const p = page.properties;
    return {
      id: page.id,
      title: p['Nome progetto']?.title?.[0]?.plain_text ?? '',
      businessGoal: p['Business Goal']?.rich_text?.map(t => t.plain_text).join('') ?? '',
      businessGoalIt: p['Business Goal IT']?.rich_text?.map(t => t.plain_text).join('') ?? '',
      businessGoalEn: p['Business Goal EN']?.rich_text?.map(t => t.plain_text).join('') ?? '',
      status: p['Status']?.status?.name ?? null,
      tools: p['Tools']?.multi_select?.map(t => t.name) ?? [],
      keyKPIs: p['Key KPIs']?.multi_select?.map(k => k.name) ?? [],
      github: p['GitHub']?.url ?? null,
      dashboard: p['Dashboard / Output ']?.url ?? null,
      dataset: p['Dataset']?.rich_text?.map(t => t.plain_text).join('') ?? '',
      date: p['Date']?.date?.start ?? null,
      notes: p['Notes / Insights']?.rich_text?.map(t => t.plain_text).join('') ?? '',
      image: p['Cover URL']?.url ?? githubOgImage(p['GitHub']?.url ?? null),
      // Phase 3 Priority 2: Portfolio Flagship checkbox controls which single
      // Portfolio Ready project the React frontend renders as the flagship
      // case study. `?.checkbox` is undefined (not false) when the property
      // is absent on a given page (e.g. a page that predates this checkbox
      // being added to the database), so `?? false` makes 'absent' and
      // 'unchecked' both resolve safely to false instead of to undefined.
      isFlagship: p['Portfolio Flagship']?.checkbox ?? false,
      // Optional "Output Type" select (Power BI, Web Platform, Live Demo, PDF,
      // Other): null when empty or absent; the site then infers it from the URL.
      outputType: p['Output Type']?.select?.name ?? null,
      // Optional "Slug" (Text) and "Business Objectives" (Multi-select): the site
      // resolves ids and filters from them (portfolio-v2-react/src/data/projectIdentity.ts).
      slug: p['Slug']?.rich_text?.map(t => t.plain_text).join('').trim() || null,
      businessObjectives: p['Business Objectives']?.multi_select?.map(o => o.name) ?? []
    };
  });

  const outPath = path.join(__dirname, '../data/projects.json');
  fs.writeFileSync(outPath, JSON.stringify(projects, null, 2), 'utf8');
  console.log(`✓ ${projects.length} progetti scritti in data/projects.json`);
  projects.forEach(p => console.log(`  - ${p.title}`));
}

fetchProjects().catch(err => {
  console.error('Errore fetch Notion:', err.message);
  process.exit(1);
});
