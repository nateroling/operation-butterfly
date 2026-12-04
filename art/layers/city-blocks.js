// Layer 2: city blocks. District floors and roofs, one district module each
// (see art/districts/). Blocks not yet given a district stay bare street.
import { drawOfficeFloor } from '../districts/open-office.js';
import { drawBreadlinesFloor } from '../districts/breadlines.js';

export default {
  id: 'city-blocks',
  name: 'City blocks',
  draw(d) {
    drawOfficeFloor(d); // bottom-right 3 × 3: crowded open-plan office
    drawBreadlinesFloor(d); // top-left 3 × 3: the breadlines
  },
};
