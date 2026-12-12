import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function syncServerEnvFromDisk(mode) {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY !== undefined) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (env.GITHUB_TOKEN !== undefined) {
    process.env.GITHUB_TOKEN = env.GITHUB_TOKEN;
  }
}

function localVercelApiPlugin() {
  return {
    name: 'local-vercel-api',
    configureServer(server) {
      syncServerEnvFromDisk(server.config.mode);

      const routes = {
        '/api/health': () => import('./api/health.js'),
        '/api/github': () => import('./api/github.js'),
        '/api/analyze': () => import('./api/analyze.js'),
        '/api/chat': () => import('./api/chat.js'),
      };

      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '/').split('?')[0];
        const loader = routes[pathname];
        if (!loader) {
          next();
          return;
        }

        try {
          // Reload .env dynamically in dev so adding GEMINI_API_KEY to .env works immediately
          syncServerEnvFromDisk(server.config.mode);
          const mod = await loader();
          await mod.default(req, res);
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err?.message || 'Local API handler error' }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localVercelApiPlugin()],
});
