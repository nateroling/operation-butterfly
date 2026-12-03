// Render the page to a PNG with no dependencies.
//   node scripts/export.js            → out/operation-butterfly.png at ×6 (2550 × 3300, 300 dpi)
//   node scripts/export.js 2          → ×2 (850 × 1100) for screen
//   node scripts/export.js 6 path.png → custom output path
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { deflateSync } from 'node:zlib';
import { PAGE } from '../art/geometry.js';
import { renderPage } from '../art/render.js';
import { toRGBA } from '../art/lib/buffer.js';

const scale = Number(process.argv[2] || PAGE.printScale);
if (!Number.isInteger(scale) || scale < 1) throw new Error('Scale must be a positive integer');
const out = process.argv[3] || `out/operation-butterfly${scale === PAGE.printScale ? '' : `@${scale}x`}.png`;

const { width, height, bytes } = toRGBA(renderPage(), scale, 0x000000ff);

// PNG encoder: RGBA 8-bit, filter 0 on every row, plus a pHYs chunk for 300 dpi at print scale.
const crcTable = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc((width * 4 + 1) * height);
for (let y = 0; y < height; y++) Buffer.from(bytes.buffer, y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
const dpi = (300 / PAGE.printScale) * scale; // ×6 → 300 dpi, ×2 → 100 dpi
const ppm = Math.round(dpi / 0.0254);
const phys = Buffer.alloc(9); phys.writeUInt32BE(ppm, 0); phys.writeUInt32BE(ppm, 4); phys[8] = 1;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr), chunk('pHYs', phys), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0)),
]);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, png);
console.log(`Wrote ${out} (${width} × ${height}, ${Math.round(dpi)} dpi)`);
