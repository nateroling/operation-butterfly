// Smog: a grimy haze over the city, so the outside reads sad and dead and
// the source reads alive. Two parts, both drawn as semi-transparent pixels
// that the compositor alpha-blends:
//   - a thin base haze in drifting noise patches, thicker toward the page
//     edges, with grime specks;
//   - smog clouds: flat, stacked capsule shapes (pills joined by narrow
//     necks, in the style of a flat-illustration sky), olive-grey, each with
//     a darker shadow dropped below it onto the city.
// It stays off the source's whole box (the corners outside the logo's curve
// are meadow), fading in over the first pixels outside it, and off the name
// strip's meadow.
import { PAGE, CITY, PLAZA } from '../geometry.js';
import { LEGEND } from './legend.js';

// The name strip below the source, up over the old street to meet it.
const SRC = { x0: PLAZA.x, y0: PLAZA.y, x1: PLAZA.x + PLAZA.size - 1, y1: PLAZA.y + PLAZA.size - 1 };
const LG = { ...LEGEND.box, y0: LEGEND.box.y0 - CITY.street };
import { hash, rng } from '../lib/rng.js';

const FADE = 10; // px of fade outside the source outline
const SHADOW = { dx: 4, dy: 7 };

/** Smooth value noise in [0, 1). */
function noise(x, y, cell, salt) {
  const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
  const fx = x / cell - gx, fy = y / cell - gy;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const a = hash(gx, gy, salt), b = hash(gx + 1, gy, salt), c = hash(gx, gy + 1, salt), d = hash(gx + 1, gy + 1, salt);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

const outside = (x, y, b, pad = 0) => Math.max(b.x0 - pad - x, x - b.x1 - pad, b.y0 - pad - y, y - b.y1 - pad, 0);

/** The clouds: a coverage map, 1 = cloud body, 2 = shadow. */
function cloudMap() {
  const { w: W, h: H } = PAGE;
  const body = new Uint8Array(W * H), shadow = new Uint8Array(W * H);
  const pill = (map, x0, y0, w, h, dx = 0, dy = 0) => {
    const r = h / 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cx = x < r ? r : x > w - r ? w - r : x;
      const ex = x + 0.5 - cx, ey = y + 0.5 - r;
      if (ex * ex + ey * ey > r * r) continue;
      const px = x0 + x + dx, py = y0 + y + dy;
      if (px >= 0 && py >= 0 && px < W && py < H) map[py * W + px] = 1;
    }
  };
  const r = rng(38100);
  // Cluster centres, spread over the page; the source box is skipped when drawing.
  const SEEDS = [
    [70, 50], [420, 60], [740, 150], [150, 230], [560, 250], [60, 420], [790, 420],
    [130, 640], [760, 640], [300, 820], [700, 850], [90, 960], [480, 1000], [800, 1040],
  ];
  for (const [sx, sy] of SEEDS) {
    // A stack of 2–4 capsules, each offset sideways from the last, with a
    // narrow neck joining them.
    const n = 2 + Math.floor(r() * 3);
    let x = sx - 30 + Math.floor(r() * 20), y = sy - 10;
    let prevW = 0;
    for (let k = 0; k < n; k++) {
      const h = 16 + Math.floor(r() * 4) * 3; // 16 to 25
      const w = 50 + Math.floor(r() * 80);
      if (k > 0) {
        // Neck: a thin pill straddling the seam.
        const nx = x + Math.floor(Math.min(prevW, w) * (0.25 + r() * 0.4));
        pill(body, nx, y - 5, 16 + Math.floor(r() * 14), 10);
      }
      pill(body, x, y, w, h);
      // A little loose puff beside some layers.
      if (r() < 0.4) pill(body, x + w + 5, y + Math.floor(h / 2) - 5, 18 + Math.floor(r() * 16), 11);
      prevW = w;
      x += Math.floor((r() - 0.5) * 70);
      y += h - 3;
    }
  }
  // Shadows: the body, dropped down and right, only where there is no body.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const sx = x - SHADOW.dx, sy = y - SHADOW.dy;
    if (sx >= 0 && sy >= 0 && body[sy * W + sx] && !body[y * W + x]) shadow[y * W + x] = 1;
  }
  return { body, shadow };
}

export default {
  id: 'smog',
  name: 'Smog',
  draw({ fillAll, W }) {
    const { body, shadow } = cloudMap();
    const hex = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
    fillAll((x, y) => {
      const ds = outside(x, y, SRC); // the whole source box: the curve's corners are meadow
      if (ds === 0) return null;
      const dl = outside(x, y, LG);
      if (dl === 0) return null;
      const near = Math.min(1, ds / FADE, dl / 8); // and off the name strip's meadow
      const i = y * W + x;
      if (body[i]) {
        // Cloud body: flat and pale, a touch lighter on its top rows.
        const top = !body[i - W * 2];
        const tone = top ? [0xa6, 0xa2, 0x8a] : [0x90, 0x8c, 0x74];
        return '#' + tone.map(hex).join('') + hex(0.8 * near * 255);
      }
      if (shadow[i]) return '#2e2c24' + hex(0.42 * near * 255);
      const edge = Math.max(Math.abs(x - 425) / 425, Math.abs(y - 550) / 550); // 0 centre … 1 page edge
      const n = noise(x, y, 46, 1) * 0.65 + noise(x, y, 17, 2) * 0.35;
      let a = (0.14 + 0.14 * edge + 0.14 * (n - 0.5)) * near;
      if (hash(x, y, 3) < 0.01) a = Math.max(a, 0.4 * near); // grime specks
      const tone = n > 0.55 ? [0x6e, 0x6a, 0x52] : [0x5a, 0x56, 0x44];
      return '#' + tone.map(hex).join('') + hex(a * 255);
    });
  },
};
