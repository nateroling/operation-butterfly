// District: the data mine, an open pit 4 blocks wide and 2 tall south of the
// farm (bx 3–6, by 9–10). Terraces step down to a dark pit, every wall veined
// with glowing data. Miners hack it out with pickaxes; a robot foreman
// counts. Carts loaded with ART, CODE, BOOKS and POEMS run up the rail to the
// east, into the open mouth of MODEL 9, a robot head the size of a building,
// its visor lit, under a banner: TRAINING DATA. At the rim an artist holds up
// THATS MINE, and a sign at the gate says YOUR WORK, OUR MODEL.
//
//   drawMineFloor(d) → city-blocks (terraces, seams, rail, the head)
//   drawMineLife(d)  → city-life   (miners, carts, protest, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, robot, text, FONT } from './figures.js';
import { blockFrame, walls, bigText, say } from './frame.js';

export const MINE = blockFrame(3, 9, 4, 2);
const { x0: X0, y0: Y0, w: W, h: H } = MINE; // 266, 770, 322 × 154
export const MINE_BOX = MINE.box;

const PIT = { x: 112, y: 80, ax: 104, ay: 68 };
const LEVELS = ['terrace1', 'terrace2', 'terrace3', 'terrace4', 'pit'];
const HEAD = { x0: 240, y0: 26, x1: 314, y1: 140 };
const MOUTH = { x0: HEAD.x0, y0: 92, x1: HEAD.x0 + 14, y1: 116 };
const RAIL_Y = 104;

/** Which terrace a point is on: 0 at the rim, 4 in the pit, -1 outside. */
function level(x, y) {
  const u = Math.abs(x - PIT.x) / PIT.ax, v = Math.abs(y - PIT.y) / PIT.ay;
  const q = Math.pow(Math.pow(u, 4) + Math.pow(v, 4), 0.25);
  if (q > 1) return -1;
  return Math.min(4, Math.floor((1 - q) * 9));
}

export function drawMineFloor(d) {
  const { P, R, S, SS } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const L = level(x, y);
    if (L < 0) { P(x, y, hash(x, y, 3301) < 0.2 ? 'dirt2' : 'dirt3'); continue; }
    const base = palette[LEVELS[L]];
    let c = LEVELS[L];
    if (level(x, y - 1) < L || level(x - 1, y) < L) c = shade(base, 0.7); // the step's shadow
    else if (level(x, y + 1) > L || level(x + 1, y) > L) c = shade(base, 1.15);
    else if (L < 4 && hash(x, y, 3302) < 0.06) c = shade(base, 0.9);
    P(x, y, c);
  }
  // Seams of data in the walls: glowing glyphs.
  const GL = '01AZ<>/+:Q';
  for (let n = 0; n < 70; n++) {
    const x = 8 + Math.floor(hash(n, 1, 3303) * 210), y = 8 + Math.floor(hash(n, 2, 3303) * 140);
    if (level(x, y) < 0) continue;
    S(x, y, FONT[GL[n % GL.length]], { r: n % 3 ? 'dataGlow' : 'dataGlow2' });
  }
  // The rail, from the pit east into the mouth.
  for (let x = PIT.x; x <= MOUTH.x1; x++) {
    if (x % 4 === 0) R(x, RAIL_Y - 1, 1, 7, 'woodFloor');
    P(x, RAIL_Y, 'rail'); P(x, RAIL_Y + 4, 'rail');
  }
  walls(P, W, H, 2, (ring, x, y) => ((x + y) % 4 === 0 ? 'fencePost' : 'fence'));

  // MODEL 9: a robot head, seen from above, facing west, mouth open.
  const Hd = HEAD;
  R(Hd.x0, Hd.y0, Hd.x1 - Hd.x0 + 1, Hd.y1 - Hd.y0 + 1, 'robotDark');
  R(Hd.x0 + 2, Hd.y0 + 2, Hd.x1 - Hd.x0 - 3, Hd.y1 - Hd.y0 - 3, 'robot');
  for (let y = Hd.y0 + 6; y < Hd.y1 - 4; y += 10) R(Hd.x0 + 22, y, Hd.x1 - Hd.x0 - 26, 1, 'robotLight'); // panel seams
  // The visor, along the west face: two eyes.
  R(Hd.x0, 40, 8, 40, 'robotDark'); R(Hd.x0 + 1, 42, 6, 36, 'visor');
  R(Hd.x0 + 2, 46, 3, 8, 'paper'); R(Hd.x0 + 2, 66, 3, 8, 'paper');
  // The mouth.
  R(MOUTH.x0, MOUTH.y0, MOUTH.x1 - MOUTH.x0 + 1, MOUTH.y1 - MOUTH.y0 + 1, 'ink');
  for (let y = MOUTH.y0; y <= MOUTH.y1; y += 4) { R(MOUTH.x0, y, 3, 2, 'chrome'); R(MOUTH.x1 - 2, y + 2, 3, 2, 'chrome'); }
  // Antenna and its light; the name on the crown.
  R(Hd.x1 - 12, Hd.y0 - 8, 2, 8, 'robotDark'); R(Hd.x1 - 13, Hd.y0 - 10, 4, 3, 'angry');
  bigText(SS, Hd.x0 + 20, Hd.y0 + 10, 'MODEL', 'robotDark', 2);
  bigText(SS, Hd.x0 + 38, Hd.y0 + 24, '9', 'angry', 3);
  // Cables off the back of the head to the east wall.
  for (let k = 0; k < 4; k++) R(Hd.x1, Hd.y0 + 20 + k * 18, W - Hd.x1, 2, k % 2 ? 'ink' : 'belt');
}

