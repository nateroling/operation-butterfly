// Render the page to a PNG with no dependencies.
//   node scripts/export.js            → out/operation-butterfly.png at ×3 (2550 × 3300, 300 dpi)
//   node scripts/export.js 1          → ×1 (850 × 1100) for screen
//   node scripts/export.js 3 path.png → custom output path
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { PAGE } from '../art/geometry.js';
import { renderPage } from '../art/render.js';
import { toRGBA } from '../art/lib/buffer.js';
import { encodePNG } from './lib/png.js';

const scale = Number(process.argv[2] || PAGE.printScale);
if (!Number.isInteger(scale) || scale < 1) throw new Error('Scale must be a positive integer');
const out = process.argv[3] || `out/operation-butterfly${scale === PAGE.printScale ? '' : `@${scale}x`}.png`;

const img = toRGBA(renderPage(), scale, 0x000000ff);
const dpi = (300 / PAGE.printScale) * scale; // ×3 → 300 dpi, ×1 → 100 dpi
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, encodePNG(img, dpi));
console.log(`Wrote ${out} (${img.width} × ${img.height}, ${Math.round(dpi)} dpi)`);
