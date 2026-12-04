#!/usr/bin/env node
/**
 * Generates src/theme-dark.css (Dark theme overrides) deterministically.
 *
 *   node scripts/generate-theme-dark.mjs          # rewrite src/theme-dark.css
 *   node scripts/generate-theme-dark.mjs --check  # exit 1 if the file is out of date
 *
 * Run from portfolio-v2-react/ after adding or changing colour utilities such as
 * `bg-[#FFFFFF]` or `hover:text-[#2563EB]` in src/. The script scans src/**\/*.{ts,tsx},
 * keeps every arbitrary-colour utility it finds (sorted, so the output is stable) and
 * emits one `html[data-theme="dark"]` rule per utility that has a Dark mapping below.
 * Utilities without a mapping are intentionally left unchanged (dark panels, brand
 * colours) and listed at the end of the run. The Light theme is never touched: this
 * file only ever contains `html[data-theme="dark"]` selectors.
 * The palette lives in TOKENS below: edit it there, never in theme-dark.css.
 */
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'src');
const OUT = join(SRC, 'theme-dark.css');

// ---- Palette: Charcoal Black ------------------------------------------------
const TOKENS = {
  // backgrounds
  page: '#0D0F12', 'section-alt': '#101317', surface: '#16191E', inset: '#1B1F25', elevated: '#20242B', raised: '#2A2F37',
  'accent-soft': '#1A2230', 'accent-mid': '#1F2A3C', 'ok-soft': '#0F2A1E', 'warn-soft': '#2A2410', 'warn-soft2': '#332B10', 'err-soft': '#2B1517',
  'hover-surface': '#1B1F25', 'hover-muted': '#252A32', 'hover-raised': '#2E343C', 'hover-accent-soft': '#1F2A3C', 'hover-accent-mid': '#24334A',
  disabled: '#2A2F37', 'disabled-accent': '#1F3150', chat: '#1B1F25',
  // text
  'tx-strong': '#F1F3F5', 'tx-1': '#E1E5EA', 'tx-2': '#D0D6DE', 'tx-3': '#B8C0CC', 'tx-4': '#A3ADBB', 'tx-5': '#8A94A2', 'tx-ph': '#7B8594', 'tx-white': '#FFFFFF',
  accent: '#60A5FA', 'accent-hi': '#93C5FD', 'accent-hi2': '#BFDBFE', 'accent-solid': '#3B82F6',
  ok: '#4ADE80', ok2: '#34D399', warn: '#FBBF24', 'warn-tx': '#FCD34D', err: '#F87171', 'err-tx': '#FCA5A5',
  // borders
  'bd-1': '#30353D', 'bd-2': '#3A404A', 'bd-3': '#23272E', 'bd-accent': '#2B3A52', 'bd-accent2': '#34507F', 'bd-ok': '#1F5C43', 'bd-warn': '#6B5416',
  'bd-err': '#5E2528', 'bd-err2': '#6E2B2E', 'bd-h-accent': '#3D5E94', 'bd-h-2': '#4A515C', 'bd-gh-accent': '#4F7FC8',
  // functional borders of form controls and outlined buttons/links (>= 3:1 vs surface, WCAG 1.4.11)
  'bd-ctl': '#6B7482', 'bd-ctl-accent': '#4F7FC8',
  // selection
  'sel-bg': '#1E3A6B', 'sel-tx': '#BFDBFE'
};

