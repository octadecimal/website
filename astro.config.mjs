import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://octadecimal.com',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
  // Keep shared scripts cacheable under /_astro/ even when they fit inline.
  vite: {
    build: {
      assetsInlineLimit: (path) => path.endsWith('.js') ? false : undefined,
    },
  },
  integrations: [
    sitemap({
      filter: (page) => !/\/404\/?$/.test(new URL(page).pathname),
    }),
  ],
});
