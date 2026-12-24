import { describe, it, expect } from 'vitest';
import { calculateQuote, normalizeInput, roundTo, formatMoney } from '../src/lib/quote.js';
import realPricing from '../src/data/pricing.json';

// A fixed price list for the tests, so editing pricing.json never breaks them.
const pricing = {
  currency: 'USD',
  roundTo: 5,
  minimum: 110,
  bedrooms: { min: 1, max: 6, default: 2 },
  bathrooms: { min: 1, max: 5, default: 1 },
  services: {
    standard: { base: 110, perExtraBedroom: 20, perExtraBathroom: 25, recurring: true },
    deep: { base: 180, perExtraBedroom: 35, perExtraBathroom: 40, recurring: true },
    moveout: { base: 240, perExtraBedroom: 40, perExtraBathroom: 45, recurring: false },
  },
  frequencies: { once: 0, weekly: 0.2, biweekly: 0.15, monthly: 0.1 },
  extras: { oven: 35, fridge: 30, windows: 45 },
};

const base = { service: 'standard', bedrooms: 1, bathrooms: 1, frequency: 'once', extras: [] };

describe('roundTo', () => {
  it('rounds to the nearest step', () => {
    expect(roundTo(122, 5)).toBe(120);
    expect(roundTo(123, 5)).toBe(125);
    expect(roundTo(127.5, 5)).toBe(130);
  });

  it('rounds to whole dollars when there is no step', () => {
    expect(roundTo(12.4, 0)).toBe(12);
  });
});

describe('calculateQuote', () => {
  it('charges the base price for 1 bedroom and 1 bathroom', () => {
    expect(calculateQuote(base, pricing).total).toBe(110);
  });

  it('adds the price of every extra bedroom and bathroom', () => {
    const q = calculateQuote({ ...base, bedrooms: 3, bathrooms: 2 }, pricing);
    // 110 + 2 × 20 + 1 × 25
    expect(q.cleaning).toBe(175);
    expect(q.total).toBe(175);
  });

  it('uses the rates of the chosen service', () => {
    expect(calculateQuote({ ...base, service: 'deep' }, pricing).total).toBe(180);
    expect(calculateQuote({ ...base, service: 'moveout' }, pricing).total).toBe(240);
  });

  it('gives the recurring discount on the cleaning only', () => {
    const q = calculateQuote(
      { ...base, bedrooms: 3, bathrooms: 2, frequency: 'weekly', extras: ['oven'] },
      pricing,
    );
    // cleaning 175, 20 % off = 35, plus oven 35 → 175
    expect(q.discount).toBe(35);
    expect(q.extras).toBe(35);
    expect(q.total).toBe(175);
  });

  it('applies each frequency discount', () => {
    const at = (frequency) =>
      calculateQuote({ ...base, bedrooms: 4, bathrooms: 3, frequency }, pricing).total;
    // cleaning = 110 + 60 + 50 = 220
    expect(at('once')).toBe(220);
    expect(at('monthly')).toBe(200); // 220 − 22 = 198 → 200
    expect(at('biweekly')).toBe(185); // 220 − 33 = 187 → 185
    expect(at('weekly')).toBe(175); // 220 − 44 = 176 → 175
  });

  it('adds every extra once', () => {
    const q = calculateQuote({ ...base, extras: ['oven', 'fridge', 'windows', 'oven'] }, pricing);
    expect(q.extras).toBe(110);
    expect(q.total).toBe(220);
  });

  it('never goes under the minimum', () => {
    const q = calculateQuote({ ...base, frequency: 'weekly' }, pricing);
    // 110 − 22 = 88 → minimum 110
    expect(q.total).toBe(110);
  });

  it('rounds the total to the step in the price list', () => {
    const q = calculateQuote({ ...base, service: 'deep', frequency: 'biweekly' }, pricing);
    // 180 − 27 = 153 → 155
    expect(q.total).toBe(155);
  });

  it('explains every dollar: the lines add up to the total', () => {
    const rounded = calculateQuote({ service: 'deep', bedrooms: 3, bathrooms: 2, frequency: 'weekly', extras: ['oven'] }, pricing);
    expect(rounded.cleaning - rounded.discount + rounded.extras + rounded.adjustment).toBe(rounded.total);
    expect([rounded.adjustment, rounded.isMinimum]).toEqual([-2, false]);

    const minimum = calculateQuote({ ...base, frequency: 'weekly' }, pricing);
    expect([minimum.adjustment, minimum.isMinimum]).toEqual([22, true]);
  });

  it('books a move-out clean once, with no discount', () => {
    const q = calculateQuote({ ...base, service: 'moveout', frequency: 'weekly' }, pricing);
    expect(q.input.frequency).toBe('once');
    expect(q.discount).toBe(0);
    expect(q.total).toBe(240);
  });
});

describe('normalizeInput', () => {
  it('keeps room counts inside the limits', () => {
    const n = normalizeInput({ ...base, bedrooms: 40, bathrooms: -2 }, pricing);
    expect(n.bedrooms).toBe(6);
    expect(n.bathrooms).toBe(1);
  });

  it('reads numbers that come as text from the form', () => {
    const n = normalizeInput({ ...base, bedrooms: '3', bathrooms: '2' }, pricing);
    expect(n.bedrooms).toBe(3);
    expect(n.bathrooms).toBe(2);
  });

  it('falls back to safe defaults for unknown or missing values', () => {
    const n = normalizeInput({ service: 'pool', frequency: 'daily', extras: ['garage'] }, pricing);
    expect(n).toEqual({
      service: 'standard',
      bedrooms: 2,
      bathrooms: 1,
      frequency: 'once',
      extras: [],
    });
  });
});

describe('formatMoney', () => {
  it('formats US dollars without cents', () => {
    expect(formatMoney(1250)).toBe('$1,250');
  });
});

describe('pricing.json (the file the client edits)', () => {
  it('has a rate for every service and frequency the page offers', () => {
    for (const key of ['standard', 'deep', 'moveout']) {
      const s = realPricing.services[key];
      expect(s.base).toBeGreaterThan(0);
      expect(s.perExtraBedroom).toBeGreaterThanOrEqual(0);
      expect(s.perExtraBathroom).toBeGreaterThanOrEqual(0);
    }
    for (const key of ['once', 'weekly', 'biweekly', 'monthly']) {
      expect(realPricing.frequencies[key]).toBeGreaterThanOrEqual(0);
      expect(realPricing.frequencies[key]).toBeLessThan(1);
    }
  });

  it('gives a positive total for the biggest and the smallest home', () => {
    const small = calculateQuote({ ...base, frequency: 'weekly' }, realPricing);
    const big = calculateQuote(
      { service: 'moveout', bedrooms: 99, bathrooms: 99, extras: ['oven', 'fridge', 'windows'] },
      realPricing,
    );
    expect(small.total).toBeGreaterThanOrEqual(realPricing.minimum);
    expect(big.total).toBeGreaterThan(small.total);
  });
});
