import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { ENDPOINTS } from './src/server/endpoints';
import { hireSchema, leagueSchema } from './src/seo/structuredData';
import { addLightMode } from './src/vite/lightMode';
import { loadEnv } from 'vite';
import path from 'path';
import {defineConfig} from 'vite';

type Middleware = (req: any, res: any, next: () => void) => void;

// The same handlers Vercel runs from api/, so dev and preview behave like the live site.
const attachApi = (server: { middlewares: { use: (path: string, handler: Middleware) => void } }) => {
  for (const [path, handler] of Object.entries(ENDPOINTS)) server.middlewares.use(path, handler);
};

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        // JSON-LD built from page content (FAQ, services) — see src/seo/structuredData.ts.
        name: 'portfolio-structured-data',
        transformIndexHtml(html, ctx) {
          const file = (ctx.filename || '').replace(/\\/g, '/');
          if (file.endsWith('/hire/index.html')) return html.replace('</head>', `    ${hireSchema()}\n  </head>`);
          if (file.endsWith('/league/index.html')) return html.replace('</head>', `    ${leagueSchema()}\n  </head>`);
          return html;
        },
      },
      {
        // Light mode: adds a light twin for every colour rule in the built CSS (see src/vite/lightMode.ts).
        name: 'portfolio-light-mode',
        apply: 'build',
        generateBundle(_opts, bundle) {
          for (const file of Object.values(bundle)) {
            if (file.type === 'asset' && file.fileName.endsWith('.css')) {
              file.source = addLightMode(String(file.source));
            }
          }
        },
      },
      {
        name: 'portfolio-api',
        configureServer: attachApi,
        configurePreviewServer: attachApi,
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      // Three's vendor chunk is 132 kB when gzipped; keep its heavier canvas code out of the main entry.
      chunkSizeWarningLimit: 550,
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          profile: path.resolve(__dirname, 'profile/index.html'),
          showcase: path.resolve(__dirname, 'showcase/index.html'),
          campusone: path.resolve(__dirname, 'work/campusone/index.html'),
          whatsappbot: path.resolve(__dirname, 'work/whatsapp-bot/index.html'),
          awscloud: path.resolve(__dirname, 'work/aws-cloud/index.html'),
          recruiters: path.resolve(__dirname, 'recruiters/index.html'),
          hire: path.resolve(__dirname, 'hire/index.html'),
          league: path.resolve(__dirname, 'league/index.html'),
        },
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return;
            if (id.includes('/motion/') || id.includes('/motion-dom/')) return 'motion';
            if (id.includes('/lucide-react/')) return 'icons';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
