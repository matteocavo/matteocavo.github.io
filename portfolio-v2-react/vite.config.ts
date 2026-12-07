import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {defineConfig, type Plugin} from 'vite';

// Phase 4 §2: this project is "type": "module", so __dirname is not defined
// in Node's ESM module scope. Vite's own config loader previously shimmed it,
// but relying on that shim triggers a __dirname-compatibility deprecation
// warning on recent Vite/Node versions. Deriving it explicitly from
// import.meta.url is the standard ESM-safe replacement and removes the warning.
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// The repo-root data/*.json files, written hourly from Notion/GitHub by
// .github/workflows/sync-notion.yml, are the only copy of the portfolio data.
// The app fetches them at runtime from `${BASE_URL}data/<file>`; in
// production GitHub Pages serves them straight from the repo root. This
// plugin serves the same files during `vite` dev, and copies them into
// dist/data/ so `vite preview` and local tests work. The deploy workflow's
// rsync excludes data/, so the build copy never overwrites production.
// Nothing is duplicated in git, so local data cannot drift from production.
const CANONICAL_DATA_DIR = path.resolve(__dirname, '../data');
const CANONICAL_DATA_FILES = ['projects.json', 'github-repos.json'];

function canonicalPortfolioData(): Plugin {
  let base = '/';
  return {
    name: 'canonical-portfolio-data',
    configResolved(config) {
      base = config.base.endsWith('/') ? config.base : `${config.base}/`;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url ?? '').split('?')[0];
        const file = CANONICAL_DATA_FILES.find((name) => pathname === `${base}data/${name}`);
        if (!file) return next();
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache');
        res.end(fs.readFileSync(path.join(CANONICAL_DATA_DIR, file)));
      });
    },
    generateBundle() {
      for (const file of CANONICAL_DATA_FILES) {
        this.emitFile({
          type: 'asset',
          fileName: `data/${file}`,
          source: fs.readFileSync(path.join(CANONICAL_DATA_DIR, file))
        });
      }
    }
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), canonicalPortfolioData()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