// ---- Mappings: source hex (Light) -> token ----------------------------------
const BG = { FFFFFF: 'surface', F8FAFC: 'inset', F1F5F9: 'elevated', E2E8F0: 'raised', EFF6FF: 'accent-soft', DBEAFE: 'accent-mid', DCFCE7: 'ok-soft', FFFBEB: 'warn-soft', FEF3C7: 'warn-soft2', FEF2F2: 'err-soft' };
const BG_ALPHA = { FFFFFF: 'page' }; // translucent white = sticky header / glass layers
const TEXT = {
  '111111': 'tx-strong', '1E293B': 'tx-1', '334155': 'tx-2', '475569': 'tx-3', '64748B': 'tx-4', '94A3B8': 'tx-5',
  '2563EB': 'accent', '1D4ED8': 'accent-hi', '1E3A8A': 'accent-hi2', '78350F': 'warn-tx', '991B1B': 'err-tx',
  DC2626: 'err', '16A34A': 'ok', D97706: 'warn', '059669': 'ok2'
};
const BORDER = { E2E8F0: 'bd-1', CBD5E1: 'bd-2', F1F5F9: 'bd-3', BFDBFE: 'bd-accent', '93C5FD': 'bd-accent2', BBF7D0: 'bd-ok', FDE68A: 'bd-warn', FECACA: 'bd-err', FCA5A5: 'bd-err2' };
const VARIANTS = {
  'hover:bg': { FFFFFF: 'hover-surface', F1F5F9: 'hover-muted', E2E8F0: 'hover-raised', EFF6FF: 'hover-accent-soft', DBEAFE: 'hover-accent-mid' },
  'hover:text': { '111111': 'tx-white', '2563EB': 'accent-hi', '1D4ED8': 'accent-hi2' },
  'group-hover:text': { '2563EB': 'accent-hi' },
  'hover:border': { BFDBFE: 'bd-h-accent', CBD5E1: 'bd-h-2' },
  'group-hover:border': { '93C5FD': 'bd-gh-accent' },
  'active:text': { '1D4ED8': 'accent-hi2' },
  'active:bg': { DBEAFE: 'accent-mid' },
  'active:border': { '93C5FD': 'bd-accent2' },
  'disabled:bg': { CBD5E1: 'disabled', '93C5FD': 'disabled-accent' },
  'placeholder:text': { '94A3B8': 'tx-ph' },
  'selection:bg': { EFF6FF: 'sel-bg' },
  'selection:text': { '2563EB': 'sel-tx' },
  'focus:outline': { '2563EB': 'accent-solid' },
  'focus-visible:outline': { '2563EB': 'accent-solid' }
};
const PROP = { bg: 'background-color', text: 'color', border: 'border-color', outline: 'outline-color' };

