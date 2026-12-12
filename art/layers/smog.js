// Smog: a grimy, translucent haze over the city, so the outside reads sad
// and dead and the source reads alive. Drawn as a layer of semi-transparent
// pixels (the compositor alpha-blends them): olive-grey, in drifting patches
// from low-frequency noise, thickening toward the page edges. It stays off
// the source box (fading in over the first pixels outside it, past the tree
// canopies) and off the legend strip below it.
import { PLAZA } from '../geometry.js';
import { hash } from '../lib/rng.js';
import { LEGEND } from './legend.js';

const SRC = { x0: PLAZA.x - 6, y0: PLAZA.y - 6, x1: PLAZA.x + PLAZA.size + 5, y1: PLAZA.y + PLAZA.size + 5 };
const FADE = 22; // px of fade outside the source box
const LG = LEGEND.box;

/** Smooth value noise in [0, 1). */
function noise(x, y, cell, salt) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
  const fx = x / cell - gx, fy = y / cell - gy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(gx, gy, salt), b = hash(gx + 1, gy, salt), c = hash(gx, gy + 1, salt), d = hash(gx + 1, gy + 1, salt);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

const outside = (x, y, b, pad = 0) => Math.max(b.x0 - pad - x, x - b.x1 - pad, b.y0 - pad - y, y - b.y1 - pad, 0);

export default {
  id: 'smog',
  name: 'Smog',
  draw({ fillAll }) {
    const hex = (v) => Math.round(v).toString(16).padStart(2, '0');
    fillAll((x, y) => {
      const ds = outside(x, y, SRC);
      if (ds === 0) return null;
      if (outside(x, y, LG) === 0) return null;
      const near = Math.min(1, ds / FADE, outside(x, y, LG) / 8);
      const edge = Math.max(Math.abs(x - 425) / 425, Math.abs(y - 550) / 550); // 0 centre … 1 page edge
      const n = noise(x, y, 46, 1) * 0.65 + noise(x, y, 17, 2) * 0.35;
      let a = (0.22 + 0.18 * edge + 0.16 * (n - 0.5)) * near;
      // Grime specks.
      const speck = hash(x, y, 3) < 0.012;
      if (speck) a = Math.max(a, 0.45 * near);
      const tone = n > 0.55 ? [0x6e, 0x6a, 0x52] : [0x5a, 0x56, 0x44];
      return '#' + tone.map(hex).join('') + hex(Math.max(0, Math.min(255, a * 255)));
    });
  },
};
