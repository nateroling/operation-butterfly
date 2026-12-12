// District: the job fair, a hall 3 blocks wide and 1 tall on the west side
// (bx 0–2, by 9), between the grinder and the cube farm. Five booths along
// the north wall, four of them staffed by robots: ROCKSTAR, NINJA, FAMILY,
// UNPAID, and AI CORP, which is mobbed. A long line of applicants holding
// resumes runs the length of the hall into the ATS at the east end, a
// shredder that turns every resume into confetti. ENTRY LEVEL: 10 YRS EXP.
//
//   drawJobFairFloor(d) → city-blocks (carpet, booths, shredder)
//   drawJobFairLife(d)  → city-life   (recruiters, applicants, confetti)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, robot, text, vein } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const JOBFAIR = blockFrame(0, 9, 3, 1);
const { x0: X0, y0: Y0, w: W, h: H } = JOBFAIR; // 14, 770, 238 × 70
export const JOBFAIR_BOX = JOBFAIR.box;

const BOOTHS = [['ROCKSTAR', 'neonPink'], ['NINJA', 'ink'], ['FAMILY', 'shirtGreen'], ['UNPAID', 'casinoGold'], ['AI CORP', 'neonCyan']];
const BW = 38, BX = (k) => 4 + k * 40;
const ATS = { x: 206, y: 28 };

export function drawJobFairFloor(d) {
  const { P, R, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, (x * 3 + y) % 9 ? 'carpetHype' : 'carpetHype2');
  walls(P, W, H, 2, () => 'hallWall');
  R(0, 40, 2, 20, 'carpetHype'); // west door
  BOOTHS.forEach(([name, c], k) => {
    const x = BX(k);
    R(x, 3, BW, 9, c); R(x, 11, BW, 1, shade(palette[c], 0.7)); // banner
    text(S, x + Math.floor((BW - (name.length * 4 - 1)) / 2), 5, name, c === 'casinoGold' || c === 'neonCyan' ? 'ink' : 'paper');
    R(x, 12, 1, 14, 'steelDark'); R(x + BW - 1, 12, 1, 14, 'steelDark');
    R(x + 3, 19, BW - 6, 6, 'paper'); R(x + 3, 24, BW - 6, 1, 'deskEdge'); // table
    for (let t = 0; t < 5; t++) R(x + 6 + t * 5, 20, 3, 3, hash(k, t, 3101) < 0.5 ? c : 'casinoGold'); // swag
  });
  // The ATS: a shredder with a slot.
  R(ATS.x, ATS.y, 28, 26, 'steelDark'); R(ATS.x + 1, ATS.y + 1, 26, 24, 'chromeDark');
  R(ATS.x - 1, ATS.y + 10, 3, 8, 'ink'); // the slot, facing the line
  text(S, ATS.x + 8, ATS.y + 4, 'ATS', 'angry');
  R(ATS.x + 6, ATS.y + 12, 16, 8, 'ledBlack'); text(S, ATS.x + 7, ATS.y + 14, 'NO', 'angry');
}

export function drawJobFairLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(31100);

  // Recruiters: robots, except FAMILY, where it is the fleece-vest guy.
  BOOTHS.forEach(([name], k) => {
    const x = BX(k) + 15;
    if (name === 'FAMILY') {
      person(P, x, 9, 'down', look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' }), 'stand');
    } else robot(P, x, 13, 'down');
  });
  // A few at the other booths: one taking all the swag, one crying at UNPAID.
  person(P, BX(0) + 8, 27, 'up', look(r), 'stand'); person(P, BX(0) + 22, 28, 'up', look(r), 'ticket');
  person(P, BX(3) + 14, 28, 'up', look(r, { f: 'angry' }), 'clutch');
  P(BX(3) + 14, 34, 'sweat'); P(BX(3) + 21, 34, 'sweat');
  person(P, BX(2) + 14, 28, 'up', look(r), 'box');
  // The AI CORP booth is mobbed.
  for (let k = 0; k < 6; k++) person(P, BX(4) + 2 + (k % 3) * 11, 27 + Math.floor(k / 3) * 7, 'up', look(r), 'ticket');
  // The line, west to east, into the shredder.
  for (let k = 0; k < 21; k++) {
    const x = 6 + k * 9, y = 50 + (k % 2);
    if (x > ATS.x - 12) break;
    const p = look(r);
    person(P, x, y, 'right', p, 'ticket');
    if (p.f === 'angry' && k % 2) vein(S, x + 2, y - 6);
    if (k % 5 === 3) sweat(P, x + 9, y);
  }
  // A resume going in, confetti coming out.
  R(ATS.x - 5, ATS.y + 12, 5, 4, 'paper');
  for (let n = 0; n < 40; n++) {
    const x = ATS.x + 4 + Math.floor(hash(n, 1, 3110) * 28), y = ATS.y - 24 + Math.floor(hash(n, 2, 3110) * 22);
    P(x, y, ['paper', 'paper', 'neonPink', 'neonCyan', 'casinoGold'][n % 5]);
  }
  sign(R, S, 92, 33, ['ENTRY LEVEL', '10 YRS EXP'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  say(P, R, S, 40, 38, 'PICK ME', { fg: 'ink' });
}
