import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://octadecimal.com',
  trailingSlash: 'always',
  build: {
    format: 'directory',
  },
});
