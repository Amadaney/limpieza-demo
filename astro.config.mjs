// @ts-check
import { defineConfig } from 'astro/config';

// Change `site` to the client's real domain before going live:
// it builds the canonical URL, hreflang links and Open Graph image paths.
export default defineConfig({
  site: 'https://brillo-cleaning-demo.netlify.app',
  // No CSS or scripts inside the HTML, so the CSP can forbid inline code.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
