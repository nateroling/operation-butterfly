// Render the high-density open-plan office on its own, and next to the
// current page-density version at the same physical size.
//   node scripts/export-district.js        → out/open-office-hd.png (×3)
//                                             out/open-office-compare.png (current | 2× density)
//   node scripts/export-district.js 6      → a custom scale for the HD render
import { writeFileSync, mkdirSync } from 'node:fs';
import { encodePNG } from './lib/png.js';
import { createBuffer, toRGBA } from '../art/lib/buffer.js';
import { painter } from '../art/lib/draw.js';
import { renderPage } from '../art/render.js';
import { drawOfficeHD, SIZE, DENSITY } from '../art/districts/open-office-hd.js';
import { OFFICE_BOX } from '../art/districts/open-office.js';

const scale = Number(process.argv[2] || 3);
mkdirSync('out', { recursive: true });

// HD office on its own.
const hd = createBuffer(SIZE, SIZE);
drawOfficeHD(painter(hd));
writeFileSync('out/open-office-hd.png', encodePNG(toRGBA(hd, scale, 0x000000ff)));
console.log(`Wrote out/open-office-hd.png (${SIZE * scale} px square)`);

// Side by side at the same physical size: the page version at ×(2·scale), the HD one at ×scale.
const page = renderPage();
const n = OFFICE_BOX.x1 - OFFICE_BOX.x0 + 1;
const cur = createBuffer(n, n);
for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) cur.data[y * n + x] = page.data[(OFFICE_BOX.y0 + y) * page.w + OFFICE_BOX.x0 + x];
const a = toRGBA(cur, scale * DENSITY, 0x000000ff), b = toRGBA(hd, scale, 0x000000ff);
const gap = 8 * scale, W = a.width + gap + b.width, Hh = a.height;
const bytes = new Uint8ClampedArray(W * Hh * 4).fill(255);
for (let y = 0; y < Hh; y++) {
  bytes.set(a.bytes.subarray(y * a.width * 4, (y + 1) * a.width * 4), y * W * 4);
  bytes.set(b.bytes.subarray(y * b.width * 4, (y + 1) * b.width * 4), (y * W + a.width + gap) * 4);
}
writeFileSync('out/open-office-compare.png', encodePNG({ width: W, height: Hh, bytes }));
console.log(`Wrote out/open-office-compare.png (${W} × ${Hh})`);
