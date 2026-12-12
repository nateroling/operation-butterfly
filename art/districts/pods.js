// District: the quiet pods, 2 blocks wide and 1 tall on the west edge (bx
// 0–1, by 6), between the freelance grind and the grinder. Six phone-booth
// pods in a row, each with one person doing what you do in a pod: shouting,
// crying, asleep, performing for a ring light, eating lunch, and two of them
// squeezed into one. A QUIET ZONE sign with noise all round it, and a line
// waiting to BOOK 15 MIN, one of them knocking.
//
//   drawPodsFloor(d) → city-blocks (carpet, pods)
//   drawPodsLife(d)  → city-life   (people, noise, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { rng } from '../lib/rng.js';
import { person, sign, look, sweat, burst, vein, bubble } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const PODS = blockFrame(0, 6, 2, 1);
const { x0: X0, y0: Y0, w: W, h: H } = PODS; // 14, 518, 154 × 70
export const PODS_BOX = PODS.box;

const POD = { w: 22, h: 30, y: 5, pitch: 25, x0: 2 };
const podX = (k) => POD.x0 + k * POD.pitch;

export function drawPodsFloor(d) {
  const { P, R } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, (x + y * 3) % 7 ? 'carpet' : 'carpet2');
  walls(P, W, H, 2, () => 'officeWallDark');
  R(W - 2, 44, 2, 16, 'carpet'); // east door
  for (let k = 0; k < 6; k++) {
    const x = podX(k);
    R(x, POD.y, POD.w, POD.h, 'podShell');
    R(x + 2, POD.y + 2, POD.w - 4, POD.h - 4, 'podFelt');
    R(x + 2, POD.y + POD.h - 2, POD.w - 4, 2, 'officeGlass'); // glass door
    R(x + 4, POD.y + 4, POD.w - 8, 4, 'counter'); // little desk
  }
}

export function drawPodsLife(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  const r = rng(27100);
  const cx = (k) => podX(k) + 7;
  const y = POD.y + 12;

  // 0: shouting into a laptop.
  person(P, cx(0), y, 'up', look(r, { f: 'angry' }), 'laptop'); burst(P, cx(0) + 4, y + 9, 0, 1, 'noise');
  // 1: crying.
  person(P, cx(1), y, 'up', look(r), 'clutch');
  for (const dx of [0, 7]) { P(cx(1) + dx, y + 7, 'sweat'); P(cx(1) + dx, y + 9, 'sweat'); }
  // 2: asleep.
  person(P, cx(2), y - 6, 'up', look(r), 'slump');
  say(P, R, S, podX(2) + 3, y + 3, 'ZZ', { fg: 'shirtSky' });
  // 3: performing for a ring light.
  Ci(cx(3) + 4, POD.y + 6, 4, 'paper'); Ci(cx(3) + 4, POD.y + 6, 2, 'podFelt');
  person(P, cx(3), y + 2, 'up', look(r, { S: 'shirtPink', s: shade(palette.shirtPink, 0.78) }), 'laptop');
  // 4: eating lunch.
  person(P, cx(4), y, 'up', look(r), 'bowl');
  // 5: two squeezed in, sharing one pod.
  person(P, podX(5) + 2, y, 'up', look(r, { f: 'angry' }), 'laptop');
  person(P, podX(5) + 11, y, 'up', look(r, { f: 'angry' }), 'phone');
  vein(S, podX(5) + 8, POD.y + 3);

  // QUIET ZONE, and the noise around it.
  sign(R, S, 4, 40, ['QUIET', 'ZONE'], { bg: 'paper', fg: 'shirtGreen', edge: 'ink' });
  bubble(P, R, S, 30, 36, '!!', ['angry', 'angry'], W);
  bubble(P, R, S, 60, 38, '@*', ['angry', 'ink'], W);

  // The line to book a pod; the first one knocking.
  sign(R, S, 108, 38, ['BOOK', '15 MIN'], { bg: 'podFelt', fg: 'paper', edge: 'ink' });
  for (let k = 0; k < 6; k++) {
    const x = 128 - k * 12;
    const p = look(r);
    person(P, x, 56, 'left', p, k === 0 ? 'stand' : k % 2 ? 'phone' : 'laptop');
    if (k % 3 === 1) sweat(P, x + 9, 55);
  }
  burst(P, 120, 50, 0, -1, 'noise');
  person(P, 140, 40, 'left', look(r), 'phone');
}
