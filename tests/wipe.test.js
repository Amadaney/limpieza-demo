import { describe, it, expect } from 'vitest';
import { cleanShare, createGlass, wipe } from '../src/lib/wipe.js';

describe('the hero window', () => {
  it('starts dirty', () => {
    expect(cleanShare(createGlass())).toBe(0);
  });

  it('cleans a band from side to side, without gaps on fast moves', () => {
    const glass = wipe(createGlass(20, 10), 0, 0.5, 1, 0.5, 0.1, 0.1);
    const row = [...glass.cells.slice(5 * 20, 6 * 20)];
    expect(row.every((c) => c === 1)).toBe(true);
    expect(cleanShare(glass)).toBeCloseTo(0.2, 1);
  });

  it('does not count the same spot twice', () => {
    const glass = createGlass();
    wipe(glass, 0.2, 0.5, 0.6, 0.5, 0.1);
    const once = cleanShare(glass);
    wipe(glass, 0.2, 0.5, 0.6, 0.5, 0.1);
    expect(cleanShare(glass)).toBe(once);
  });

  it('ignores wipes outside the glass and reaches 100 %', () => {
    const glass = createGlass();
    wipe(glass, -3, -3, -2, -2, 0.1);
    expect(cleanShare(glass)).toBe(0);
    wipe(glass, 0, 0.5, 1, 0.5, 1);
    expect(cleanShare(glass)).toBe(1);
  });
});
