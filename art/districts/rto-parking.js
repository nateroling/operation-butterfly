// District: return-to-office parking, a lot 3 blocks wide and 1 tall on the
// west side (bx 0–2, by 3), just below the breadlines. Every stall full. A
// queue of cars circles the lane honking, one driver asleep at the wheel,
// one taking the stand-up from the roof of his car. Along the south edge the
// walk-in line waits at a badge gate that answers every badge with a red X.
// Signs: RTO MANDATORY, FREE PIZZA FRI, and one commuter's 2H 15M.
//
//   drawParkingFloor(d) → city-blocks (lot, stalls, gate)
//   drawParkingLife(d)  → city-life   (cars, people, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { person, sign, look, sweat, burst, vein, bubble, robot } from './figures.js';
import { blockFrame, walls, car, CAR_COLORS, say } from './frame.js';

export const PARKING = blockFrame(0, 3, 3, 1);
const { x0: X0, y0: Y0, w: W, h: H } = PARKING; // 14, 266, 238 × 70
export const PARKING_BOX = PARKING.box;

const STALL = { w: 10, x0: 6, n: 21 };
const TOP = 3, BOT = 34; // stall rows, 15 deep
const LANE = 19; // driving lane y 19..33
const WALK = 52; // walk-in strip y 52..66
const GATE = { x: 196 };

export function drawParkingFloor(d) {
  const { P, R, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash(x, y, 2401);
    P(x, y, h < 0.05 ? 'lot3' : h < 0.1 ? 'lot2' : 'lot');
  }
  // Cracks.
  for (let k = 0; k < 6; k++) { let x = Math.floor(hash(k, 1, 2402) * W), y = LANE + 2; for (let t = 0; t < 10; t++) { P(x, y, 'lotCrack'); x += hash(k, t, 2403) < 0.5 ? 1 : 0; y += 1; } }
  // Stall lines.
  for (let i = 0; i <= STALL.n; i++) {
    const x = STALL.x0 + i * STALL.w;
    R(x, TOP, 1, 15, 'laneMark'); R(x, BOT, 1, 15, 'laneMark');
  }
  for (let x = 6; x < W - 6; x += 8) R(x, LANE + 7, 4, 1, 'laneYellow');
  // The walk-in strip: concrete, and the gate.
  R(0, WALK, W, H - WALK, 'concrete'); R(0, WALK, W, 1, 'steelDark');
  for (let x = 0; x < W; x += 6) R(x, WALK + 1, 1, H - WALK - 1, shade(palette.concrete, 0.92));
  R(GATE.x, WALK, 3, H - WALK, 'steelDark'); R(GATE.x + 10, WALK, 3, H - WALK, 'steelDark');
  R(GATE.x + 3, WALK + 6, 7, 2, 'hazard'); // the turnstile arm, down
  R(GATE.x - 4, WALK + 3, 3, 4, 'ink'); P(GATE.x - 3, WALK + 4, 'angry'); // badge reader
  walls(P, W, H, 2, () => 'fence');
  R(0, LANE, 2, 15, 'lot'); // west entrance
}

export function drawParkingLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(24100);

  // Every stall taken.
  for (let i = 0; i < STALL.n; i++) {
    const x = STALL.x0 + i * STALL.w + 1;
    const c1 = pick(CAR_COLORS, hash(i, 1, 2410)), c2 = pick(CAR_COLORS, hash(i, 2, 2410));
    car(P, x, TOP + 1, 'up', c1, shade(palette[c1], 0.85));
    car(P, x, BOT + 1, 'down', c2, shade(palette[c2], 0.85));
  }
  // The queue in the lane, circling, honking.
  for (let k = 0; k < 9; k++) {
    const x = 4 + k * 17, c = pick(CAR_COLORS, hash(k, 3, 2410));
    car(P, x, LANE + 3, 'right', c, shade(palette[c], 0.85));
    if (k % 3 === 1) burst(P, x + 14, LANE + 7, 1, 0, 'noise');
  }
  bubble(P, R, S, 60, LANE - 6, '!!', ['angry', 'angry'], W);
  // One driver gave up and sleeps; one takes the stand-up on his roof.
  say(P, R, S, 30, TOP + 1, 'ZZ', { fg: 'shirtSky', bg: 'paper' });
  person(P, STALL.x0 + 12 * STALL.w + 1, BOT + 3, 'down', look(r), 'laptop');
  say(P, R, S, STALL.x0 + 13 * STALL.w + 2, BOT + 1, 'ON MUTE', { fg: 'ink' });
  // A parking robot writing tickets.
  robot(P, 166, LANE + 3, 'right', ['..pp....']);

  // The walk-in line to the badge gate. Nobody gets through.
  const line = [];
  for (let k = 0; k < 18; k++) line.push([GATE.x - 14 - k * 10, WALK + 4 + (k % 2)]);
  line.forEach(([x, y], k) => {
    const p = look(r);
    person(P, x, y, 'right', p, k % 4 === 0 ? 'coffee' : k % 3 === 0 ? 'laptop' : k % 5 === 0 ? 'phone' : 'type');
    if (p.f === 'angry' && k % 2) vein(S, x + 2, y - 6);
    if (k % 6 === 2) sweat(P, x + 9, y);
  });
  R(GATE.x - 3, WALK - 4, 5, 1, 'angry'); // the red X over the reader
  P(GATE.x - 3, WALK - 5, 'angry'); P(GATE.x + 1, WALK - 5, 'angry'); P(GATE.x - 1, WALK - 4, 'paper');
  say(P, R, S, GATE.x - 34, WALK - 12, 'BADGE ERROR', { fg: 'angry' });
  sign(R, S, GATE.x + 16, WALK + 1, ['RTO', 'ONLY'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  sign(R, S, 150, TOP + 2, ['FREE', 'PIZZA FRI'], { bg: 'casinoGold', fg: 'ink', edge: 'ink' });
  say(P, R, S, 6, WALK - 14, '2H 15M', { fg: 'ink' });
}
