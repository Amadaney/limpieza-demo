// Builds the WhatsApp message for "Book this quote".
// Pure functions: the page passes in the quote and the texts of its language.
import { formatMoney } from './quote.js';

/**
 * @param {ReturnType<import('./quote.js').calculateQuote>} quote
 * @param {any} t  the `quote` block of the language file (src/i18n/*.js)
 * @param {string} locale  'en-US' or 'es-US'
 */
export function buildMessage(quote, t, locale = 'en-US') {
  const { input } = quote;
  const money = (n) => formatMoney(n, quote.currency, locale);
  const rooms = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const lines = [
    t.message.greeting,
    '',
    `• ${t.message.service}: ${t.services[input.service].name}`,
    `• ${t.message.home}: ${rooms(input.bedrooms, t.message.bedroom, t.message.bedrooms)}, ${rooms(input.bathrooms, t.message.bathroom, t.message.bathrooms)}`,
    `• ${t.message.frequency}: ${t.frequencies[input.frequency].name}`,
  ];

  if (input.extras.length) {
    const names = input.extras.map((key) => t.extras[key].name).join(', ');
    lines.push(`• ${t.message.extras}: ${names}`);
  }

  lines.push(`• ${t.message.estimate}: ${money(quote.total)} ${t.message.perVisit}`, '', t.message.closing);
  return lines.join('\n');
}

/** wa.me link with the message encoded. `phone` holds digits only, country code first. */
export function whatsappUrl(phone, message) {
  const digits = String(phone).replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
