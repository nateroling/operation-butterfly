// Layer 2: city blocks. District floors and roofs, one district module each
// (see art/districts/). Blocks not yet given a district stay bare street.
import { drawOfficeFloor } from '../districts/open-office.js';
import { drawBreadlinesFloor } from '../districts/breadlines.js';
import { drawStageFloor } from '../districts/vibe-stage.js';
import { drawFreelanceFloor } from '../districts/freelance.js';
import { drawGrinderFloor } from '../districts/meat-grinder.js';
import { drawCubesFloor } from '../districts/cubes.js';
import { drawSlotsFloor } from '../districts/slot-machine.js';
import { drawCloudFloor } from '../districts/cloud.js';
import { drawMeetingsFloor } from '../districts/meetings.js';
import { drawShrineFloor } from '../districts/phone-shrine.js';
import { drawParkingFloor } from '../districts/rto-parking.js';
import { drawGigFloor } from '../districts/gig-hub.js';
import { drawCafeFloor } from '../districts/cafe.js';
import { drawPodsFloor } from '../districts/pods.js';
import { drawFactoryFloor } from '../districts/robot-factory.js';
import { drawGraveyardFloor } from '../districts/graveyard.js';
import { drawLandfillFloor } from '../districts/landfill.js';
import { drawJobFairFloor } from '../districts/job-fair.js';
import { drawRooftopFloor } from '../districts/rooftop.js';
import { drawMineFloor } from '../districts/data-mine.js';
import { drawWfhFloor } from '../districts/wfh.js';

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
    drawCloudFloor(d); // north of the farm, 4 × 2: the cloud, on fire
    drawMeetingsFloor(d); // north-east of the farm, 2 × 2: the meeting rooms
    drawShrineFloor(d); // north-west of the farm, 2 × 2: the phone shrine
    drawParkingFloor(d); // west, 3 × 1 under the breadlines: return-to-office parking
    drawGigFloor(d); // east, 3 × 1 under the keynote: the gig hub
    drawCafeFloor(d); // west of the farm, 1 × 3: the café queue
    drawPodsFloor(d); // west edge, 2 × 1: the quiet pods
    drawFactoryFloor(d); // east edge, 1 × 5: the robot factory
    drawGraveyardFloor(d); // south-east of the farm, 2 × 2: the startup graveyard
    drawLandfillFloor(d); // south of the farm, 4 × 1: the inbox landfill
    drawJobFairFloor(d); // west, 3 × 1: the job fair
    drawRooftopFloor(d); // east, 3 × 1: the thought-leadership rooftop
    drawMineFloor(d); // south of the farm, 4 × 2: the data mine
    drawWfhFloor(d); // bottom centre, 4 × 2: work from home
  },
};
