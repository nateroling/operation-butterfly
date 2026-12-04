// Layer 6: farm grounds. Grass inside the wall, trees on the margins, and the
// dirt under the field grid that shows through as paths between fields.
import { INNER, FARM, GAP } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';

export default {
  id: 'farm-grounds',
  name: 'Farm grounds',
  draw({ fillRR, inRR, Ci, P }) {
    fillRR(INNER, (x, y) => pick(['grass', 'grass2', 'grass3'], hash(x, y, 43)));

    // Margin trees, kept off the field grid.
    const [ix0, iy0, ix1, iy1] = INNER;
    for (let y = iy0; y <= iy1; y++) for (let x = ix0; x <= ix1; x++) {
      const near = GAP / 2; // keep trees from spilling onto the fields
      if (x > FARM.x - near && x < FARM.x + FARM.size + near - 2 && y > FARM.y - near && y < FARM.y + FARM.size + near - 2) continue;
      if (inRR(x, y, ix0 + 6, iy0 + 6, ix1 - 6, iy1 - 6, INNER[4].map((r) => Math.max(0, r - 6))) && hash(x, y, 45) < 0.005) {
        Ci(x + 3, y + 3, 6, 'treeDark'); Ci(x, y, 6, 'tree'); Ci(x - 2, y - 2, 2, 'treeLight');
      }
    }

    // Dirt under the whole field grid, four px wider on each side.
    for (let y = FARM.y - 4; y < FARM.y + FARM.size + 4; y++)
      for (let x = FARM.x - 4; x < FARM.x + FARM.size + 4; x++)
        P(x, y, pick(['dirt', 'dirt2', 'dirt3'], hash(x, y, 46)));
  },
};
