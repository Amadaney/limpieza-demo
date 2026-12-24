// How much of the hero window is clean. The glass is split into a small grid and each
// wipe marks the cells it touches: much cheaper than reading the canvas pixels.
// Pure functions (no DOM), tested in tests/wipe.test.js.

export function createGlass(cols = 24, rows = 10) {
  return { cols, rows, cells: new Uint8Array(cols * rows) };
}

/** Marks a straight wipe from (x0, y0) to (x1, y1). Positions and radii go from 0 to 1. */
export function wipe(glass, x0, y0, x1, y1, rx, ry = rx) {
  const { cols, rows, cells } = glass;
  const steps = Math.max(1, Math.ceil(Math.hypot((x1 - x0) * cols, (y1 - y0) * rows)));
  for (let s = 0; s <= steps; s++) {
    const x = x0 + ((x1 - x0) * s) / steps;
    const y = y0 + ((y1 - y0) * s) / steps;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const dx = ((c + 0.5) / cols - x) / rx;
        const dy = ((r + 0.5) / rows - y) / ry;
        if (dx * dx + dy * dy <= 1) cells[r * cols + c] = 1;
      }
    }
  }
  return glass;
}

/** Share of the glass that is clean, from 0 to 1. */
export function cleanShare({ cells }) {
  return cells.reduce((sum, c) => sum + c, 0) / cells.length;
}
