// District: the robot factory, a tall shed 1 block wide and 5 tall down the
// east edge (bx 9, by 4–8). The NEW HIRES are made here. Parts bins at the
// north end feed one conveyor that runs the whole length of the shed; along
// it, yellow arms weld sparks into a robot a little more finished at every
// station: a body, then a head, then the visor lights, then a tie. People sit
// at desks beside the belt teaching the robots their jobs (TRAIN YOUR
// REPLACEMENT); further down, the trained people leave carrying boxes. At
// the south end an HR robot hands out lanyards and the finished hires walk
// out in a line. The sign over the door says WE'RE HIRING, and under it, NOT
// YOU.
//
//   drawFactoryFloor(d) → city-blocks (floor, belt, arms, bins, desks)
//   drawFactoryLife(d)  → city-life   (robots, people, sparks, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, robot, sprite, text } from './figures.js';
import { blockFrame, walls } from './frame.js';

export const FACTORY = blockFrame(9, 4, 1, 5);
const { x0: X0, y0: Y0, w: W, h: H } = FACTORY; // 770, 350, 70 × 406
export const FACTORY_BOX = FACTORY.box;

const BELT = { x0: 29, x1: 41, y0: 40, y1: 350 };
const STATIONS = Array.from({ length: 14 }, (_, k) => 50 + k * 22); // robot positions on the belt
const DOOR = { x0: 24, x1: 45 };

export function drawFactoryFloor(d) {
  const { P, R, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash(x, y, 2801);
    P(x, y, x % 16 === 0 || y % 16 === 0 ? 'factory3' : h < 0.06 ? 'factory2' : 'factory');
  }
  walls(P, W, H, 3, (ring) => (ring === 1 ? 'factory3' : 'grinderDark'));
  R(DOOR.x0, H - 3, DOOR.x1 - DOOR.x0 + 1, 3, 'factory');
  for (let x = DOOR.x0; x <= DOOR.x1; x++) P(x, H - 4, (x >> 1) % 2 ? 'hazard' : 'ink');

  // Parts bins at the north end: heads, arms, visors.
  const BINS = [['HEAD', 'robot'], ['ARMS', 'robotLight'], ['EYES', 'visor']];
  BINS.forEach(([label, c], k) => {
    const x = 5 + k * 21, y = 6;
    R(x, y, 18, 16, 'crateDark'); R(x + 1, y + 1, 16, 14, 'crate');
    for (let t = 0; t < 10; t++) R(x + 2 + Math.floor(hash(k, t, 2802) * 12), y + 2 + Math.floor(hash(k, t, 2803) * 8), 3, 3, c);
    text(S, x + 1, y + 17, label, 'hazard');
  });
  // The belt.
  R(BELT.x0 - 1, BELT.y0, BELT.x1 - BELT.x0 + 3, BELT.y1 - BELT.y0, 'beltPost');
  for (let y = BELT.y0; y < BELT.y1; y++) for (let x = BELT.x0; x <= BELT.x1; x++) P(x, y, y % 4 === 0 ? 'ink' : 'belt');
  // Hazard lines along the belt.
  for (let y = BELT.y0; y < BELT.y1; y++) if ((y >> 2) % 2) { P(BELT.x0 - 3, y, 'hazard'); P(BELT.x1 + 3, y, 'hazard'); }
  // Welding arms at alternate stations.
  STATIONS.slice(0, 9).forEach((y, k) => {
    const left = k % 2 === 0, bx = left ? BELT.x0 - 10 : BELT.x1 + 4;
    R(bx, y - 2, 7, 7, 'hazard'); R(bx + 2, y, 3, 3, 'ink');
    const ex = left ? BELT.x0 + 1 : BELT.x1 - 1;
    for (let x = Math.min(bx + 3, ex); x <= Math.max(bx + 3, ex); x++) { P(x, y + 1, 'hazard'); P(x, y + 2, shade(palette.hazard, 0.7)); }
  });
  // Training desks along the west wall; the people who have been through them, east.
  for (const y of [150, 190, 230, 270]) { R(5, y, 14, 7, 'desk'); R(5, y + 6, 14, 1, 'deskEdge'); R(8, y + 1, 6, 4, 'monitor'); R(9, y + 2, 4, 2, 'monitorGlow'); }
}

