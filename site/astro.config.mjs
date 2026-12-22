import { defineConfig } from 'astro/config';

// The main site. The all-projects page (/projects/) and the admin page are plain files in the repository root.
export default defineConfig({
  site: 'https://ghanydesigns-dotcom.github.io',
  trailingSlash: 'always',
  // The preview address used until December 2026
  redirects: { '/next': '/', '/next/work/[slug]': '/work/[slug]' },
  build: { assets: 'assets' },
});
