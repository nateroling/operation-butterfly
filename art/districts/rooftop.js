// District: the thought-leadership rooftop, 3 blocks wide and 1 tall on the
// east side (bx 7–9, by 9), between the graveyard and the open-plan office.
// Tar and gravel, HVAC boxes, a water tower. Everybody up here is posting:
// THRILLED TO ANNOUNCE, HUMBLED, AGREE?, a ring-lit selfie of someone crying
// (LAID OFF: 5 LESSONS), a CEO doing push-ups for the camera, and the
// fleece-vest guy holding HIRING: AGENTS. The comments float overhead: GREAT
// POST, +1, CONGRATS.
//
//   drawRooftopFloor(d) → city-blocks (roof, HVAC, tower)
//   drawRooftopLife(d)  → city-life   (posters, ring lights, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const ROOFTOP = blockFrame(7, 9, 3, 1);
const { x0: X0, y0: Y0, w: W, h: H } = ROOFTOP; // 602, 770, 238 × 70
export const ROOFTOP_BOX = ROOFTOP.box;

const TOWER = { x: 214, y: 22, r: 13 };

/** A ring light: a circle of white, open in the middle. */
function ringLight(P, Ci, x, y) { Ci(x, y, 4, 'paper'); Ci(x, y, 2, 'roofTar'); P(x, y + 5, 'ink'); P(x, y + 6, 'ink'); }

export function drawRooftopFloor(d) {
  const { P, R, Ci } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash(x, y, 3201);
    P(x, y, h < 0.15 ? 'gravel2' : h < 0.25 ? 'roofTar2' : 'roofTar');
  }
  walls(P, W, H, 3, (ring) => (ring === 1 ? 'concrete' : 'steelDark'));
  // HVAC boxes with fans.
  for (const [x, y] of [[8, 46], [32, 46], [150, 6]]) {
    R(x, y, 18, 16, 'steelDark'); R(x + 1, y + 1, 16, 14, 'steel');
    Ci(x + 9, y + 8, 5, 'fanDark'); for (let t = -4; t <= 4; t++) P(x + 9 + t, y + 8, 'fanBlade');
  }
  // Water tower on legs.
  Ci(TOWER.x, TOWER.y, TOWER.r + 1, 'woodFloor'); Ci(TOWER.x, TOWER.y, TOWER.r, 'floorWood3');
  for (let t = -TOWER.r; t <= TOWER.r; t += 3) R(TOWER.x + t, TOWER.y - TOWER.r + 2, 1, 2 * TOWER.r - 4, 'floorWood');
  Ci(TOWER.x, TOWER.y, 3, 'woodFloor');
  // Roof hatch.
  R(120, 50, 12, 12, 'ink'); R(121, 51, 10, 10, 'steelDark');
}

export function drawRooftopLife(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  const r = rng(32100);
  const poser = (over) => look(r, { f: undefined, ...over });

  // THRILLED TO ANNOUNCE, with a ring light.
  ringLight(P, Ci, 16, 14); person(P, 12, 24, 'up', poser({ S: 'shirtWhite', s: shade(palette.shirtWhite, 0.78) }), 'phone');
  sign(R, S, 24, 6, ['THRILLED TO', 'ANNOUNCE'], { bg: 'paper', fg: 'chipBlue', edge: 'chipBlue' });
  // HUMBLED.
  person(P, 84, 32, 'down', poser({}), 'phone');
  sign(R, S, 74, 21, ['HUMBLED'], { bg: 'paper', fg: 'chipBlue', edge: 'chipBlue' });
  // AGREE? on a selfie stick.
  person(P, 100, 40, 'down', poser({ S: 'shirtNavy', s: shade(palette.shirtNavy, 0.78) }), 'stand');
  P(107, 39, 'ink'); P(108, 38, 'ink'); P(109, 37, 'ink'); R(109, 35, 3, 2, 'monitor');
  say(P, R, S, 104, 26, 'AGREE?', { fg: 'chipBlue' });
  // Crying, ring-lit: LAID OFF: 5 LESSONS.
  ringLight(P, Ci, 66, 46); person(P, 62, 56, 'up', poser({ f: 'angry' }), 'phone');
  P(62, 63, 'sweat'); P(69, 63, 'sweat');
  sign(R, S, 74, 50, ['LAID OFF:', '5 LESSONS'], { bg: 'paper', fg: 'chipBlue', edge: 'chipBlue' });
  // The CEO doing push-ups for the camera, a phone propped up in front.
  person(P, 140, 40, 'right', poser({ S: 'shirtGrey', s: shade(palette.shirtGrey, 0.78) }), 'slump');
  R(152, 42, 2, 4, 'monitor'); sweat(P, 140, 38);
  say(P, R, S, 136, 52, '5AM CLUB', { fg: 'ink' });
  // The fleece-vest guy: HIRING: AGENTS.
  person(P, 186, 46, 'down', look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' }), 'phone');
  sign(R, S, 174, 56, ['HIRING: AGENTS'].map((s) => s.replace('HIRING: ', 'HIRING ')), { bg: 'paper', fg: 'chipBlue', edge: 'chipBlue' });
  // The comments, floating overhead.
  say(P, R, S, 168, 2, 'GREAT POST', { fg: 'ink' });
  say(P, R, S, 186, 26, '+1', { fg: 'ink' });
  say(P, R, S, 112, 4, 'CONGRATS', { fg: 'ink' });
  // The rest of the roof: everyone else, also posting.
  for (const [x, y, dir] of [[40, 34, 'right'], [52, 28, 'down'], [96, 10, 'down'], [196, 4, 'down'], [232, 44, 'left'], [212, 46, 'up'], [88, 46, 'down'], [48, 4, 'down']]) {
    const p = poser({});
    person(P, x, y, dir, p, hash(x, y, 3210) < 0.7 ? 'phone' : 'stand');
    if (hash(x, y, 3211) < 0.3) sweat(P, x + 9, y);
  }
  // A group selfie: the offsite.
  for (let k = 0; k < 5; k++) person(P, 154 + (k % 3) * 9 + Math.floor(k / 3) * 4, 24 + Math.floor(k / 3) * 8, 'down', poser({}), k === 2 ? 'phone' : 'stand');
  // A lone smoker by the hatch, not posting.
  person(P, 122, 30, 'down', look(r), 'stand');
  for (let t = 0; t < 5; t++) P(131 + (t % 2), 29 - t, 'smoke');
}
