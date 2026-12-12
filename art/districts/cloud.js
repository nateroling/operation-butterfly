// District: THE CLOUD, a data center 4 blocks wide and 2 tall across the top
// of the map, north of the farm (bx 3–6, by 0–1). Roof off: raised-floor
// tiles, five long rows of server racks blinking green and amber, the GPU
// racks glowing, and several of them on fire.
//
// Status boards along the north wall insist SLA 99.999 and TRAINING RUN 97,
// next to DAYS SINCE OUTAGE: 0. Engineers spray extinguishers at the burning
// racks, a bucket brigade runs from the (empty) cooling tank, the on-call
// engineer is asleep on the floor, a robot wheels in more GPUs, someone kneels
// to pray at a rack, and the fleece-vest guy stands by the door shouting
// MORE GPUS. Two giant cooling fans turn on the east side.
//
//   drawCloudFloor(d) → city-blocks (floor, walls, racks, fans, tank, boards)
//   drawCloudLife(d)  → city-life   (fires, smoke, people, robots, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, robot, bubble, burst, sweat, vein, sign, text, look } from './figures.js';
import { blockFrame, walls, bigText, fire, smoke, say } from './frame.js';

export const CLOUD = blockFrame(3, 0, 4, 2);
const { x0: X0, y0: Y0, w: W, h: H } = CLOUD; // 266, 14, 322 × 154
export const CLOUD_BOX = CLOUD.box;

const ROWS = [30, 52, 74, 96, 118]; // rack rows, 9 tall
const RACK = { x0: 8, w: 11, pitch: 12, n: 19, h: 9 };
const rackX = (i) => RACK.x0 + i * RACK.pitch;
const GPU = (row, i) => (row + i) % 4 === 0 || (row === 2 && i > 10);
const BURNING = [[0, 16], [1, 4], [1, 5], [2, 12], [3, 7], [3, 8], [4, 15]];
const FANS = [{ x: 282, y: 50, r: 16 }, { x: 282, y: 92, r: 16 }];
const TANK = { x: 282, y: 130, r: 13 };
const DOOR = { x0: 120, x1: 141 };

export function drawCloudFloor(d) {
  const { P, R, Ci, S, SS } = d.at(X0, Y0);
  // Raised-floor tiles, perforated in the cold aisles.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const tx = x >> 3, ty = y >> 3, edge = x % 8 === 0 || y % 8 === 0;
    let c = (tx + ty) % 2 ? 'raisedFloor' : 'raisedFloor2';
    if (edge) c = 'concrete';
    else if (ty % 3 === 1 && x % 2 && y % 2) c = 'chromeDark';
    P(x, y, c);
  }
  walls(P, W, H, 3, (ring) => (ring === 1 ? 'factory3' : 'factory'));
  R(DOOR.x0, H - 3, DOOR.x1 - DOOR.x0 + 1, 3, 'raisedFloor');
  R(DOOR.x0 - 1, H - 3, 1, 3, 'hazard'); R(DOOR.x1 + 1, H - 3, 1, 3, 'hazard');

  // Title and status boards along the north wall.
  R(5, 5, 78, 16, 'ink');
  bigText(SS, 9, 8, 'THE CLOUD', 'chrome', 2, 'rackFace');
  sign(R, S, 88, 5, ['SLA 99.999'], { bg: 'ledBlack', fg: 'ledGreen', edge: 'chromeDark' });
  sign(R, S, 88, 14, ['DAYS SINCE', 'OUTAGE: 0'], { bg: 'ledBlack', fg: 'angry', edge: 'chromeDark' });
  // Training run progress bar, stuck at 97.
  R(140, 5, 96, 17, 'chromeDark'); R(141, 6, 94, 15, 'ledBlack');
  text(S, 143, 8, 'TRAINING RUN 97', 'neonCyan');
  R(143, 15, 90, 4, 'rackFace'); R(143, 15, 87, 4, 'neonLime'); R(230, 15, 3, 4, 'angry');

  // Rack rows.
  ROWS.forEach((ry, row) => {
    for (let i = 0; i < RACK.n; i++) {
      const x = rackX(i);
      R(x, ry, RACK.w, RACK.h, 'rack');
      R(x + 1, ry + 1, RACK.w - 2, RACK.h - 2, 'rackFace');
      R(x, ry + RACK.h - 1, RACK.w, 1, GPU(row, i) ? 'neonLime' : 'steelDark'); // front face to the aisle
      for (let k = 0; k < 6; k++) {
        const h = hash(row * 40 + i, k, 2101);
        if (h < 0.55) P(x + 2 + k, ry + 3 + (k % 2) * 2, h < 0.38 ? 'ledGreen' : h < 0.5 ? 'ledAmber' : 'angry');
      }
      if (GPU(row, i)) { R(x + 2, ry + 2, 7, 1, 'neonLime'); P(x + 5, ry + 6, 'neonLime'); }
    }
    // Cable trays over each row.
    for (let x = rackX(0); x < rackX(RACK.n); x += 2) P(x, ry - 1, x % 6 ? 'hazard' : 'ink');
  });

  // Cooling: two giant fans and the tank, on a steel pad.
  R(254, 28, 60, 122, 'steelDark'); R(255, 29, 58, 120, 'steel');
  for (const F of FANS) {
    Ci(F.x, F.y, F.r + 1, 'fanDark'); Ci(F.x, F.y, F.r, 'rack');
    for (let y = -F.r; y <= F.r; y++) for (let x = -F.r; x <= F.r; x++) {
      const q = x * x + y * y;
      if (q > F.r * F.r || q < 9) continue;
      const a = Math.atan2(y, x) + Math.sqrt(q) * 0.08;
      if (Math.sin(a * 4) > 0.45) P(F.x + x, F.y + y, 'fanBlade');
    }
    Ci(F.x, F.y, 3, 'fanDark'); P(F.x, F.y, 'chrome');
    for (let t = -F.r; t <= F.r; t += 4) { P(F.x + t, F.y - F.r - 1, 'chrome'); P(F.x + t, F.y + F.r + 1, 'chrome'); }
  }
  // The tank: empty, with a puddle at the bottom.
  Ci(TANK.x, TANK.y, TANK.r + 1, 'chromeDark'); Ci(TANK.x, TANK.y, TANK.r, 'steel'); Ci(TANK.x, TANK.y, TANK.r - 2, 'brick2');
  Ci(TANK.x + 3, TANK.y + 4, 3, 'puddle');
  text(S, TANK.x - 9, TANK.y - 9, 'H2O 0', 'angry');
}

