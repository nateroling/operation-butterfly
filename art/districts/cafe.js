// District: the café, a tall narrow shop 1 block wide and 3 tall west of the
// farm (bx 2, by 4–6), between the freelance grind and the moat. Roof off. At
// the north end the giant coffee cup, as big as the shop, with a latte heart
// and someone floating face down in it (BOTTOMLESS). Below it a robot barista
// behind the counter, a menu board (LATTE 14, OAT +3) and a tip screen that
// starts at 30. The rest of the shop is the queue, snaking back and forth
// between belt posts all the way to the south door, everyone on their phone.
//
//   drawCafeFloor(d) → city-blocks (tile floor, cup, counter, belts)
//   drawCafeLife(d)  → city-life   (barista, queue, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, robot, text, vein } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const CAFE = blockFrame(2, 4, 1, 3);
const { x0: X0, y0: Y0, w: W, h: H } = CAFE; // 182, 350, 70 × 238
export const CAFE_BOX = CAFE.box;

const CUP = { x: 31, y: 36, r: 25 };
const COUNTER = { y: 76, h: 8 };
const LANES = [100, 122, 144, 166, 188, 210]; // queue lanes, alternating direction
const DOOR = { x0: 24, x1: 45 };

export function drawCafeFloor(d) {
  const { P, R, Ci, S, El } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, ((x >> 2) + (y >> 2)) % 2 ? 'cafeTile' : 'cafeTile2');
  walls(P, W, H, 3, (ring, x, y) => ((x + (y >> 1)) % 4 === 0 ? 'brickMortar' : ring === 1 ? 'brick' : 'brick2'));
  R(DOOR.x0, H - 3, DOOR.x1 - DOOR.x0 + 1, 3, 'cafeTile');

  // The giant cup and saucer.
  Ci(CUP.x, CUP.y, CUP.r + 6, 'chrome'); Ci(CUP.x, CUP.y, CUP.r + 4, 'cupWhite');
  R(CUP.x + CUP.r - 2, CUP.y - 5, 12, 10, 'cupWhite'); R(CUP.x + CUP.r + 2, CUP.y - 2, 5, 4, 'chrome'); // handle
  Ci(CUP.x, CUP.y, CUP.r, 'cupWhite'); Ci(CUP.x, CUP.y, CUP.r - 3, 'coffee2'); Ci(CUP.x, CUP.y, CUP.r - 5, 'coffee');
  // Latte art: a heart.
  for (let y = -12; y <= 12; y++) for (let x = -14; x <= 14; x++) {
    const X = x / 12, Y = -y / 12 + 0.25;
    if ((X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y < 0) P(CUP.x + x, CUP.y + y, Math.abs(x) + Math.abs(y) > 14 ? 'coffee2' : 'latte');
  }
  // The counter, espresso machine, tip screen.
  R(3, COUNTER.y, W - 6, COUNTER.h, 'counter'); R(3, COUNTER.y + COUNTER.h - 1, W - 6, 1, 'deskEdge');
  R(8, COUNTER.y + 1, 14, 5, 'chrome'); R(9, COUNTER.y + 2, 12, 3, 'chromeDark'); P(11, COUNTER.y + 5, 'coffee'); P(17, COUNTER.y + 5, 'coffee');
  R(44, COUNTER.y + 1, 8, 6, 'ink'); R(45, COUNTER.y + 2, 6, 4, 'monitorGlow');
  // Queue belts between the lanes, with a gap at alternating ends.
  LANES.forEach((y, k) => {
    if (k === LANES.length - 1) return;
    const by = y + 14, gapLeft = k % 2 === 1;
    for (let x = 4; x < W - 4; x++) {
      if (gapLeft ? x < 14 : x > W - 15) continue;
      P(x, by, 'belt');
    }
    for (let x = gapLeft ? 14 : 4; x <= (gapLeft ? W - 5 : W - 15); x += 10) { P(x, by - 1, 'beltPost'); P(x, by, 'beltPost'); P(x, by + 1, 'beltPost'); }
  });
}

export function drawCafeLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(26100);

  // Someone floating face down in the cup.
  person(P, CUP.x - 8, CUP.y + 2, 'right', look(r, { S: 'shirtWhite', s: shade(palette.shirtWhite, 0.78) }), 'slump');
  for (const [dx, dy] of [[-12, -2], [8, 6], [-2, 12]]) { P(CUP.x + dx, CUP.y + dy, 'latte'); P(CUP.x + dx + 1, CUP.y + dy, 'latte'); }
  sign(R, S, 6, 4, ['BOTTOMLESS'], { bg: 'paper', fg: 'coffee', edge: 'coffee' });

  // The robot barista, behind the counter.
  robot(P, 26, COUNTER.y - 7, 'down');
  sign(R, S, 4, 62, ['LATTE 14', 'OAT +3'], { bg: 'chalkboard', fg: 'paper', edge: 'woodFloor' });
  sign(R, S, 40, 64, ['TIP', '30 50'], { bg: 'ink', fg: 'monitorGlow', edge: 'chromeDark' });

  // The queue: back and forth, all the way to the door.
  let n = 0;
  LANES.forEach((y, k) => {
    const dir = k % 2 ? 'right' : 'left';
    for (let x = 6; x <= W - 14; x += 9) {
      const p = look(r);
      person(P, x, y + 2, dir, p, n % 5 === 0 ? 'coffee' : n % 4 === 1 ? 'laptop' : 'phone');
      if (p.f === 'angry' && n % 3 === 0) vein(S, x + 3, y - 4);
      if (n % 7 === 3) sweat(P, x + 8, y + 1);
      n++;
    }
  });
  // First in line, at the counter, still deciding.
  person(P, 40, COUNTER.y + 11, 'up', look(r), 'phone');
  say(P, R, S, 4, COUNTER.y + 12, 'UM', { fg: 'ink' });
  // The tail, coming in the door.
  person(P, DOOR.x0 + 7, H - 12, 'up', look(r), 'phone');
  person(P, DOOR.x0 + 8, H - 4, 'up', look(r), 'coffee');
  text(S, 4, H - 10, '45M', 'neonYellow');
}
