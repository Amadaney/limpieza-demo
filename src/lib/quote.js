// Price calculator for the instant quote.
// Pure functions only (no DOM), so Vitest can test every rule.
// The numbers live in src/data/pricing.json: edit that file, not this one.

/**
 * @typedef {Object} QuoteInput
 * @property {string} service    key of pricing.services (standard, deep, moveout)
 * @property {number} bedrooms
 * @property {number} bathrooms
 * @property {string} frequency  key of pricing.frequencies (once, weekly, biweekly, monthly)
 * @property {string[]} extras   keys of pricing.extras (oven, fridge, windows)
 */

/** Rounds to the nearest step (5 → 123 becomes 125). */
export function roundTo(value, step) {
  if (!step) return Math.round(value);
  return Math.round(value / step) * step;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Cleans the user's choices: unknown keys fall back to safe defaults and
 * room counts stay inside the limits of pricing.json. A move-out clean only
 * happens once, so its frequency is forced to "once".
 * @param {Partial<QuoteInput>} input
 * @param {any} pricing
 * @returns {QuoteInput}
 */
export function normalizeInput(input, pricing) {
  const service = input.service in pricing.services ? input.service : 'standard';
  const toInt = (v, fallback) => (Number.isFinite(Number(v)) ? Math.round(Number(v)) : fallback);

  const bedrooms = clamp(
    toInt(input.bedrooms, pricing.bedrooms.default),
    pricing.bedrooms.min,
    pricing.bedrooms.max,
  );
  const bathrooms = clamp(
    toInt(input.bathrooms, pricing.bathrooms.default),
    pricing.bathrooms.min,
    pricing.bathrooms.max,
  );

  let frequency = input.frequency in pricing.frequencies ? input.frequency : 'once';
  if (!pricing.services[service].recurring) frequency = 'once';

  // Keep known extras only, without duplicates, in the order of pricing.json.
  const chosen = new Set(input.extras ?? []);
  const extras = Object.keys(pricing.extras).filter((key) => chosen.has(key));

  return { service, bedrooms, bathrooms, frequency, extras };
}

/**
 * Calculates the estimate for one visit.
 * The recurring discount applies to the cleaning only, never to the extras.
 * @param {Partial<QuoteInput>} rawInput
 * @param {any} pricing
 */
export function calculateQuote(rawInput, pricing) {
  const input = normalizeInput(rawInput, pricing);
  const rates = pricing.services[input.service];

  const cleaning =
    rates.base +
    rates.perExtraBedroom * (input.bedrooms - 1) +
    rates.perExtraBathroom * (input.bathrooms - 1);

  const discountRate = pricing.frequencies[input.frequency];
  const discount = roundTo(cleaning * discountRate, 1);
  const extras = input.extras.reduce((sum, key) => sum + pricing.extras[key], 0);

  const beforeMinimum = cleaning - discount + extras;
  const total = roundTo(Math.max(beforeMinimum, pricing.minimum), pricing.roundTo);

  return {
    input,
    currency: pricing.currency,
    cleaning,
    discountRate,
    discount,
    extras,
    // Difference between the lines and the total, so the receipt always adds up.
    adjustment: total - beforeMinimum,
    isMinimum: beforeMinimum < pricing.minimum,
    total,
  };
}

/** "$1,250" style text for the page. */
export function formatMoney(amount, currency = 'USD', locale = 'en-US') {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
