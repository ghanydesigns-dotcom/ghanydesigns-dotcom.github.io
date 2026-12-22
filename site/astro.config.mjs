import { defineConfig } from 'astro/config';

// The new site is served from /next/ until it replaces the current one. At that point change base to '/'.
export default defineConfig({
  site: 'https://ghanydesigns-dotcom.github.io',
  base: '/next',
  trailingSlash: 'always',
  build: { assets: 'assets' },
});
