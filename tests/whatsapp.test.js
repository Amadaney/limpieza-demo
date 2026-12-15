import { describe, it, expect } from 'vitest';
import { buildMessage, whatsappUrl } from '../src/lib/whatsapp.js';
import { calculateQuote } from '../src/lib/quote.js';
import pricing from '../src/data/pricing.json';
import { strings } from '../src/i18n/strings.js';

describe('buildMessage', () => {
  it('lists the service, home, frequency, extras and price in English', () => {
    const quote = calculateQuote(
      { service: 'deep', bedrooms: 3, bathrooms: 2, frequency: 'monthly', extras: ['oven', 'windows'] },
      pricing,
    );
    const text = buildMessage(quote, strings.en.quote, 'en-US');

    expect(text).toContain('Deep clean');
    expect(text).toContain('3 bedrooms, 2 bathrooms');
    expect(text).toContain('Monthly');
    expect(text).toContain('Oven, Windows');
    expect(text).toContain(`$${quote.total}`);
  });

  it('writes the message in Spanish on the Spanish page', () => {
    const quote = calculateQuote({ service: 'standard', bedrooms: 2, bathrooms: 1 }, pricing);
    const text = buildMessage(quote, strings.es.quote, 'es-US');

    expect(text).toContain('Limpieza estándar');
    expect(text).toContain('2 habitaciones, 1 baño');
    expect(text).not.toContain('Extras');
  });
});

describe('whatsappUrl', () => {
  it('keeps only the digits of the phone and encodes the text', () => {
    const url = whatsappUrl('+1 (704) 555-0137', 'Hi! 2 beds & 1 bath');
    expect(url).toBe('https://wa.me/17045550137?text=Hi!%202%20beds%20%26%201%20bath');
  });
});
