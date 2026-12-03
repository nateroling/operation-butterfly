// Layer 5: wall. Stone wall with its shadow on the water, and people standing on it.
import { WALL, INNER, MOAT } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';

export default {
  id: 'wall',
  name: 'Wall',
  draw({ fillRR, inRR, R }) {
    const [x0, y0, x1, y1, r] = WALL;
    // Shadow, offset down-right onto the moat (and only onto the water).
    const onWater = (x, y) => inRR(x, y, MOAT[0], MOAT[1], MOAT[2], MOAT[3], MOAT[4]);
    fillRR([x0 + 2, y0 + 2, x1 + 2, y1 + 2, r], (x, y) => (onWater(x, y) ? 'waterShadow' : null));
    // Stone with a mortar grid.
    fillRR(WALL, (x, y) => (x % 5 === 0 || y % 4 === 0 ? 'mortar' : pick(['stone', 'stone2', 'stone3'], hash(x, y, 42))));
    // People on the wall (only on the ring between the wall's outer edge and the inner grass).
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inRR(x, y, x0, y0, x1, y1, r)) continue;
      if (inRR(x, y, INNER[0], INNER[1], INNER[2], INNER[3], INNER[4])) continue;
      if (hash(x, y, 44) < 0.01) { R(x - 1, y + 1, 4, 2, 'white'); R(x, y, 2, 2, 'laneYellow'); }
    }
  },
};
