// Layer 4: plaza. The source's ground: an open square filling the whole 4 × 4
// block area out to the streets, with no wall and no moat. Cool grey
// flagstones (irregular jittered cells, not a grid) everywhere the logo's
// zones don't cover, including the corners their curves leave open, and a
// border of flowerbeds broken by an entrance in the middle of each side,
// lined up with the crosswalks. Trees are drawn on top, in source-life.
import { PLAZA, LOGO, PITCH, CELL, GAP, MARGIN } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';

const STONE = 6; // mean flagstone size

/** Distance to the edge between the nearest two jittered cell centres, and the nearest's id. */
function stones(x, y) {
  const cx = Math.floor(x / STONE), cy = Math.floor(y / STONE);
  let d1 = 1e9, d2 = 1e9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const gx = cx + i, gy = cy + j;
    const sx = (gx + 0.15 + hash(gx, gy, 60) * 0.7) * STONE, sy = (gy + 0.15 + hash(gx, gy, 61) * 0.7) * STONE;
    const d = (x - sx) ** 2 + (y - sy) ** 2;
    if (d < d1) { d2 = d1; d1 = d; id = gx * 7919 + gy; } else if (d < d2) d2 = d;
  }
  return { id, edge: Math.sqrt(d2) - Math.sqrt(d1) };
}

const PATH = 6; // path width
const { x: X0, y: Y0, size: N } = PLAZA;
const MID = Math.floor(N / 2);
const ENTRY = 16; // half-width of the entrance paths (x 410–443 / y 494–527 on the page)

/** Is page (x, y) on a path? Local u, v from the plaza's top-left. */
function onPath(u, v) {
  const ring = MARGIN / 2 - PATH / 2; // the ring path, centred in the margin
  const inRing = (a) => a >= ring && a < ring + PATH;
  const lo = ring, hi = N - ring - 1;
  // Everything inside the logo's box that the zones don't cover is stone:
  // the paths between them and the corners their curves leave open.
  if (u >= 3 && u < N - 3 && v >= 3 && v < N - 3) return true; // and the margin round it, inside the flowerbeds
  const inside = u >= lo && u <= hi && v >= lo && v <= hi;
  if (inside && (inRing(u) || inRing(v) || inRing(N - 1 - u) || inRing(N - 1 - v))) return true;
  // Between the zones: the gaps, with a strip of lawn either side.
  for (const k of [1, 2]) {
    const g = MARGIN + k * PITCH - GAP / 2 - PATH / 2;
    if ((u >= g && u < g + PATH) || (v >= g && v < g + PATH)) return true;
  }
  // Entrances from the streets.
  if (Math.abs(u - MID) < ENTRY && (v < MARGIN || v >= N - MARGIN)) return true;
  if (Math.abs(v - MID) < ENTRY && (u < MARGIN || u >= N - MARGIN)) return true;
  return false;
}

const FLOWERS = ['heart', 'duck', 'chalkPink', 'paper', 'flowerBlue2', 'templeRedLight'];

export default {
  id: 'plaza',
  name: 'Plaza',
  draw({ P, R }) {
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
      const x = X0 + u, y = Y0 + v;
      if (onPath(u, v)) {
        const { id, edge } = stones(x, y);
        P(x, y, edge < 0.9 ? 'pavingJoint' : pick(['paving', 'paving', 'paving2', 'paving3'], hash(id, 3, 62)));
      } else {
        const q = hash(x, y, 63);
        // Lawn, with flowerbeds in the outer margin.
        const edgeBand = u < 3 || v < 3 || u >= N - 3; // no flowerbed along the south edge: it runs straight into the name lawn
        if (edgeBand && hash(Math.floor(x / 3), Math.floor(y / 3), 64) < 0.55) P(x, y, q < 0.45 ? pick(FLOWERS, hash(x, y, 65)) : 'flowerLeaf');
        else P(x, y, q < 0.03 ? 'treeLight' : pick(['grass', 'grass2', 'grass3'], hash(x, y, 43)));
      }
    }
    // Benches on the ring path, facing in.
    for (let i = 0; i < 3; i++) {
      if (i === 1) continue; // the entrance is here
      const bx = LOGO.x + i * PITCH + CELL / 2 - 8;
      R(bx, Y0 + 3, 16, 3, 'timber'); R(bx, Y0 + 6, 16, 1, 'timberDark');
      R(bx, Y0 + N - 7, 16, 3, 'timber'); R(bx, Y0 + N - 4, 16, 1, 'timberDark');
    }
  },
};