export function drawMineLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(33100);
  const miner = () => look(r, { S: pick2(r), s: shade(palette[pick2(r)], 0.78) });
  function pick2(rr) { return ['shirtGrey', 'shirtNavy', 'shirtMustard', 'hoodie'][Math.floor(rr() * 4)]; }

  // Miners on the terraces, pickaxes up.
  const SPOTS = [[30, 30], [70, 18], [120, 16], [170, 26], [196, 60], [190, 108], [150, 134], [96, 140], [44, 128], [18, 80], [60, 60], [150, 58], [86, 104], [134, 96], [100, 74]];
  SPOTS.forEach(([x, y], k) => {
    const dir = x < PIT.x ? 'left' : 'right';
    person(P, x, y, y < PIT.y ? 'up' : 'down', miner(), k % 4 === 0 ? 'clutch' : 'type');
    const px = x + (dir === 'left' ? -2 : 9);
    for (let t = 0; t < 5; t++) P(px, y - 1 + t, 'woodFloor');
    R(px - 1, y - 2, 3, 1, 'steel');
    for (let t = 0; t < 3; t++) P(px + (dir === 'left' ? -1 - t : 1 + t), y + t, 'dataGlow');
    if (k % 3 === 1) sweat(P, x + 9, y - 1);
  });
  // The robot foreman with a clipboard.
  robot(P, 100, 50, 'down', ['..pp....', '..pp....']);
  say(P, R, S, 86, 36, 'FASTER', { fg: 'angry' });

  // Carts up the rail, each with its load.
  const LOADS = [['ART', 'neonPink'], ['CODE', 'neonLime'], ['BOOKS', 'casinoGold'], ['POEMS', 'neonCyan']];
  LOADS.forEach(([label, c], k) => {
    const x = 120 + k * 28;
    R(x, RAIL_Y - 2, 24, 9, 'steelDark'); R(x + 1, RAIL_Y - 1, 22, 7, 'rail');
    R(x + 2, RAIL_Y - 6, 20, 7, c); text(S, x + 12 - Math.floor((label.length * 4 - 1) / 2), RAIL_Y - 5, label, 'ink');
    P(x + 2, RAIL_Y + 7, 'ink'); P(x + 21, RAIL_Y + 7, 'ink');
  });
  // Data spilling into the mouth.
  for (let n = 0; n < 20; n++) P(MOUTH.x0 + 3 + Math.floor(hash(n, 1, 3310) * 9), MOUTH.y0 + 3 + Math.floor(hash(n, 2, 3310) * 18), n % 2 ? 'dataGlow' : 'neonPink');
  sign(R, S, 248, 4, ['TRAINING DATA'], { bg: 'ledBlack', fg: 'dataGlow', edge: 'robotDark' });

  // At the rim: the protest, ignored.
  person(P, 214, 8, 'down', look(r, { S: 'shirtPink', s: shade(palette.shirtPink, 0.78) }), 'stand');
  sign(R, S, 196, 16, ['THATS', 'MINE'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  person(P, 222, 140, 'up', look(r), 'stand');
  sign(R, S, 206, 128, ['CREDIT?'], { bg: 'paper', fg: 'ink', edge: 'ink' });
  sign(R, S, 4, 4, ['YOUR WORK', 'OUR MODEL'], { bg: 'paper', fg: 'ink', edge: 'ink' });
}
