/**
 * build/devApi.ts
 *
 * Pod's endpoint inside `npm run dev`: the same answer() that runs on Azure, without the Functions
 * tools. Without Pod's settings in the environment it says "off", as production does; start the
 * server with `node scripts/pod-env.mjs npm run dev` for the real one.
 */
import type { IncomingMessage } from 'node:http';
import type { Plugin } from 'vite';

const MAX_READ = 20_000;

async function readBody(req: IncomingMessage): Promise<string> {
  let body = '';
  for await (const chunk of req) { body += chunk; if (body.length > MAX_READ) break; }
  return body;
}

export function devApi(): Plugin {
  return {
    name: 'pod-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/ask', async (req, res) => {
        // loaded here, not at the top: a saved change in api/src is picked up without a restart
        const { answer, refuse } = await server.ssrLoadModule('/api/src/answer.ts') as typeof import('../api/src/answer');
        const { liveParts } = await server.ssrLoadModule('/api/src/live.ts') as typeof import('../api/src/live');
        const parts = liveParts();
        const { status, text } = parts ? await answer({
          method: req.method ?? '', contentType: req.headers['content-type'] ?? '', site: req.headers['sec-fetch-site'] as string ?? null,
          address: req.socket.remoteAddress ?? null, body: await readBody(req),
        }, parts) : refuse('off');
        res.writeHead(status, { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }).end(text);
      });
    },
  };
}
