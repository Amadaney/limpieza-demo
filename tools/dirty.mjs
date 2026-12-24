// Makes the dirty version of a photo: blur, a brown film, dust, drips and spots.
// node tools/dirty.mjs living-room glass   → src/assets/photos/living-room-dirty.jpg (hero window)
// node tools/dirty.mjs kitchen grease      → src/assets/photos/kitchen-dirty.jpg (before/after)
import sharp from 'sharp';

const [name, kind = 'glass'] = process.argv.slice(2);
const dir = 'src/assets/photos/';
const glass = kind === 'glass';
const { data, info } = await sharp(`${dir}${name}.jpg`).resize({ width: 1800 }).toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;

// Same "random" every time, so the result does not change between runs.
let seed = 7;
const rnd = (a, b) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);

const drips = Array.from({ length: glass ? 46 : 14 }, () => {
  const x = rnd(0, w), y = rnd(-40, h * 0.6), l = rnd(h * 0.1, h * 0.5);
  return `<path d="M${x} ${y}q${rnd(-5, 5)} ${l / 2} ${rnd(-3, 3)} ${l}" stroke="#5b4a2b" stroke-opacity="${rnd(0.08, 0.26)}" stroke-width="${rnd(2, 8)}" fill="none" stroke-linecap="round"/>`;
}).join('');
const spots = Array.from({ length: glass ? 420 : 260 }, () =>
  `<ellipse cx="${rnd(0, w)}" cy="${rnd(0, h)}" rx="${rnd(1, 7)}" ry="${rnd(1, 8)}" fill="#4a3a1e" fill-opacity="${rnd(0.08, 0.4)}"/>`,
).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
  <filter id="dust" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${glass ? '.006 .003' : '.009'}" numOctaves="5" seed="4"/><feColorMatrix values="0 0 0 0 .36  0 0 0 0 .29  0 0 0 0 .16  0 0 0 ${glass ? '2.2 -.75' : '2 -.7'}"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .15  0 0 0 1.5 -.68"/></filter>
  <rect width="100%" height="100%" fill="${glass ? '#a08d62' : '#8a7038'}" fill-opacity="${glass ? 0.46 : 0.28}"/>
  <rect width="100%" height="100%" filter="url(#dust)" opacity="${glass ? 0.75 : 0.6}"/>
  <rect width="100%" height="100%" filter="url(#grain)" opacity=".6"/>
  ${drips}${spots}
</svg>`;

await sharp(data)
  .blur(glass ? 11 : 1.2)
  .modulate({ saturation: 0.55, brightness: glass ? 0.95 : 0.82 })
  .composite([{ input: Buffer.from(svg) }])
  .jpeg({ quality: 72, mozjpeg: true })
  .toFile(`${dir}${name}-dirty.jpg`);
console.log(`${dir}${name}-dirty.jpg`);
