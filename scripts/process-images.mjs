// Turns the raw phone photos in /assets into web-ready images:
//  - flash (도안): transparent "ink only" cut-outs + the original sketch photo
//  - work (작업): responsive webp sizes
//  - tiny blur placeholders written to src/data/placeholders.json
//  - an Open Graph share image
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(root, 'assets');
const OUT = path.join(root, 'public', 'img');
const placeholders = {};

// crop boxes as fractions of the upright photo: [x0, y0, x1, y1]
const FLASH = [
  { id: 'f01', file: '도안1.jpeg', crop: [0.059, 0.3, 0.889, 0.767] },
  { id: 'f02', file: '도안2.jpeg', crop: [0.207, 0.356, 0.815, 0.767] },
  { id: 'f03', file: '도안3.jpeg', crop: [0.119, 0.3, 0.815, 0.55] },
  { id: 'f04', file: '도안4.jpeg', crop: [0.119, 0.205, 0.83, 0.727] },
  { id: 'f05', file: '도안5.jpeg', crop: [0.274, 0.239, 0.689, 0.789] },
];
const WORK = ['작업1', '작업2', '작업3', '작업4', '작업5'].map((f, i) => ({
  id: `w0${i + 1}`,
  file: `${f}.jpeg`,
}));

const upright = (file) => sharp(path.join(SRC, file)).rotate();

async function placeholder(id, pipeline) {
  const buf = await pipeline.resize(16).webp({ quality: 40 }).toBuffer();
  placeholders[id] = `data:image/webp;base64,${buf.toString('base64')}`;
}

/** Drop connected ink blobs smaller than minArea px (paper fibres, dust). */
function removeSpecks(rgba, w, h, minArea) {
  const seen = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  const members = new Int32Array(w * h);
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || rgba[start * 4 + 3] < 40) continue;
    let sp = 0;
    let count = 0;
    stack[sp++] = start;
    seen[start] = 1;
    while (sp) {
      const p = stack[--sp];
      members[count++] = p;
      const x = p % w;
      const y = (p / w) | 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          const q = yy * w + xx;
          if (!seen[q] && rgba[q * 4 + 3] >= 40) {
            seen[q] = 1;
            stack[sp++] = q;
          }
        }
    }
    if (count < minArea) for (let i = 0; i < count; i++) rgba[members[i] * 4 + 3] = 0;
  }
  // faint haze: keep soft pixels only where they hug a real line (anti-aliased edges)
  const near = new Uint8Array(w * h);
  const R = 2;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] < 40) continue;
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h) near[yy * w + xx] = 1;
        }
    }
  for (let i = 0; i < w * h; i++) if (!near[i]) rgba[i * 4 + 3] = 0;
}

