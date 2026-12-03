// Layer 1: ground. Asphalt everywhere, with the city street grid's dashed centre lines.
import { CITY } from '../geometry.js';

export default {
  id: 'ground',
  name: 'Ground',
  draw({ fillAll }) {
    const { block, street } = CITY;
    const mid = Math.floor(street / 2);
    fillAll((x, y) => {
      const mx = x % block, my = y % block;
      const dash = (mx === mid && y % 6 < 3) || (my === mid && x % 6 < 3);
      return dash ? 'streetDash' : 'street';
    });
  },
};
