import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { chatApiRouter } from './src/server/chatApi';
import { contactApiRouter, resumeApiRouter } from './src/server/contactApi';
import { getGithubActivity } from './src/server/githubCore';
import { hireSchema, leagueSchema } from './src/seo/structuredData';
import { addLightMode } from './src/vite/lightMode';
import { loadEnv } from 'vite';
import path from 'path';
import {defineConfig} from 'vite';

type Middleware = (req: any, res: any, next: () => void) => void;

// Same JSON as the Vercel function api/github.ts, so the GitHub section works in dev/preview too.
const githubApi: Middleware = (req, res, next) => {
  if (req.method !== 'GET' || (req.url && req.url !== '/' && !req.url.startsWith('/?'))) return next();
  getGithubActivity()
    .then((data) => {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify(data));
    })
    .catch(() => {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'GitHub activity is unavailable right now.' }));
    });
};

const attachChatApi = (server: { middlewares: { use: (path: string, handler: Middleware) => void } }) => {
  server.middlewares.use('/api/github', githubApi);
  server.middlewares.use('/api', chatApiRouter as unknown as Middleware);
  server.middlewares.use('/api/contact', contactApiRouter as unknown as Middleware);
  server.middlewares.use('/api/resume', resumeApiRouter as unknown as Middleware);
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
        name: 'portfolio-chat-api',
        configureServer: attachChatApi,
        configurePreviewServer: attachChatApi,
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