/** Extract the pen lines from a kraft-paper photo into a transparent PNG buffer. */
async function extractInk({ file, crop }) {
  const meta = await upright(file).metadata();
  // .metadata() reports pre-rotation size; swap when EXIF says the photo is rotated
  const rotated = (meta.orientation ?? 1) >= 5;
  const W = rotated ? meta.height : meta.width;
  const H = rotated ? meta.width : meta.height;
  const left = Math.round(crop[0] * W);
  const top = Math.round(crop[1] * H);
  const width = Math.round((crop[2] - crop[0]) * W);
  const height = Math.round((crop[3] - crop[1]) * H);

  const work = 1600;
  const { data: gray, info } = await upright(file)
    .extract({ left, top, width, height })
    .resize({ width: work })
    .greyscale()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const w = info.width;
  const h = info.height;

  // background estimate: downscale, max-filter (removes the dark lines), blur, upscale
  const k = 8;
  const sw = Math.ceil(w / k);
  const sh = Math.ceil(h / k);
  const small = await sharp(gray, { raw: { width: w, height: h, channels: 1 } })
    .resize(sw, sh, { kernel: 'cubic' })
    .raw()
    .toBuffer();
  const r = 4;
  const maxed = Buffer.alloc(sw * sh);
  for (let y = 0; y < sh; y++)
    for (let x = 0; x < sw; x++) {
      let m = 0;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          const xx = Math.min(sw - 1, Math.max(0, x + dx));
          const yy = Math.min(sh - 1, Math.max(0, y + dy));
          const v = small[yy * sw + xx];
          if (v > m) m = v;
        }
      maxed[y * sw + x] = m;
    }
  const bg = await sharp(maxed, { raw: { width: sw, height: sh, channels: 1 } })
    .blur(3)
    .resize(w, h, { kernel: 'cubic', fit: 'fill' })
    .raw()
    .toBuffer();

  const t0 = 0.48; // fully inked
  const t1 = 0.8; // paper
  const rgba = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    const n = gray[i] / Math.max(1, bg[i]);
    let a = (t1 - n) / (t1 - t0);
    a = Math.min(1, Math.max(0, a));
    a = a * a * (3 - 2 * a); // smoothstep
    rgba[i * 4] = 21;
    rgba[i * 4 + 1] = 17;
    rgba[i * 4 + 2] = 14;
    rgba[i * 4 + 3] = Math.round(a * 255);
  }
  // the corners of phone photos are shadowy: clear a thin frame before cleaning
  const m = Math.round(Math.min(w, h) * 0.035);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (x < m || y < m || x >= w - m || y >= h - m) rgba[(y * w + x) * 4 + 3] = 0;
  removeSpecks(rgba, w, h, 220);
  // bounding box of the drawing, then give it some air
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (rgba[(y * w + x) * 4 + 3] >= 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;
  const pad = Math.round(Math.max(bw, bh) * 0.05);
  return sharp(rgba, { raw: { width: w, height: h, channels: 4 } })
    .extract({ left: x0, top: y0, width: bw, height: bh })
    .extend({ top: pad, bottom: pad, left: pad, right: pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer({ resolveWithObject: true });
}

const sizes = {};
let ogInk;

for (const f of FLASH) {
  const { data, info } = await extractInk(f);
  sizes[f.id] = { w: info.width, h: info.height };
  for (const width of [600, 1200]) {
    await sharp(data)
      .resize({ width: Math.min(width, info.width) })
      .webp({ quality: 88, alphaQuality: 90 })
      .toFile(path.join(OUT, 'flash', `${f.id}-ink-${width}.webp`));
  }
  if (f.id === 'f04') ogInk = data;
  for (const width of [800, 1600]) {
    await upright(f.file)
      .resize({ width })
      .webp({ quality: 80 })
      .toFile(path.join(OUT, 'flash', `${f.id}-paper-${width}.webp`));
  }
  await placeholder(`${f.id}-paper`, upright(f.file));
  console.log('flash', f.id, info.width, 'x', info.height);
}

for (const wk of WORK) {
  for (const width of [640, 1080, 1600]) {
    await upright(wk.file)
      .resize({ width })
      .webp({ quality: 78 })
      .toFile(path.join(OUT, 'work', `${wk.id}-${width}.webp`));
  }
  await placeholder(wk.id, upright(wk.file));
  console.log('work', wk.id);
}

// Open Graph share card (1200x630): kraft paper + the flying man + wordmark
{
  const ink = await sharp(ogInk).resize({ height: 520 }).toBuffer();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .1  0 0 0 .35 0"/></filter>
    <rect width="1200" height="630" fill="#C8A878"/>
    <rect width="1200" height="630" filter="url(#n)"/>
    <text x="80" y="330" font-family="Georgia, 'Times New Roman', serif" font-size="210" font-style="italic" fill="#15110E">Ante</text>
    <text x="86" y="410" font-family="Menlo, monospace" font-size="26" letter-spacing="6" fill="#15110E">POETIC PRIMITIVISM — HAND POKE</text>
    <circle cx="96" cy="500" r="10" fill="#B8341F"/>
  </svg>`;
  await sharp(Buffer.from(svg))
    .composite([{ input: ink, left: 640, top: 55 }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(path.join(root, 'public', 'og.jpg'));
}

await fs.writeFile(
  path.join(root, 'src', 'data', 'generated.json'),
  JSON.stringify({ placeholders, inkSizes: sizes }, null, 2),
);
console.log('done');
