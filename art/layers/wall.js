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
    fillRR([x0 + 4, y0 + 4, x1 + 4, y1 + 4, r], (x, y) => (onWater(x, y) ? 'waterShadow' : null));
    // Stone with a mortar grid.
    fillRR(WALL, (x, y) => (x % 10 === 0 || y % 8 === 0 ? 'mortar' : pick(['stone', 'stone2', 'stone3'], hash(x, y, 42))));
    // People on the wall (only on the ring between the wall's outer edge and the inner grass).
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inRR(x, y, x0, y0, x1, y1, r)) continue;
      if (inRR(x, y, INNER[0], INNER[1], INNER[2], INNER[3], INNER[4])) continue;
      if (hash(x, y, 44) < 0.0025) { R(x - 2, y + 2, 8, 4, 'white'); R(x, y, 4, 4, 'laneYellow'); }
    }
  },
};
