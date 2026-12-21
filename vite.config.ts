/**
 * vite.config.ts
 *
 * Vite build and dev-server configuration for the portfolio (React plugin, dev-server bind
 * address), plus the Vitest unit-test settings: `npm test -- <name>` runs the src files whose
 * path contains <name>.
 */
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { devApi } from './build/devApi';
import { seo } from './build/seo';
import { readVersions } from './build/versions';
import { projects } from './src/data/projects';

export default defineConfig(async ({ command }) => ({
  define: { __VERSIONS__: JSON.stringify(command === 'build' ? await readVersions(projects) : {}) },
  plugins: [react(), devApi(), seo(projects)], // seo: project pages, sitemap and robots.txt written after the build
  // Bind to IPv4 explicitly: the default `localhost` resolves to ::1 only on this
  // machine, which Chrome falls back to but Firefox/Edge do not.
  server: {
    host: '127.0.0.1',
  },
  test: {
    include: ['src/**/*.test.ts', 'build/**/*.test.ts', 'api/src/**/*.test.ts'],
    environment: 'node',
  },
}));
