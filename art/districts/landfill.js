// District: the inbox landfill, 4 blocks wide and 2 tall at the bottom of the
// page (bx 3–6, by 11–12). (It began as a 4 × 1 strip under the centre; it
// moved here on 2026-12-12 to make room for the legend and replace the
// work-from-home houses.) Heaps of unopened envelopes to the horizon. A
// bulldozer pushes them into bigger heaps, a truck tips in another load of
// NEWSLETTERS, the gulls circle, and the REPLY ALL heap is on fire. On the
// tallest heap someone plants a flag, INBOX 0, sinking as they do. The
// UNSUBSCRIBE door in the fence is cobwebbed shut. The counter at the gate
// reads 99999 UNREAD. Further south: someone buried to the neck, a giant MARK
// ALL READ button under cobwebs, and a queue of trucks at the south gate.
//
//   drawLandfillFloor(d) → city-blocks (dirt, heaps, envelopes, door)
//   drawLandfillLife(d)  → city-life   (machines, people, gulls, fire, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, text, robot, sprite, bubble, FACE } from './figures.js';
import { blockFrame, walls, fire, smoke, say } from './frame.js';

export const LANDFILL = blockFrame(3, 11, 4, 2);
const { x0: X0, y0: Y0, w: W, h: H } = LANDFILL; // 266, 938, 322 × 154
export const LANDFILL_BOX = LANDFILL.box;

const HEAPS = [[40, 36, 30, 22], [104, 30, 34, 24], [170, 40, 28, 20], [236, 32, 30, 22], [292, 42, 22, 18],
  [54, 108, 40, 30], [146, 116, 38, 28], [238, 104, 42, 30]];
const ENV_COLORS = ['envelope', 'envelope', 'envelope', 'paper', 'newspaper', 'shirtSky', 'stickyYellow'];

function envelope(P, R, x, y, c, flip) {
  const w = flip ? 4 : 6, h = flip ? 6 : 4;
  R(x, y, w, h, c);
  if (!flip) { P(x + 1, y + 1, 'envelopeLine'); P(x + 2, y + 2, 'envelopeLine'); P(x + 3, y + 2, 'envelopeLine'); P(x + 4, y + 1, 'envelopeLine'); }
  else R(x + 1, y + 2, 2, 1, 'envelopeLine');
}

export function drawLandfillFloor(d) {
  const { P, R, El, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, hash(x, y, 3001) < 0.25 ? 'landfill2' : 'landfill');
  walls(P, W, H, 2, (ring, x, y) => ((x + y) % 4 === 0 ? 'fencePost' : 'fence'));
  // Truck tracks.
  for (let x = 4; x < W - 4; x++) if (x % 3) { P(x, 66, 'landfill2'); P(x, 69, 'landfill2'); }
  for (let y = 70; y < H - 2; y++) if (y % 3) { P(296, y, 'landfill2'); P(299, y, 'landfill2'); }
  R(286, H - 2, 24, 2, 'landfill'); // south gate
  // Heaps: mounds, buried in envelopes.
  HEAPS.forEach(([cx, cy, rx, ry], k) => {
    El(cx, cy, rx, ry, 'landfill2'); El(cx, cy - 1, rx - 2, ry - 2, shade(palette.landfill, 1.1));
    for (let n = 0; n < rx * ry / 5; n++) {
      const a = hash(k, n, 3002) * Math.PI * 2, t = Math.sqrt(hash(k, n, 3003));
      const x = Math.round(cx + Math.cos(a) * t * (rx - 3)), y = Math.round(cy + Math.sin(a) * t * (ry - 3));
      envelope(P, R, x - 3, y - 2, ENV_COLORS[Math.floor(hash(k, n, 3004) * ENV_COLORS.length)], hash(k, n, 3005) < 0.3);
    }
  });
  // Strays between heaps.
  for (let n = 0; n < 60; n++) envelope(P, R, 4 + Math.floor(hash(n, 1, 3006) * (W - 12)), 4 + Math.floor(hash(n, 2, 3006) * (H - 10)), ENV_COLORS[n % ENV_COLORS.length], n % 3 === 0);
  // UNSUBSCRIBE: a door in the north fence, shut under cobwebs.
  R(200, 0, 18, 4, 'woodFloor'); R(200, 0, 18, 1, 'ink');
  for (let t = 0; t < 5; t++) { P(200 + t, 4 + t, 'cobweb'); P(217 - t, 4 + t, 'cobweb'); }
}

