import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tmdbHandler from './netlify/functions/tmdb.mjs';

// Runs the real Netlify function inside Vite's dev server, so `npm run dev`
// behaves like production without needing the Netlify CLI.
function netlifyFunctionsDev() {
  return {
    name: 'reelhint-netlify-functions-dev',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/.netlify/functions/tmdb')) return next();
        try {
          const response = await tmdbHandler(new Request(`http://localhost${req.url}`));
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(Buffer.from(await response.arrayBuffer()));
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (!process.env.TMDB_READ_TOKEN && env.TMDB_READ_TOKEN) {
    process.env.TMDB_READ_TOKEN = env.TMDB_READ_TOKEN;
  }
  if (!process.env.TMDB_API_KEY && env.TMDB_API_KEY) {
    process.env.TMDB_API_KEY = env.TMDB_API_KEY;
  }

  return {
    plugins: [react(), netlifyFunctionsDev()],
    server: { port: 5173, strictPort: true },
    preview: { port: 4173 },
  };
});
