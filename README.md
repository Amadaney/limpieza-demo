# Brillo Cleaning Co. (demo)

**Live demo / Demo en vivo: [brillo-cleaning-demo.netlify.app](https://brillo-cleaning-demo.netlify.app)** · Guía en español: [GUIA-ES.md](GUIA-ES.md)

A bilingual (English / Spanish) landing page for a home-cleaning business, built as a **template to sell to home-service businesses**: cleaning, and easy to adapt to landscaping, painting or plumbing.

The star is an **instant quote**: the visitor picks the type of cleaning, bedrooms, bathrooms, how often and extras, sees the price in USD update live, and taps **Book this quote** to open WhatsApp with every detail already written.

> Brillo Cleaning Co. is a fictional business in Charlotte, NC. Prices, promises, phone number and email are examples. Demo project by Linda Liu.

| Desktop | Phone |
| --- | --- |
| ![Home page on desktop](docs/screenshots/escritorio.jpg) | ![Home page on a phone](docs/screenshots/celular.jpg) |

Before and after the December 2026 redesign: [`docs/antes`](docs/antes) and [`docs/despues`](docs/despues). Design notes, in Spanish: [`DESIGN.md`](DESIGN.md).

## What's on the page

- **A dirty window you can wipe** with the mouse, a finger or a button. Behind it: a family at home, which is what people are really paying for.
- **Instant quote**: standard, deep or move-out cleaning; 1–6 bedrooms, 1–5 bathrooms; one time, weekly (−20 %), every 2 weeks (−15 %) or monthly (−10 %); oven, fridge and windows extras. The price breakdown and the WhatsApp message update on every change. On phones, a bar with the total stays on screen while you fill the form.
- How it works in 3 steps, a table of what each cleaning covers next to a **before/after slider** (works with the keyboard), a re-clean guarantee, service areas and an FAQ.
- English at `/`, Spanish at `/es/`, with `hreflang` links between them.
- SEO: title, description, canonical, Open Graph and `HouseCleaning` structured data (JSON-LD).

## Run it

Needs Node 22 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
npm test         # Vitest: the price rules and the WhatsApp message
npm run build    # static site in dist/
```

## Make it yours

| To change | Edit |
| --- | --- |
| Prices, discounts, extras, room limits | `src/data/pricing.json` |
| Business name, WhatsApp number, email, hours | `src/data/business.js` |
| Every text, in both languages | `src/i18n/strings.js` |
| Colours and fonts | the `:root` block in `src/styles/global.css` |
| Photos | `src/assets/photos/` (credits in `src/data/photos.js`; `node tools/dirty.mjs <name>` makes the dirty version) |
| Domain for SEO links | `site` in `astro.config.mjs` |

## Decisions

- **Astro, plain CSS, almost no JavaScript.** The page is static HTML. Only small scripts run: the window, the quote, the slider and the phone menu. Without JavaScript, every button still works (Book this quote sends a generic WhatsApp message).
- **The maths lives in `src/lib/quote.js`, away from the page.** It has no DOM code, so Vitest checks every rule (27 tests in total): room prices, discounts that skip the extras, the minimum, rounding, and that a move-out clean can't be booked weekly.
- **Prices in JSON.** A client can change a price without touching code, and the tests use their own fixed price list so they never break when prices change.
- **WhatsApp instead of a booking form.** Small Hispanic businesses in the US already run on WhatsApp; a message with the full quote is less friction than a form and needs no backend.
- **Accessible by default.** Native radios, checkboxes, number fields and `<details>`; a native range input for the slider (arrows, Home, End); visible focus rings; a polite live region reads the new price; text contrast checked at WCAG AA; `prefers-reduced-motion` turns off every animation.
- **Content Security Policy** in `netlify.toml`: own files only, no inline scripts.
- **Dependencies:** `astro`, `vitest` (dev) and three `@fontsource` packages, which serve the fonts from the site itself instead of Google Fonts (faster, no third-party tracking).

### Palette and type (why)

1. Sky `#8fdbff`, rubber-glove yellow `#ffe02e` and sponge blue `#1558b8`: the three colours are in the photos.
2. Bagel Fat One for titles: fat and rounded, like foam lettering on a detergent bottle.
3. Figtree for text, and Spline Sans Mono only on the receipt.

## Credits

- Photos from Pexels, by Annushka Ahuja, Arina Krasnikova, Jonathan Borba and Liliana Drew. Links and licence: [`src/data/photos.js`](src/data/photos.js) and the `/credits/` page. The people shown are not staff or clients.
- The dirt on the window and in the kitchen is simulated. A real client should supply two real photos of the same spot.
- Fonts: Bagel Fat One, Figtree and Spline Sans Mono (SIL Open Font License) via Fontsource. WhatsApp is a trademark of its owner.

## What I'd improve next

- Real before/after photo pairs and the client's own team photos.
- Send each "Book this quote" click to analytics, to see which services people price most.
- An optional calendar step (Cal.com or Google Calendar) for clients who prefer to pick a day online.
- Zip-code check for the service area.
- Automated accessibility checks (axe) in CI next to the unit tests.

## Demo mode

WhatsApp, phone and email buttons stay on the page and show how the message would reach the business. For a real client, delete `src/scripts/demo.js`, `src/styles/demo.css` and their lines in `src/layouts/Layout.astro`, remove the `notice` bar and change `og:title`. The buttons then open WhatsApp for real.
