// Layer 3: city life. People, noise and small stories, one district module
// each (see art/districts/), drawn over the city-blocks layer.
import { drawOfficeLife } from '../districts/open-office.js';
import { drawBreadlinesLife } from '../districts/breadlines.js';
import { drawStageLife } from '../districts/vibe-stage.js';
import { drawFreelanceLife } from '../districts/freelance.js';
import { drawGrinderLife } from '../districts/meat-grinder.js';
import { drawCubesLife } from '../districts/cubes.js';
import { drawSlotsLife } from '../districts/slot-machine.js';

export default {
  id: 'city-life',
  name: 'City life',
  draw(d) {
    drawOfficeLife(d); // bottom-right 3 × 3: crowded open-plan office
    drawBreadlinesLife(d); // top-left 3 × 3: the breadlines
    drawStageLife(d); // top-right 3 × 3: the vibe coding keynote
    drawFreelanceLife(d); // west edge 2 × 2: the freelance grind
    drawGrinderLife(d); // bx 0–2, by 7–8: the burnout meat grinder
    drawCubesLife(d); // bottom-left 3 × 3: the corporate cube farm
    drawSlotsLife(d); // east of the farm, 2 × 3: the startup slot machine
  },
};
