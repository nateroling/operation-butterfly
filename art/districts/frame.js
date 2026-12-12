// Shared helpers for the districts that fill out the rest of the city:
// a block frame (which blocks a district covers, in page pixels), walls,
// big 2× titles, cars, fire and smoke. Figures live in figures.js.
import { CITY } from '../geometry.js';
import { hash } from '../lib/rng.js';
import { FONT, sprite, sign } from './figures.js';

/** The page box of a district covering bw × bh city blocks from (bx, by). Streets between them are built over. */
export function blockFrame(bx, by, bw, bh) {
  const x0 = bx * CITY.block + CITY.street, y0 = by * CITY.block + CITY.street;
  const w = bw * CITY.block - CITY.street, h = bh * CITY.block - CITY.street;
  return { bx, by, bw, bh, x0, y0, w, h, box: { x0, y0, x1: x0 + w - 1, y1: y0 + h - 1 } };
}

/** Paint a wall ring `t` px thick around a w × h box; color(ring, x, y) picks each pixel. */
export function walls(P, w, h, t, color) {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ring = Math.min(x, y, w - 1 - x, h - 1 - y);
    if (ring < t) P(x, y, color(ring, x, y));
  }
}

/** Text in the 3 × 5 font at scale s, with an optional drop shadow. Returns its width. */
export function bigText(SS, x, y, str, c, s = 2, shadow) {
  [...str].forEach((ch, i) => {
    const g = FONT[ch] || FONT[' '];
    if (shadow) SS(x + i * 4 * s + 1, y + 1, g, { r: shadow }, s);
    SS(x + i * 4 * s, y, g, { r: c }, s);
  });
  return str.length * 4 * s - s;
}

/** A car from above, 8 wide and 13 long (back at the top of the rows). */
export const CAR = [
  '.rbbbbr.',
  'bbbbbbbb',
  'bwwwwwwb',
  'bBBBBBBb',
  'bBBBBBBb',
  'bBBBBBBb',
  'bBBBBBBb',
  'bwwwwwwb',
  'bwwwwwwb',
  'bbbbbbbb',
  'bbbbbbbb',
  'bbbbbbbb',
  '.ybbbby.',
];
export const CAR_COLORS = ['carRed', 'carBlue', 'carWhite', 'carBlack', 'carSilver', 'carSilver', 'carWhite', 'carYellow', 'carGreen'];
/** Draw a car facing `dir` ('down' = nose down the page). Body is a palette name; roof is `roof`. */
export function car(P, x, y, dir, body, roof = body) {
  sprite(P, x, y, dir, CAR, { b: body, B: roof, w: 'windshield', r: 'angry', y: 'neonYellow' });
}

/** A ragged fire centred on (x, y), radius r. */
export function fire(P, x, y, r, salt) {
  for (let j = -r - 2; j <= r; j++) for (let i = -r; i <= r; i++) {
    const q = i * i + (j < 0 ? j * j * 0.6 : j * j);
    if (q > r * r + 1 || hash(i, j, salt) < 0.25) continue;
    const t = q / (r * r + 1);
    P(x + i, y + j, t < 0.2 ? 'neonYellow' : t < 0.55 ? 'fire' : hash(i, j, salt + 1) < 0.5 ? 'neonOrange' : 'angry');
  }
}

/** A smoke trail drifting up-right from (x, y), n puffs. */
export function smoke(P, x, y, n, salt, c = 'smoke') {
  for (let k = 0; k < n; k++) {
    const cx = x + k * 2 + Math.round(Math.sin(k + salt) * 2), cy = y - k * 3;
    const rr = 1 + (k >> 2);
    for (let j = -rr; j <= rr; j++) for (let i = -rr; i <= rr; i++) if (i * i + j * j <= rr * rr && hash(i + k, j, salt) < 0.7) P(cx + i, cy + j, k % 3 ? c : 'cloudDark');
  }
}

/** A speech bubble with words (3 × 5 font) and a tail at its bottom-left. */
export function say(P, R, S, x, y, lines, opts = {}) {
  const b = sign(R, S, x, y, Array.isArray(lines) ? lines : [lines], opts);
  P(b.x + 3, b.y + b.h, opts.edge || 'ink'); P(b.x + 2, b.y + b.h + 1, opts.edge || 'ink');
  return b;
}
