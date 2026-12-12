// District: SUNSET ACRES, the startup graveyard, 2 × 2 blocks south-east of
// the farm (bx 7–8, by 7–8), right below the casino. Dead grass, an iron
// fence, and rows of headstones for everything last cycle bet on: NFT, DAO,
// VR, IOT, the same names as the cobwebbed slot machines upstairs, plus BETA,
// V2, MVP, PIVOT and the rest. A ghost hangs over NFT. A funeral is under way:
// pallbearers carry a laptop in a coffin, the founder weeps, and the fleece-
// vest guy reads the eulogy (WE HAD A GOOD RUN). A robot has already dug the
// next grave, headstone and all: AI?. The mausoleum at the back says SERIES A.
//
//   drawGraveyardFloor(d) → city-blocks (grass, paths, stones, mausoleum)
//   drawGraveyardLife(d)  → city-life   (funeral, ghost, crows, robot)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, robot, text, sprite } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const GRAVEYARD = blockFrame(7, 7, 2, 2);
const { x0: X0, y0: Y0, w: W, h: H } = GRAVEYARD; // 602, 602, 154 × 154
export const GRAVEYARD_BOX = GRAVEYARD.box;

const LABELS = ['NFT', 'DAO', 'VR', 'IOT', 'APP', 'B2B', 'D2C', 'ETH', 'BETA', 'V2', 'MVP', 'WEB3', 'SAAS', 'BLOG', 'FAX', 'QR', 'CHAT', 'PODS', 'X4Y', 'AR'];
const COLS = [8, 36, 64, 92, 120], ROWS = [22, 48, 74, 100];
const MAUSO = { x0: 96, y0: 118, x1: 147, y1: 148 };
const OPEN = { x: 10, y: 126 }; // the fresh grave

function stone(R, S, x, y, label) {
  R(x + 1, y, 18, 1, 'tombDark'); R(x, y + 1, 20, 11, 'tombDark');
  R(x + 2, y + 1, 16, 1, 'tomb'); R(x + 1, y + 2, 18, 9, 'tomb');
  text(S, x + 10 - Math.floor((label.length * 4 - 1) / 2), y + 4, label, 'ink');
  R(x + 2, y + 12, 16, 7, 'soil'); R(x + 3, y + 13, 14, 5, 'soil2');
}

export function drawGraveyardFloor(d) {
  const { P, R, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const h = hash(x, y, 2901);
    P(x, y, h < 0.3 ? 'grassDead2' : h < 0.33 ? 'soil' : 'grassDead');
  }
  // Paths.
  R(0, 40, W, 5, 'gravel'); R(0, 92, 92, 5, 'gravel'); R(30, 0, 5, H, 'gravel');
  walls(P, W, H, 2, (ring, x, y) => ((x + y) % 3 === 0 ? 'fencePost' : 'ink'));
  R(28, 0, 9, 2, 'gravel'); // the gate
  // Headstones.
  let n = 0;
  for (const y of ROWS) for (const x of COLS) {
    if (y >= 100 && x >= 92) continue; // mausoleum
    stone(R, S, x + (x > 30 ? 4 : 0), y - 10, LABELS[n++ % LABELS.length]);
  }
  // The mausoleum.
  const M = MAUSO;
  R(M.x0, M.y0, M.x1 - M.x0 + 1, M.y1 - M.y0 + 1, 'tombDark');
  R(M.x0 + 1, M.y0 + 1, M.x1 - M.x0 - 1, M.y1 - M.y0 - 1, 'tomb');
  for (let x = M.x0 + 4; x < M.x1 - 2; x += 8) R(x, M.y0 + 12, 3, 16, 'paper');
  R(M.x0 + 3, M.y0 + 3, M.x1 - M.x0 - 5, 8, 'ink');
  text(S, M.x0 + 9, M.y0 + 5, 'SERIES A', 'casinoGold');
  // The fresh grave, and its stone, ready.
  R(OPEN.x, OPEN.y, 16, 22, 'soil2'); R(OPEN.x + 2, OPEN.y + 2, 12, 18, 'ink');
  for (let k = 0; k < 14; k++) P(OPEN.x + 17 + (k % 4), OPEN.y + 4 + Math.floor(k / 2), 'soil');
  stone(R, S, OPEN.x - 2, OPEN.y - 13, 'AI?');
}

export function drawGraveyardLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(29100);

  // The ghost over NFT.
  sprite(P, COLS[0] + 6, ROWS[0] - 22, 'down', [
    '..www..', '.wwwww.', 'wwEwEww', 'wwwwwww', 'wwwOwww', 'wwwwwww', 'w.w.w.w',
  ], { w: 'paper', E: 'ink', O: 'ink' });

  // The funeral, on the middle path.
  const mourner = () => look(r, { S: 'carBlack', s: shade(palette.carBlack, 1.2) });
  // Coffin: a laptop, lid shut, carried by four.
  R(54, 100, 24, 9, 'mahogany'); R(56, 102, 20, 5, 'monitor'); R(57, 103, 18, 3, 'carBlack');
  for (const [x, y, dir] of [[52, 92, 'down'], [70, 92, 'down'], [52, 110, 'up'], [70, 110, 'up']]) person(P, x, y, dir, mourner(), 'stand');
  // The founder weeping behind it.
  const fd = mourner(); fd.f = 'angry';
  person(P, 84, 100, 'left', fd, 'clutch');
  for (const dy of [0, 4]) { P(82, 100 + dy, 'sweat'); P(82, 101 + dy, 'sweat'); }
  // The eulogy.
  const vc = look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' });
  person(P, 40, 98, 'right', vc, 'type');
  say(P, R, S, 38, 74, ['WE HAD A', 'GOOD RUN'], { fg: 'ink' });
  // More mourners in a loose line behind.
  for (let k = 0; k < 4; k++) person(P, 6 + k * 10, 110 + (k % 2) * 2, 'up', mourner(), k % 2 ? 'phone' : 'stand');

  // The robot gravedigger, waiting with a shovel.
  robot(P, OPEN.x + 22, OPEN.y + 10, 'left', ['..ss....', '..ss....']);

  // Crows on the headstones.
  for (const [x, y] of [[COLS[2] + 10, ROWS[1] - 13], [COLS[4] + 6, ROWS[0] - 13], [COLS[3] + 14, ROWS[2] - 13]]) {
    R(x, y, 3, 2, 'ink'); P(x + 3, y, 'ink'); P(x - 1, y + 1, 'carBlack');
  }
  sign(R, S, 40, 3, ['SUNSET ACRES'], { bg: 'ink', fg: 'paper', edge: 'tombDark' });
  // Flowers on V2, already dead.
  P(COLS[1] + 10, ROWS[1] + 5, 'plantDead'); P(COLS[1] + 12, ROWS[1] + 6, 'plantDead2');
}
