// Layer 1: ground. Asphalt everywhere, with the city street grid's dashed centre lines.
import { CITY } from '../geometry.js';

export default {
  id: 'ground',
  name: 'Ground',
  draw({ fillAll }) {
    const { block, street } = CITY;
    const mid = street / 2; // the centre line is 2 px wide: mid - 1 and mid
    fillAll((x, y) => {
      const mx = x % block, my = y % block;
      const onX = mx === mid - 1 || mx === mid, onY = my === mid - 1 || my === mid;
      const dash = (onX && y % 12 < 6) || (onY && x % 12 < 6);
      return dash ? 'streetDash' : 'street';
    });
  },
};
