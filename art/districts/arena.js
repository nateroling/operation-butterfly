// District: the STACK RANK arena, a colosseum 4 blocks wide and 2 tall below
// the legend (bx 3–6, by 9–10). Tiered stone seating packed with employees
// looking in; sand on the floor. Over the north stands a scoreboard shows the
// bell curve and the rule: 10 PCT MUST GO. Down in the sand, colleagues fight
// each other with laptops and staplers, a robot gladiator beats two of them
// at once, and the PIP trapdoor is open with someone going through it. Three
// rating plinths stand in the sand: BELOW (crowded), MEETS (crowded), and
// EXCEEDS (gold, empty). In the imperial box on the south side the
// fleece-vest guy gives the thumbs down, an HR robot beside him taking notes.
// Through the west gate, the next cohort walks in under ANNUAL REVIEW.
//
//   drawArenaFloor(d) → city-blocks (stands, sand, plinths, box, trapdoor)
//   drawArenaLife(d)  → city-life   (crowd, fighters, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, burst, vein, robot, bubble, text } from './figures.js';
import { blockFrame, bigText, say } from './frame.js';

export const ARENA = blockFrame(3, 9, 4, 2);
const { x0: X0, y0: Y0, w: W, h: H } = ARENA; // 266, 770, 322 × 154
export const ARENA_BOX = ARENA.box;

const C = { x: 161, y: 80 };
const OUT = { rx: 158, ry: 74 }, IN = { rx: 106, ry: 42 };
const ell = (x, y, e) => ((x - C.x) / e.rx) ** 2 + ((y - C.y) / e.ry) ** 2;
const PIP = { x: 196, y: 84 };
const BOX = { x0: 134, y0: 128, x1: 188, y1: 146 };
const GATE = { y0: 72, y1: 88 };

export function drawArenaFloor(d) {
  const { P, R, S, SS } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = ell(x, y, OUT), i = ell(x, y, IN);
    if (o > 1) { P(x, y, hash(x, y, 3701) < 0.2 ? 'gravel2' : 'gravel'); continue; }
    if (i <= 1) { P(x, y, hash(x, y, 3702) < 0.25 ? 'sand2' : 'sand'); continue; }
    // Tiers: rings of stone between the two ellipses.
    const t = Math.floor((Math.sqrt(o) - 0.67) / 0.055);
    P(x, y, o > 0.97 ? 'seatStone2' : t % 2 ? 'seatStone' : shade(palette.seatStone, 1.1));
  }
  // The gates, west and east: gaps in the stands.
  R(0, GATE.y0, 58, GATE.y1 - GATE.y0, 'sand2'); R(W - 58, GATE.y0, 58, GATE.y1 - GATE.y0, 'sand2');
  // Rating plinths.
  const plinth = (x, y, c, label) => { R(x, y, 26, 12, shade(palette[c], 0.7)); R(x + 1, y + 1, 24, 10, c); text(S, x + 13 - Math.floor((label.length * 4 - 1) / 2), y + 4, label, 'ink'); };
  plinth(92, 50, 'seatStone', 'BELOW');
  plinth(148, 46, 'chrome', 'MEETS');
  plinth(204, 54, 'casinoGold', 'EXCEEDS'.slice(0, 6));
  // The PIP trapdoor, open.
  R(PIP.x - 1, PIP.y - 1, 18, 14, 'woodFloor'); R(PIP.x + 1, PIP.y + 1, 14, 10, 'ink');
  text(S, PIP.x + 3, PIP.y + 14, 'PIP', 'angry');
  // The imperial box.
  R(BOX.x0, BOX.y0, BOX.x1 - BOX.x0 + 1, BOX.y1 - BOX.y0 + 1, 'mahogany');
  R(BOX.x0 + 2, BOX.y0 + 2, BOX.x1 - BOX.x0 - 3, BOX.y1 - BOX.y0 - 3, 'velvet');
  R(BOX.x0, BOX.y0, BOX.x1 - BOX.x0 + 1, 1, 'casinoGold');
  // Scoreboard over the north stands: the bell curve.
  R(118, 2, 88, 26, 'ledBlack'); R(118, 2, 88, 1, 'chromeDark');
  bigText(SS, 122, 5, 'STACK RANK', 'neonYellow', 1);
  for (let x = 0; x < 50; x++) {
    const h = Math.round(14 * Math.exp(-(((x - 25) / 10) ** 2)));
    R(124 + x, 26 - h, 1, h, x < 5 ? 'angry' : x > 45 ? 'casinoGold' : 'neonCyan');
  }
  text(S, 176, 12, '10 PCT', 'angry'); text(S, 176, 19, 'MUST GO', 'angry');
}

