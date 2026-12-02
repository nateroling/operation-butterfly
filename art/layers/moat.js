// Layer 4: moat. A water ring that follows the logo silhouette.
import { MOAT } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';

export default {
  id: 'moat',
  name: 'Moat',
  draw({ fillRR }) {
    fillRR(MOAT, (x, y) => (hash(x, y, 40) < 0.04 ? 'waterGlint' : pick(['water', 'water2', 'water3'], hash(x, y, 41))));
  },
};
