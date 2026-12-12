// Layer 4: plaza. The source's ground: an open square of warm paving that
// fills the whole 4 × 4 block area out to the streets, with no wall and no
// moat. Flagstones are irregular (jittered cells, not a grid), trees stand in
// round planters where the logo's paths cross and along the edges, and
// benches face in.
import { PLAZA, LOGO, PITCH, CELL, GAP } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';

const STONE = 7; // mean flagstone size

/** Nearest and second-nearest jittered cell centres to (x, y). */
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

/** Trees in planters: at the four inner crossings of the logo's paths, and a few along the edges. */
export const PLAZA_TREES = [
  ...[1, 2].flatMap((i) => [1, 2].map((j) => [LOGO.x + i * PITCH - GAP / 2, LOGO.y + j * PITCH - GAP / 2])),
  [PLAZA.x + 5, PLAZA.y + 5], [PLAZA.x + PLAZA.size - 6, PLAZA.y + 5],
  [PLAZA.x + 5, PLAZA.y + PLAZA.size - 6], [PLAZA.x + PLAZA.size - 6, PLAZA.y + PLAZA.size - 6],
];

export default {
  id: 'plaza',
  name: 'Plaza',
  draw({ P, R, Ci }) {
    for (let y = PLAZA.y; y < PLAZA.y + PLAZA.size; y++) for (let x = PLAZA.x; x < PLAZA.x + PLAZA.size; x++) {
      const { id, edge } = stones(x, y);
      P(x, y, edge < 0.9 ? 'pavingJoint' : pick(['paving', 'paving', 'paving2', 'paving3'], hash(id, 3, 62)));
    }
    // Planters and their trees.
    for (const [x, y] of PLAZA_TREES) {
      Ci(x, y, 6, 'planter'); Ci(x, y, 5, 'grass2');
      Ci(x + 2, y + 2, 6, 'treeDark'); Ci(x, y, 6, 'tree'); Ci(x - 2, y - 2, 2, 'treeLight');
    }
    // Benches in the margin, between the zones, facing in.
    for (let i = 0; i < 3; i++) {
      const bx = LOGO.x + i * PITCH + CELL / 2 - 8;
      R(bx, PLAZA.y + 3, 16, 3, 'timber'); R(bx, PLAZA.y + 6, 16, 1, 'timberDark');
      R(bx, PLAZA.y + PLAZA.size - 7, 16, 3, 'timber'); R(bx, PLAZA.y + PLAZA.size - 4, 16, 1, 'timberDark');
    }
  },
};