export function drawArenaLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(37100);

  // The crowd, packed on every tier, looking in.
  for (let k = 0; k < 7; k++) {
    const f = 0.7 + k * 0.045;
    const rx = OUT.rx * f, ry = OUT.ry * f;
    const n = Math.floor((2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2)) / 10);
    for (let j = 0; j < n; j++) {
      const a = (j / n) * Math.PI * 2 + k * 0.2;
      const x = Math.round(C.x + Math.cos(a) * rx - 4), y = Math.round(C.y + Math.sin(a) * ry - 3);
      if (y + 3 > GATE.y0 - 2 && y < GATE.y1 + 1 && (x < 60 || x > W - 66)) continue; // gates
      if (x > BOX.x0 - 8 && x < BOX.x1 + 2 && y > BOX.y0 - 6) continue; // imperial box
      if (x > 112 && x < 208 && y < 30) continue; // scoreboard
      const s = Math.sin(a), c = Math.cos(a);
      const dir = Math.abs(s) * 1.6 > Math.abs(c) ? (s < 0 ? 'down' : 'up') : c < 0 ? 'right' : 'left';
      const p = look(r);
      person(P, x, y, dir, p, hash(k, j, 3710) < 0.15 ? 'shout' : hash(k, j, 3711) < 0.2 ? 'phone' : 'stand');
    }
  }
  bubble(P, R, S, 40, 20, '!!', ['angry', 'angry'], W);
  bubble(P, R, S, 260, 118, '$$', ['shirtGreen', 'shirtGreen'], W);

  // Duels in the sand.
  const duel = (x, y, weapon) => {
    person(P, x, y, 'right', look(r, { f: 'angry' }), 'type');
    person(P, x + 14, y, 'left', look(r, { f: 'angry' }), 'type');
    if (weapon === 'laptop') { R(x + 8, y - 1, 3, 7, 'monitor'); P(x + 9, y + 1, 'monitorGlow'); }
    else { R(x + 8, y + 2, 4, 2, 'angry'); P(x + 11, y + 2, 'chrome'); }
    burst(P, x + 11, y - 2, 0, -1, 'noise');
  };
  duel(70, 72, 'laptop'); duel(118, 92, 'stapler'); duel(150, 66, 'laptop'); duel(84, 104, 'stapler'); duel(164, 106, 'laptop'); duel(190, 72, 'stapler');
  sweat(P, 82, 70); vein(S, 128, 86);
  // The robot gladiator, two at once.
  robot(P, 236, 76, 'left');
  person(P, 224, 70, 'right', look(r), 'clutch'); person(P, 226, 84, 'right', look(r), 'slump');
  // Through the PIP trapdoor.
  person(P, PIP.x + 4, PIP.y + 3, 'down', look(r, { f: 'angry' }), 'clutch');
  // Crowding the plinths: everyone on BELOW and MEETS, nobody on EXCEEDS.
  for (let k = 0; k < 3; k++) person(P, 94 + k * 8, 42, 'down', look(r), 'stand');
  for (let k = 0; k < 3; k++) person(P, 150 + k * 8, 38, 'down', look(r), 'stand');
  say(P, R, S, 206, 40, 'NOBODY', { fg: 'casinoGold' });

  // The imperial box: thumbs down.
  const vc = look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' });
  person(P, 150, 134, 'up', vc, 'stand');
  P(158, 133, 'skin1'); P(158, 134, 'skin1'); P(159, 135, 'skin1'); // the thumb
  robot(P, 166, 135, 'up', ['..pp....']);
  person(P, 138, 135, 'up', look(r, { S: 'shirtWhite', s: shade(palette.shirtWhite, 0.78) }), 'phone');
  say(P, R, S, 190, 126, 'THUMBS DOWN', { fg: 'angry' });

  // The west gate: the next cohort, walking in.
  for (let k = 0; k < 5; k++) person(P, 4 + k * 10, GATE.y0 + 4 + (k % 2) * 2, 'right', look(r), k % 2 ? 'laptop' : 'stand');
  sign(R, S, 2, GATE.y0 - 11, ['ANNUAL REVIEW'], { bg: 'paper', fg: 'ink', edge: 'ink' });
  // The east gate: the carts out, for the ones who lost.
  R(W - 30, GATE.y0 + 3, 22, 10, 'boxCardboard'); text(S, W - 28, GATE.y0 + 5, 'OUT', 'ink');
}
