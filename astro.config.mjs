// @ts-check
import { defineConfig } from 'astro/config';

// Change `site` to the client's real domain before going live:
// it builds the canonical URL, hreflang links and Open Graph image paths.
export default defineConfig({
  site: 'https://brillo-cleaning-demo.netlify.app',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