export function drawCloudLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(21100);
  const eng = (over = {}) => look(r, { S: 'shirtNavy', s: shade(palette.shirtNavy, 0.78), ...over });

  // Fires on the burning racks, smoke drifting off them.
  BURNING.forEach(([row, i], k) => {
    const cx = rackX(i) + 5, cy = ROWS[row] + 4;
    fire(P, cx, cy, 6, 2110 + k);
    smoke(P, cx + 2, cy - 8, 6, 2120 + k, 'cloud');
  });

  // Aisle 1: two engineers spraying the row-1 fire.
  const foam = (x, y, dx, dy, n) => { for (let t = 0; t < n; t++) { P(x + dx * t + (t % 2), y + dy * t, 'foam'); if (t > 3) P(x + dx * t, y + dy * t + 1, 'foam'); } };
  person(P, rackX(3) - 2, 42, 'up', eng(), 'type'); R(rackX(3) + 2, 40, 2, 3, 'angry');
  foam(rackX(3) + 3, 40, 1, -1, 4);
  person(P, rackX(6) + 2, 42, 'up', eng({ f: 'angry' }), 'type'); R(rackX(6) + 5, 40, 2, 3, 'angry');
  foam(rackX(6) + 5, 40, -1, -1, 4);
  bubble(P, R, S, rackX(4), 22, '!!', ['angry', 'angry'], W);
  // A robot wheels in more GPUs, unbothered.
  robot(P, rackX(11), 41, 'right', ['.ssssss.']);
  R(rackX(11) + 9, 41, 8, 7, 'boxCardboard'); text(S, rackX(11) + 9, 42, 'GP', 'ink');

  // Aisle 2: someone kneeling to pray at a GPU rack. Another sweating at a laptop.
  person(P, rackX(13) + 2, 64, 'up', look(r), 'clutch');
  person(P, rackX(1) + 2, 63, 'down', eng(), 'laptop'); sweat(P, rackX(1) + 11, 63); vein(S, rackX(1), 57);

  // Aisle 3: the on-call engineer, asleep on the floor, pager going off.
  person(P, rackX(16), 85, 'right', eng({ h: 'hairGrey' }), 'slump');
  R(rackX(16) - 4, 88, 3, 2, 'ink'); P(rackX(16) - 3, 88, 'angry');
  burst(P, rackX(16) - 3, 88, -1, 0, 'angry');
  person(P, rackX(8) + 2, 83, 'up', eng(), 'type'); R(rackX(8) + 5, 82, 2, 2, 'angry'); foam(rackX(8) + 6, 81, 0, -1, 3);

  // Aisle 4: two more racks burning; a person runs with a fire blanket.
  person(P, rackX(5), 107, 'right', eng({ f: 'angry' }), 'type'); R(rackX(5) + 9, 106, 4, 5, 'foam');
  robot(P, rackX(12), 106, 'down');
  say(P, R, S, rackX(12) + 8, 96, 'THIS IS FINE', { fg: 'ink' });

  // The bucket brigade, from the empty tank west to the row-4 fire.
  for (let k = 0; k < 7; k++) {
    const x = 246 - k * 9;
    person(P, x, 133, 'left', look(r, { S: k % 2 ? 'shirtNavy' : 'shirtGrey', s: shade(palette[k % 2 ? 'shirtNavy' : 'shirtGrey'], 0.78) }), 'type');
    P(x + 2, 140, 'puddle'); P(x + 3, 140, 'puddle'); P(x + 2, 139, 'steelDark');
    if (k % 3 === 1) sweat(P, x + 8, 132);
  }
  P(196, 128, 'puddleGlint'); P(193, 129, 'puddle');

  // By the door: the fleece-vest guy wants more.
  const vc = look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' });
  person(P, DOOR.x0 - 20, 136, 'down', vc, 'shout');
  burst(P, DOOR.x0 - 16, 144, 0, 1, 'noise');
  sign(R, S, 8, 131, ['MORE GPUS'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  sign(R, S, 50, 131, ['SCALE IS ALL', 'YOU NEED'], { bg: 'fleeceVest', fg: 'paper', edge: 'ink' });
  // A power meter by the fans, pinned.
  sign(R, S, 256, 64, ['KWH'], { bg: 'ledBlack', fg: 'ledAmber', edge: 'chromeDark' });
  text(S, 258, 108, 'COOL', 'ink');
}
