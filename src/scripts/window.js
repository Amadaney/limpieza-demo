// The dirty window: draws the dirty photo on a canvas and erases it where you wipe.
import { cleanShare, createGlass, wipe } from '../lib/wipe.js';

const ENOUGH = 0.62; // from here on, the rest cleans itself

export function initWindow() {
  const box = document.querySelector('[data-window]');
  const canvas = box?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!box || !ctx) return;

  const photo = box.querySelector('img');
  const button = box.querySelector('[data-finish-btn]');
  const status = box.querySelector('[data-status]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const grime = new Image();
  let glass = createGlass();
  let strokes = [];
  let last = null;
  let done = false;
  let frame = 0;

  // Same crop as the photo behind (object-fit: cover + object-position).
  function paint() {
    const { clientWidth: w, clientHeight: h } = canvas;
    const dpr = Math.min(devicePixelRatio, 1.5);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const k = Math.max(w / grime.naturalWidth, h / grime.naturalHeight);
    const [gw, gh] = [grime.naturalWidth * k, grime.naturalHeight * k];
    ctx.drawImage(grime, (w - gw) * px, (h - gh) * py, gw, gh);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    strokes.forEach((s) => erase(...s));
  }

  const radius = () => Math.max(34, Math.min(canvas.clientHeight * 0.17, 84));

  // Three soft passes: the edge keeps a bit of smear, like a real cloth.
  function erase(x0, y0, x1, y1) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const r = radius();
    for (const [size, alpha] of [[2.3, 0.25], [2, 0.5], [1.7, 1]]) {
      ctx.lineWidth = r * size;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(x0 * w, y0 * h);
      ctx.lineTo(x1 * w + 0.01, y1 * h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function move(x, y) {
    const [x0, y0] = last ?? [x, y];
    strokes.push([x0, y0, x, y]);
    erase(x0, y0, x, y);
    const r = radius();
    wipe(glass, x0, y0, x, y, r / canvas.clientWidth, r / canvas.clientHeight);
    last = [x, y];
  }

  function finish() {
    done = true;
    cancelAnimationFrame(frame);
    box.classList.add('is-clean');
    button.textContent = box.dataset.again;
    status.textContent = box.dataset.done;
  }

  function reset() {
    done = false;
    glass = createGlass();
    strokes = [];
    last = null;
    status.textContent = '';
    button.textContent = box.dataset.finish;
    box.classList.remove('is-clean');
    paint();
  }

  // Wipes by itself along a list of points. `ms` 0 draws it at once.
  function sweep(points, ms, then) {
    const at = (p) => {
      const s = Math.min(p * (points.length - 1), points.length - 1.0001);
      const [a, b] = [points[Math.floor(s)], points[Math.floor(s) + 1]];
      return [a[0] + (b[0] - a[0]) * (s % 1), a[1] + (b[1] - a[1]) * (s % 1)];
    };
    last = null;
    let start;
    let prev = 0;
    const tick = (now) => {
      start ??= now;
      const p = ms ? Math.min(1, (now - start) / ms) : 1;
      const eased = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      for (let q = prev; q < eased; q += 0.02) move(...at(q));
      move(...at(eased));
      prev = eased;
      if (p < 1) frame = requestAnimationFrame(tick);
      else {
        last = null;
        then?.();
      }
    };
    if (ms) frame = requestAnimationFrame(tick);
    else tick(0);
  }

  canvas.addEventListener('pointermove', (e) => {
    // A mouse wipes by passing over; a finger needs to be down (vertical drags still scroll).
    if (done || (e.pointerType !== 'mouse' && !e.pressure && !e.buttons)) return;
    cancelAnimationFrame(frame);
    const b = canvas.getBoundingClientRect();
    move((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    box.classList.add('is-touched');
    if (cleanShare(glass) > ENOUGH) finish();
  });
  for (const type of ['pointerdown', 'pointerleave', 'pointerup', 'pointercancel']) canvas.addEventListener(type, () => (last = null));

  button.addEventListener('click', () => {
    if (done) return reset();
    cancelAnimationFrame(frame);
    if (calm.matches) return finish();
    // Side to side, top to bottom, like a squeegee.
    const zigzag = Array.from({ length: 90 }, (_, i) => [0.5 - 0.52 * Math.cos((i / 89) * Math.PI * 4), 0.08 + (i / 89) * 0.86]);
    sweep(zigzag, 1200, finish);
  });

  grime.onload = () => {
    paint();
    box.classList.add('is-dirty');
    box.querySelector('[data-bar]').hidden = false;
    // One wipe shows how it works.
    const hello = Array.from({ length: 40 }, (_, i) => {
      const x = i / 39;
      return [-0.04 + x * 0.72, 0.52 - 0.2 * Math.sin(x * Math.PI * 2.6) - x * 0.08];
    });
    sweep(hello, calm.matches ? 0 : 1000);
    let width = canvas.clientWidth;
    new ResizeObserver(() => {
      if (canvas.clientWidth === width) return;
      width = canvas.clientWidth;
      if (!done) paint();
    }).observe(canvas);
  };
  grime.src = box.dataset.grime;
}
