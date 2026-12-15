# Brillo Cleaning Co. (demo)

**🔗 Live demo / Demo en vivo: [brillo-cleaning-demo.netlify.app](https://brillo-cleaning-demo.netlify.app)** · Guía en español: [GUIA-ES.md](GUIA-ES.md)

<p align="center">
  <a href="https://brillo-cleaning-demo.netlify.app"><img src="docs/preview-desktop.png" width="76%" alt="Brillo Cleaning Co.: desktop view"></a>
  <a href="https://brillo-cleaning-demo.netlify.app"><img src="docs/preview-mobile.png" width="22%" alt="Brillo Cleaning Co.: mobile view"></a>
</p>

A bilingual (English / Spanish) landing page for a home-cleaning business, built as a **template to sell to home-service businesses**: cleaning, and easy to adapt to landscaping, painting or plumbing.

The star is an **instant quote**: the visitor picks the type of cleaning, bedrooms, bathrooms, how often and extras, sees the price in USD update live, and taps **Book this quote** to open WhatsApp with every detail already written.

> Brillo Cleaning Co. is a fictional business in Charlotte, NC. Prices, reviews, phone number and email are examples. Demo project by Linda Liu.

| Desktop | Phone |
| --- | --- |
| ![Instant quote on desktop](docs/screenshots/desktop-quote.jpg) | ![Quote on a phone, with the sticky total bar](docs/screenshots/mobile-quote.jpg) |

## What's on the page

- **Instant quote**: standard, deep or move-out cleaning; 1–6 bedrooms, 1–5 bathrooms; one time, weekly (−20 %), every 2 weeks (−15 %) or monthly (−10 %); oven, fridge and windows extras. The price breakdown and the WhatsApp message update on every change. On phones, a bar with the total stays on screen while you fill the form.
- How it works in 3 steps, a **before/after slider** (works with the keyboard), service areas, a re-clean guarantee, sample reviews (clearly labelled) and an FAQ.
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
| Photos | `public/img/` (keep the same file names, or update the `src` in each component) |
| Domain for SEO links | `site` in `astro.config.mjs` |

## Decisions

- **Astro, plain CSS, almost no JavaScript.** The page is static HTML. Only three small scripts run: the quote, the slider and the phone menu. Without JavaScript, every button still works (Book this quote sends a generic WhatsApp message).
- **The maths lives in `src/lib/quote.js`, away from the page.** It has no DOM code, so 20 Vitest tests check every rule: room prices, discounts that skip the extras, the minimum, rounding, and that a move-out clean can't be booked weekly.
- **Prices in JSON.** A client can change a price without touching code, and the tests use their own fixed price list so they never break when prices change.
- **WhatsApp instead of a booking form.** Small Hispanic businesses in the US already run on WhatsApp; a message with the full quote is less friction than a form and needs no backend.
- **Accessible by default.** Native radios, checkboxes, number fields and `<details>`; a native range input for the slider (arrows, Home, End); visible focus rings; a polite live region reads the new price; text contrast checked at WCAG AA; `prefers-reduced-motion` turns off every animation.
- **Dependencies:** `astro`, `vitest` (dev) and two `@fontsource` packages, which serve the fonts from the site itself instead of Google Fonts (faster, no third-party tracking).

### Palette and type (why)

1. Deep spruce ink (`#10302A`) instead of black: calm and trustworthy, like a uniform, and softer on the eye.
2. A working green (`#0B6E55`) for actions: it reads as "clean" and "go", and passes AA with white text (6.2:1).
3. Glove yellow (`#FFCF3D`) for prices and highlights: it is the colour of the gloves in the photos, so the page feels cheerful without looking like a toy.
4. Bricolage Grotesque for headings: friendly, a bit quirky, far from the generic corporate look of most cleaning sites.
5. Figtree for text: round and very readable on small phones, in English and Spanish.

## Credits

- Photos: [Shixart1985](https://commons.wikimedia.org/wiki/User:Shixart1985) on Wikimedia Commons, licensed [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Files: [Woman cleaning kitchen cabinets](https://commons.wikimedia.org/wiki/File:Woman_cleaning_kitchen_cabinets_in_a_bright_home.jpg), [Person cleaning a wooden countertop](https://commons.wikimedia.org/wiki/File:Person_cleaning_a_wooden_countertop_in_a_bright_room_using_orange_cleaning_spray_and_wearing_rubber_gloves.jpg), [White modern kitchen](https://commons.wikimedia.org/wiki/File:White_modern_kitchen.jpg), [Person cleaning living room floor with vacuum](https://commons.wikimedia.org/wiki/File:Person_cleaning_living_room_floor_with_vacuum_cleaner_in_modern_home.jpg), [Cleaning a coffee table](https://commons.wikimedia.org/wiki/File:Cleaning_a_coffee_table_at_home_with_cleaning_supplies_and_worn_furniture.jpg). Resized for the web.
- The "before" side of the before/after slider is the same kitchen photo with a CSS filter and drawn grime. A real client should supply two real photos of the same spot.
- WhatsApp icon: [gilbarbara/logos](https://github.com/gilbarbara/logos) (CC0). WhatsApp is a trademark of its owner.
- Fonts: Bricolage Grotesque and Figtree (SIL Open Font License) via Fontsource.

## What I'd improve next

- Real before/after photo pairs and the client's own team photos.
- Send each "Book this quote" click to analytics, to see which services people price most.
- An optional calendar step (Cal.com or Google Calendar) for clients who prefer to pick a day online.
- Zip-code check for the service area.
- Automated accessibility checks (axe) in CI next to the unit tests.
