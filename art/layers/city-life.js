// Layer 3: city life. People, noise and small stories, one district module
// each (see art/districts/), drawn over the city-blocks layer.
import { drawOfficeLife } from '../districts/open-office.js';
import { drawBreadlinesLife } from '../districts/breadlines.js';
import { drawStageLife } from '../districts/vibe-stage.js';
import { drawFreelanceLife } from '../districts/freelance.js';
import { drawGrinderLife } from '../districts/meat-grinder.js';
import { drawCubesLife } from '../districts/cubes.js';
import { drawSlotsLife } from '../districts/slot-machine.js';
import { drawCloudLife } from '../districts/cloud.js';
import { drawMeetingsLife } from '../districts/meetings.js';
import { drawShrineLife } from '../districts/phone-shrine.js';
import { drawParkingLife } from '../districts/rto-parking.js';
import { drawGigLife } from '../districts/gig-hub.js';
import { drawCafeLife } from '../districts/cafe.js';
import { drawPodsLife } from '../districts/pods.js';
import { drawFactoryLife } from '../districts/robot-factory.js';
import { drawGraveyardLife } from '../districts/graveyard.js';
import { drawLandfillLife } from '../districts/landfill.js';
import { drawJobFairLife } from '../districts/job-fair.js';
import { drawRooftopLife } from '../districts/rooftop.js';
import { drawArenaLife } from '../districts/arena.js';
import { drawStreetsLife } from '../districts/streets.js';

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
    drawCloudLife(d); // north of the farm, 4 × 2: the cloud, on fire
    drawMeetingsLife(d); // north-east of the farm, 2 × 2: the meeting rooms
    drawShrineLife(d); // north-west of the farm, 2 × 2: the phone shrine
    drawParkingLife(d); // west, 3 × 1 under the breadlines: return-to-office parking
    drawGigLife(d); // east, 3 × 1 under the keynote: the gig hub
    drawCafeLife(d); // west of the farm, 1 × 3: the café queue
    drawPodsLife(d); // west edge, 2 × 1: the quiet pods
    drawFactoryLife(d); // east edge, 1 × 5: the robot factory
    drawGraveyardLife(d); // south-east of the farm, 2 × 2: the startup graveyard
    drawLandfillLife(d); // bottom centre, 4 × 2: the inbox landfill
    drawJobFairLife(d); // west, 3 × 1: the job fair
    drawRooftopLife(d); // east, 3 × 1: the thought-leadership rooftop
    drawArenaLife(d); // below the legend, 4 × 2: the stack rank arena
    drawStreetsLife(d); // traffic and people in the streets between districts
  },
};
