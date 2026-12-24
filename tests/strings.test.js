import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { strings } from '../src/i18n/strings.js';
import { credits } from '../src/data/photos.js';

const keys = (o, path = '') =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${path}${k}.`) : [`${path}${k}`]));

describe('texts and photos', () => {
  it('has the same texts in English and Spanish', () => {
    expect(keys(strings.es).sort()).toEqual(keys(strings.en).sort());
  });

  it('has a file, an author and a licence for every photo', () => {
    for (const c of credits) {
      expect(existsSync(`src/assets/photos/${c.file}.jpg`), c.file).toBe(true);
      expect(c.by && c.licenceUrl && c.page).toBeTruthy();
    }
  });
});