export function drawLandfillLife(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  const r = rng(30100);

  // The REPLY ALL heap is on fire.
  fire(P, 170, 36, 8, 3010); fire(P, 180, 42, 5, 3011);
  smoke(P, 172, 25, 8, 3012, 'cloud');
  sign(R, S, 150, 54, ['REPLY ALL'], { bg: 'paper', fg: 'angry', edge: 'ink' });

  // INBOX 0: planting the flag on the big heap, sinking.
  const climber = look(r);
  R(98, 3, 1, 20, 'ink'); R(77, 3, 21, 9, 'paper'); R(77, 3, 21, 1, 'shirtGreen'); text(S, 79, 5, 'INBOX', 'shirtGreen');
  person(P, 100, 15, 'left', climber, 'clutch');
  for (let k = 0; k < 8; k++) envelope(P, R, 96 + (k % 4) * 4, 21 + Math.floor(k / 4) * 3, 'envelope', k % 2);
  sweat(P, 107, 13);
  say(P, R, S, 112, 4, 'ZERO!', { fg: 'shirtGreen' });

  // The bulldozer, pushing.
  R(46, 48, 18, 12, 'hazard'); R(48, 50, 8, 8, 'ink'); R(49, 51, 6, 6, 'windshield');
  R(43, 46, 3, 16, 'steelDark'); R(46, 47, 18, 1, 'ink'); R(46, 60, 18, 1, 'ink');
  for (let k = 0; k < 5; k++) envelope(P, R, 36 - (k % 2) * 3, 47 + k * 3, 'envelope', false);

  // The truck tipping NEWSLETTERS.
  R(250, 52, 30, 14, 'carRed'); R(250, 52, 30, 1, 'ink'); R(280, 54, 10, 10, 'carWhite'); R(282, 56, 6, 6, 'windshield');
  R(252, 54, 26, 10, 'brick2'); text(S, 253, 57, 'NEWS', 'paper');
  for (let k = 0; k < 10; k++) envelope(P, R, 240 - (k % 3) * 5, 50 + (k % 4) * 3, ENV_COLORS[k % ENV_COLORS.length], k % 2);

  // Sorters with rakes, hopeless.
  for (const [x, y] of [[20, 8], [140, 10], [210, 20], [300, 16]]) {
    person(P, x, y, 'down', look(r), 'type');
    R(x + 8, y + 2, 1, 7, 'woodFloor'); R(x + 6, y + 9, 5, 1, 'ink');
  }
  robot(P, 72, 12, 'down', ['.ssssss.']);

  // Gulls.
  for (const [x, y] of [[60, 6], [70, 3], [130, 4], [226, 6], [262, 10], [276, 4]]) { P(x, y, 'paper'); P(x + 1, y + 1, 'paper'); P(x + 2, y, 'paper'); P(x - 1, y - 1, 'paper'); P(x + 3, y - 1, 'paper'); }

  // The counter at the gate, and the door nobody uses.
  // Further south: buried to the neck.
  sprite(P, 50, 96, 'down', FACE, look(r, { f: 'angry' }));
  for (let k = 0; k < 10; k++) envelope(P, R, 40 + (k % 5) * 5, 101 + Math.floor(k / 5) * 4, ENV_COLORS[k % ENV_COLORS.length], k % 2);
  bubble(P, R, S, 56, 84, '!!', ['angry', 'angry'], W);
  // MARK ALL READ: a giant button nobody presses.
  Ci(104, 138, 9, 'steelDark'); Ci(104, 137, 7, 'angry'); Ci(102, 135, 2, 'notifRed');
  for (let t = 0; t < 6; t++) { P(96 + t, 129 + t, 'cobweb'); P(112 - t, 129 + t, 'cobweb'); }
  sign(R, S, 116, 133, ['MARK ALL', 'READ'], { bg: 'paper', fg: 'angry', edge: 'ink' });
  // A second bulldozer and its driver, losing.
  R(190, 134, 18, 12, 'hazard'); R(192, 136, 8, 8, 'ink'); R(193, 137, 6, 6, 'windshield');
  R(187, 132, 3, 16, 'steelDark');
  for (let k = 0; k < 6; k++) envelope(P, R, 180 - (k % 2) * 4, 132 + k * 3, 'envelope', k % 3 === 0);
  // Trucks queueing at the south gate.
  for (let k = 0; k < 3; k++) {
    const y = 80 + k * 24;
    R(290, y, 16, 20, 'carRed'); R(290, y, 16, 1, 'ink'); R(292, y + 14, 12, 6, 'carWhite'); R(294, y + 16, 8, 3, 'windshield');
    R(292, y + 2, 12, 11, 'brick2'); text(S, 293, y + 5, k === 1 ? 'CC' : 'FW', 'paper');
  }
  // Sorters in the south heaps.
  for (const [x, y] of [[20, 140], [140, 92], [214, 78], [260, 140]]) {
    person(P, x, y, 'down', look(r), 'type');
    R(x + 8, y + 2, 1, 7, 'woodFloor'); R(x + 6, y + 9, 5, 1, 'ink');
  }
  for (const [x, y] of [[100, 80], [190, 100], [270, 84], [30, 76]]) { P(x, y, 'paper'); P(x + 1, y + 1, 'paper'); P(x + 2, y, 'paper'); P(x - 1, y - 1, 'paper'); P(x + 3, y - 1, 'paper'); }
  sign(R, S, 118, 66, ['INBOX LANDFILL'], { bg: 'paper', fg: 'ink', edge: 'ink' });
  sign(R, S, 4, 4, ['99999', 'UNREAD'], { bg: 'ledBlack', fg: 'angry', edge: 'chromeDark' });
  say(P, R, S, 222, 2, 'UNSUBSCRIBE', { fg: 'tombDark', bg: 'paper', edge: 'tombDark' });
}
