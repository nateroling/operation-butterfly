// District: the gig hub, a dispatch yard 3 blocks wide and 1 tall on the east
// side (bx 7–9, by 3), below the vibe coding keynote. Couriers in teal and
// orange backpacks wait packed in a pen, each staring at the same app. A
// robot supervisor holds up RATING 4.9 OR OUT; the board says SURGE 3.5X and
// TIPS 0. A pile of food bags labelled COLD. One courier asleep on his bike,
// one sprinting out the gate. On the east side, delivery drones on their
// pads, one already lifting off with somebody's dinner.
//
//   drawGigFloor(d) → city-blocks (yard, pen rails, pads, board)
//   drawGigLife(d)  → city-life   (couriers, bikes, drones, bags)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, robot, text } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const GIG = blockFrame(7, 3, 3, 1);
const { x0: X0, y0: Y0, w: W, h: H } = GIG; // 602, 266, 238 × 70
export const GIG_BOX = GIG.box;

const PEN = { x0: 46, y0: 8, x1: 150, y1: 62 };
const PADS = [{ x: 176, y: 20 }, { x: 206, y: 20 }, { x: 176, y: 50 }, { x: 206, y: 50 }];

const RIDER = (r, bag) => look(r, { S: bag, s: shade(palette[bag], 0.78) });

/** A bike from above, facing right, front wheel at x + 10. */
function bike(P, x, y) {
  for (let t = 0; t < 11; t++) P(x + t, y, t === 0 || t === 10 ? 'ink' : 'steelDark');
  P(x + 9, y - 1, 'ink'); P(x + 9, y + 1, 'ink'); P(x + 9, y - 2, 'ink'); P(x + 9, y + 2, 'ink');
}
/** A delivery backpack: a square on the rider's back. */
function bag(R, x, y, c) { R(x, y, 6, 6, c); R(x + 1, y + 1, 4, 1, shade(palette[c], 0.7)); }
/** A drone: four rotors on an X. */
function drone(P, Ci, x, y, carrying) {
  for (const [dx, dy] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { Ci(x + dx, y + dy, 2, 'chromeDark'); P(x + dx, y + dy, 'ink'); }
  for (let t = -3; t <= 3; t++) { P(x + t, y + t, 'ink'); P(x + t, y - t, 'ink'); }
  P(x, y, 'angry');
  if (carrying) { const { R } = carrying; R(x - 2, y + 6, 5, 5, 'boxCardboard'); }
}

export function drawGigFloor(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, hash(x, y, 2501) < 0.08 ? 'lot2' : 'concrete');
  walls(P, W, H, 2, () => 'fence');
  R(W - 2, 24, 2, 20, 'concrete'); // east gate
  // The pen rails.
  for (let x = PEN.x0; x <= PEN.x1; x++) { if (x % 2) { P(x, PEN.y0, 'hazard'); P(x, PEN.y1, 'hazard'); } }
  for (let y = PEN.y0; y <= PEN.y1; y++) { if (y % 2) { P(PEN.x0, y, 'hazard'); P(PEN.x1, y, 'hazard'); } }
  // Drone pads.
  for (const p of PADS) {
    Ci(p.x, p.y, 11, 'steelDark'); Ci(p.x, p.y, 10, 'lot');
    for (let t = 0; t < 7; t++) { P(p.x - 3, p.y - 3 + t, 'paper'); P(p.x + 3, p.y - 3 + t, 'paper'); }
    R(p.x - 3, p.y, 7, 1, 'paper');
  }
  // The board.
  R(4, 4, 38, 30, 'ledBlack'); R(4, 4, 38, 1, 'chromeDark');
  text(S, 6, 7, 'SURGE', 'neonYellow'); text(S, 6, 13, '3.5X', 'neonYellow');
  text(S, 6, 20, 'TIPS 0', 'angry'); text(S, 6, 27, 'ETA -4', 'neonCyan');
}

export function drawGigLife(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  const r = rng(25100);
  const BAGS = ['courierTeal', 'courierOrange'];

  // The pen: packed, all on the same app.
  for (let y = PEN.y0 + 3; y < PEN.y1 - 6; y += 9) for (let x = PEN.x0 + 3; x < PEN.x1 - 12; x += 13) {
    if (hash(x, y, 2510) < 0.1) continue;
    const c = BAGS[(x + y) % 2];
    bike(P, x, y + 6);
    bag(R, x, y, c);
    person(P, x + 2, y + 1, 'right', RIDER(r, c), 'phone');
    if (hash(x, y, 2511) < 0.15) sweat(P, x + 10, y);
  }
  // Stars over a few heads: everyone's rating, slipping.
  for (const [x, y, n] of [[70, 2, 4], [110, 2, 3], [130, 2, 5]]) for (let k = 0; k < n; k++) { const sx = x + k * 4; P(sx + 1, y, 'neonYellow'); R(sx, y + 1, 3, 1, 'neonYellow'); P(sx + 1, y + 2, 'neonYellow'); }

  // The supervisor.
  robot(P, 34, 39, 'right');
  sign(R, S, 4, 37, ['4.9', 'OR OUT'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  // The cold bags.
  for (let k = 0; k < 9; k++) R(6 + (k % 3) * 6, 61 - Math.floor(k / 3) * 3, 5, 4, k % 2 ? 'paper' : 'boxCardboard');
  say(P, R, S, 25, 53, 'COLD', { fg: 'shirtSky' });
  // Asleep on his bike, by the pen.
  bike(P, 154, 40); bag(R, 152, 33, 'courierOrange');
  person(P, 154, 34, 'right', RIDER(r, 'courierOrange'), 'slump');

  // Drones.
  drone(P, Ci, PADS[0].x, PADS[0].y);
  drone(P, Ci, PADS[1].x + 3, PADS[1].y - 5, { R });
  drone(P, Ci, PADS[3].x, PADS[3].y);
  // One sprinting out the east gate with a bag.
  bike(P, 222, 34); bag(R, 220, 27, 'courierTeal');
  person(P, 224, 28, 'right', RIDER(r, 'courierTeal'), 'phone');
  sweat(P, 232, 27); for (let t = 0; t < 3; t++) P(214 - t * 3, 30 + t, 'paper');
}