export function drawFactoryLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(28100);

  // The robots on the belt, more finished at every station.
  const BODY = ['.aaaaaa.', 'aAAAAAAa', 'aAAAAAAa', 'aAAAAAAa', '.aaaaaa.'];
  STATIONS.forEach((y, k) => {
    const x = BELT.x0 + 2;
    if (k < 2) { sprite(P, x, y, 'down', BODY, { a: 'robotDark', A: 'steel' }); return; }
    if (k < 4) { sprite(P, x, y, 'down', BODY, { a: 'robotDark', A: 'robot' }); return; }
    robot(P, x, y, 'down', k >= 10 ? ['...tt...', '...tt...'] : []);
    if (k < 7) { R(x + 2, y + 2, 4, 1, 'robotDark'); } // visor not lit yet
    if (k >= 10) { P(x + 3, y + 5, 'tie'); P(x + 4, y + 5, 'tie'); }
  });
  const TIE = { t: 'tie' };
  void TIE;
  // Sparks at the welding stations.
  STATIONS.slice(0, 9).forEach((y, k) => {
    const sx = k % 2 === 0 ? BELT.x0 + 1 : BELT.x1 - 1;
    for (let t = 0; t < 6; t++) P(sx + Math.round((hash(k, t, 2810) - 0.5) * 8), y + Math.round((hash(k, t, 2811) - 0.5) * 8), t % 2 ? 'neonYellow' : 'paper');
  });

  // TRAIN YOUR REPLACEMENT: each desk has a person, and a robot watching.
  sign(R, S, 4, 112, ['TRAIN', 'YOUR', 'REPLACE', 'MENT'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  [150, 190, 230, 270].forEach((y, k) => {
    person(P, 8, y + 8, 'up', look(r), k === 3 ? 'clutch' : 'type');
    robot(P, 20, y + 1, 'left');
    if (k === 2) sweat(P, 17, y + 8);
  });
  // The trained, leaving with their boxes, east of the belt.
  [170, 210, 250].forEach((y, k) => {
    const p = look(r, { f: k === 1 ? 'angry' : undefined });
    p.B = 'boxCardboard'; p.g = 'monitor'; p.P = 'plantDead'; p.d = 'paper';
    person(P, 52, y, 'down', p, 'box');
  });

  // HR robot at the south end, handing out lanyards. The new hires file out.
  robot(P, 8, 352, 'right', ['..pp....']);
  for (let k = 0; k < 4; k++) robot(P, 52, 330 + k * 12, 'down', ['...tt...']);
  for (let k = 0; k < 2; k++) robot(P, DOOR.x0 + 4 + k * 10, H - 14, 'down', ['...tt...']);
  sign(R, S, 4, 370, ["WERE HIRING", 'NOT YOU'].map((s) => s), { bg: 'paper', fg: 'ink', edge: 'ink' });
  R(6, 377, 42, 1, 'angry');
  // Charging bays along the east wall: the robots already on staff, plugged in.
  for (let k = 0; k < 6; k++) {
    const y = 52 + k * 14;
    R(W - 6, y + 2, 2, 3, 'ink'); P(W - 7, y + 3, 'neonLime');
    robot(P, W - 16, y, 'right');
    if (k % 2) P(W - 9, y - 1, 'neonLime');
  }
  // Formation by the door: the morning's hires, waiting for lanyards.
  for (let k = 0; k < 6; k++) robot(P, 6 + (k % 2) * 10, 300 + Math.floor(k / 2) * 12, 'down', ['...tt...']);
  // Header.
  sign(R, S, 8, 28, ['NEW HIRES'], { bg: 'hazard', fg: 'ink', edge: 'ink' });
}