// ---- Collect utilities (sorted => deterministic output) ---------------------
function walk(dir) {
  return readdirSync(dir).sort().flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.tsx?$/.test(n) ? [p] : [];
  });
}
const found = new Set();
const re = /[a-z0-9:_-]*(?:bg|text|border|outline)-\[#[0-9A-Fa-f]{6}\](?:\/[0-9]+)?/g;
for (const f of walk(SRC)) for (const m of readFileSync(f, 'utf8').matchAll(re)) found.add(m[0]);
const classes = [...found].sort();

const esc = (c) => c.replace(/([[\]#:/\\])/g, '\\$1');
const rules = [];
const skipped = [];
const D = 'html[data-theme="dark"]';
const put = (sel, decl, hoverOnly = false) => rules.push(hoverOnly ? `@media (hover:hover){${D} ${sel}{${decl}}}` : `${D} ${sel}{${decl}}`);

for (const cls of classes) {
  const m = cls.match(/^(?:([a-z-]+):)?(bg|text|border|outline)-\[#([0-9A-Fa-f]{6})\](?:\/([0-9]+))?$/);
  if (!m) { skipped.push(cls); continue; }
  const [, variant, kind, rawHex, alpha] = m;
  const hex = rawHex.toUpperCase();
  const table = variant ? VARIANTS[`${variant}:${kind}`] : alpha && kind === 'bg' ? BG_ALPHA : { bg: BG, text: TEXT, border: BORDER }[kind];
  const token = table && table[hex];
  if (!token) { skipped.push(cls); continue; }
  const value = alpha ? `color-mix(in srgb,var(--dk-${token}) ${alpha}%,transparent)` : `var(--dk-${token})`;
  const decl = `${PROP[kind]}:${value}`;
  const sel = '.' + esc(cls);
  if (!variant) put(sel, decl);
  else if (variant === 'hover') put(`${sel}:hover`, decl, true);
  else if (variant === 'group-hover') put(`.group:hover ${sel}`, decl, true);
  else if (['active', 'focus', 'focus-visible'].includes(variant)) put(`${sel}:${variant}`, decl);
  else if (variant === 'disabled') put(`${sel}:disabled`, decl);
  else if (variant === 'placeholder') put(`${sel}::placeholder`, decl);
  else if (variant === 'selection') put(`${sel}::selection,${D} ${sel} *::selection`, decl);
  else skipped.push(cls);
}
// translucent white utility that is not an arbitrary value
rules.push(`${D} .bg-white\\/95{background-color:color-mix(in srgb,var(--dk-page) 95%,transparent)}`);

// ---- Context rules (more specific than the generic utilities above) ----------
const context = [
  // page and section backgrounds: sections sit on the page colour, cards on the surface colour
  `${D} body,${D} body.bg-\\[\\#FFFFFF\\],${D} section.bg-\\[\\#FFFFFF\\]{background-color:var(--dk-page)}`,
  `${D} section.bg-\\[\\#F8FAFC\\]{background-color:var(--dk-section-alt)}`,
  // chatbot window: slightly lighter than the page, same layout and behaviour
  `${D} .chatbot-window{background-color:var(--dk-chat);border-color:var(--dk-bd-2);box-shadow:0 24px 48px -12px rgba(0,0,0,.65),0 0 0 1px rgba(255,255,255,.04)}`,
  // functional borders: form controls, outlined buttons/links, theme switcher (WCAG 2.2 1.4.11, >= 3:1).
  // Card borders are intentionally left untouched. Hover and focus states keep their own colours.
  `${D} :is(input,select,textarea,button,a)[class*="border-[#CBD5E1]"]:not(:hover):not(:focus):not(:focus-visible),${D} [role="radiogroup"][class*="border-[#CBD5E1]"],${D} button[class*="border-[#E2E8F0]"]:not(:hover):not(:focus):not(:focus-visible){border-color:var(--dk-bd-ctl)}`,
  `${D} :is(button,a)[class*="border-[#BFDBFE]"]:not(:hover):not(:focus):not(:focus-visible){border-color:var(--dk-bd-ctl-accent)}`,
  `${D} :is(input,select,textarea)[class*="border-[#CBD5E1]"]:focus,${D} :is(button,a)[class*="hover:border-[#2563EB]"]:is([class*="border-[#CBD5E1]"],[class*="border-[#BFDBFE]"]):hover{border-color:var(--dk-accent-solid)}`,
  // service card icon hover (rule lives in index.css with a Light colour)
  `${D} .service-card:hover .service-icon-container{border-color:var(--dk-bd-gh-accent);box-shadow:0 4px 12px -2px rgba(59,130,246,.28)}`
];

const header = `/* =========================================================================
   DARK THEME - html[data-theme="dark"]            *** GENERATED FILE ***
   Do not edit by hand. Regenerate with:  node scripts/generate-theme-dark.mjs
   (palette and mappings: scripts/generate-theme-dark.mjs). Check freshness
   with --check. The Light theme is untouched: only dark selectors live here.
   Palette: Charcoal Black. Blue is reserved for links, buttons, selection,
   indicators and focus; backgrounds stay neutral.
   Not remapped on purpose: the intentionally dark panels (#111111, #1C1C1C,
   #222222, #2E2E2E ...), brand colours, status colours used on dark panels,
   and every image/logo.
   ========================================================================= */
`;
const tokenBlock = `${D}{color-scheme:dark;${Object.entries(TOKENS).map(([k, v]) => `--dk-${k}:${v};`).join('')}}\n`;
const base = `${D}{color:var(--dk-tx-strong);background-color:var(--dk-page)}\n`;
const css = header + tokenBlock + base + [...rules, ...context].join('\n') + '\n';

if (process.argv.includes('--check')) {
  let current = '';
  try { current = readFileSync(OUT, 'utf8'); } catch { /* missing */ }
  if (current !== css) { console.error('theme-dark.css is out of date: run node scripts/generate-theme-dark.mjs'); process.exit(1); }
  console.log('theme-dark.css is up to date');
} else {
  writeFileSync(OUT, css);
  console.log(`theme-dark.css: ${rules.length + context.length} rules. Left unchanged on purpose: ${skipped.join(' ')}`);
}
