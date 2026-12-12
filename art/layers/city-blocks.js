// Layer 2: city blocks. District floors and roofs, one district module each
// (see art/districts/). Blocks not yet given a district stay bare street.
import { drawOfficeFloor } from '../districts/open-office.js';
import { drawBreadlinesFloor } from '../districts/breadlines.js';
import { drawStageFloor } from '../districts/vibe-stage.js';
import { drawFreelanceFloor } from '../districts/freelance.js';
import { drawGrinderFloor } from '../districts/meat-grinder.js';
import { drawCubesFloor } from '../districts/cubes.js';
import { drawSlotsFloor } from '../districts/slot-machine.js';

export default {
  id: 'city-blocks',
  name: 'City blocks',
  draw(d) {
    drawOfficeFloor(d); // bottom-right 3 × 3: crowded open-plan office
    drawBreadlinesFloor(d); // top-left 3 × 3: the breadlines
    drawStageFloor(d); // top-right 3 × 3: the vibe coding keynote
    drawFreelanceFloor(d); // west edge 2 × 2: the freelance grind
    drawGrinderFloor(d); // bx 0–2, by 7–8: the burnout meat grinder
    drawCubesFloor(d); // bottom-left 3 × 3: the corporate cube farm
    drawSlotsFloor(d); // east of the farm, 2 × 3: the startup slot machine
  },
};
