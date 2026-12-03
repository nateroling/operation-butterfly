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
      if (inRR(x, y, ix0 + 3, iy0 + 3, ix1 - 3, iy1 - 3, INNER[4].map((r) => Math.max(0, r - 3))) && hash(x, y, 45) < 0.02) {
        Ci(x + 2, y + 2, 3, 'treeDark'); Ci(x, y, 3, 'tree'); P(x - 1, y - 1, 'treeLight');
      }
    }

    // Dirt under the whole field grid, two px wider on each side.
    for (let y = FARM.y - 2; y < FARM.y + FARM.size + 2; y++)
      for (let x = FARM.x - 2; x < FARM.x + FARM.size + 2; x++)
        P(x, y, pick(['dirt', 'dirt2', 'dirt3'], hash(x, y, 46)));
  },
};
