// District: the vibe coding keynote, filling the 3 × 3 group of city blocks
// in the top-right corner of the map. A conference hall with the roof off:
// a stage with a wall-sized LED screen, lasers, fog, confetti cannons, a DJ
// booth run by a robot and an inflatable rocket. In front of it, 264 hot
// pink seats, nearly all of them empty.
//
// The speaker is shouting. The screen promises SHIP 1000X, READ 0 LINES,
// and a chart of VIBES that runs off the top of the screen. His laptop on
// the stool beside him shows a red error. The front row is reserved for
// agents, and they are the only ones paying attention; the humans are in
// the back, asleep or on their phones, or leaving. The fleece-vest guy from
// the breadlines' VIP lane is here too, on his feet, cheering. Free swag,
// untouched. Live stream: 3 viewers. Nobody at the Q&A mic but a tumbleweed.
//
// Two halves, so the layer stack stays honest:
//   drawStageFloor(d) → city-blocks (hall, carpet, stage, screen, seats, tables)
//   drawStageLife(d)  → city-life   (people, robots, lasers, fog, confetti, signs)
// Both draw in a local frame: (0, 0) is the hall's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { person, sprite, robot, bubble, burst, vein, sweat, sign, text, look, FONT } from './figures.js';

/** Which city blocks the hall covers (block indices, like FARM_AREA). */
export const VIBE_STAGE = { bx: 7, by: 0, blocks: 3 };
const X0 = VIBE_STAGE.bx * CITY.block + CITY.street; // 602
const Y0 = VIBE_STAGE.by * CITY.block + CITY.street; // 14
const SIZE = VIBE_STAGE.blocks * CITY.block - CITY.street; // 238

/** The hall on the page, inclusive. */
export const VIBE_STAGE_BOX = { x0: X0, y0: Y0, x1: X0 + SIZE - 1, y1: Y0 + SIZE - 1 };

const WALL = 3;
const LED = { x0: 6, y0: 4, x1: 231, y1: 33 };
const STAGE = { x0: 12, y0: 35, x1: 225, y1: 68 };
const SPEAKER = { x: 115, y: 45 };
const DJ = { x: 172, y: 40, w: 36, h: 14 };
const ROCKET = { x: 34, y: 44 };

// Seats: two blocks of 11 across a centre aisle, 12 rows.
const ROWS = 12, COLS = 11;
const ROW0 = 84, ROW_PITCH = 10, SEAT_PITCH = 9;
const BLOCK_X = [10, 129]; // left block x 10..108, aisle 109..128, right block x 129..227
const seatX = (side, i) => BLOCK_X[side] + i * SEAT_PITCH;
const seatY = (j) => ROW0 + j * ROW_PITCH;
const AISLE = { x0: 109, x1: 128 };

const BACK = { y: 206 };
const EXITS = [{ x0: 66, x1: 83 }, { x0: 176, x1: 193 }];

// Who turned up: [row, side (0 left, 1 right), seat, pose]. Everyone else stayed home.
const HUMANS = [
  [4, 0, 3, 'phone'], [5, 1, 8, 'laptop'], [6, 0, 1, 'stand'], [7, 1, 5, 'slump'],
  [8, 0, 9, 'coffee'], [9, 1, 2, 'phone'], [10, 0, 6, 'laptop'], [10, 0, 7, 'phone'],
  [11, 0, 0, 'slump'], [11, 1, 10, 'phone'], [11, 1, 4, 'headphones'], [9, 0, 4, 'slump'],
  [7, 0, 10, 'phone'],
];

const NEON = ['neonPink', 'neonYellow', 'neonCyan', 'neonLime', 'neonOrange', 'neonMagenta', 'neonBlue'];

/** Big text: the 3 × 5 font scaled up, one neon color per letter, with a drop shadow. */
function bigText(SS, x, y, str, s, colors, shadow = 'neonPurple') {
  [...str].forEach((ch, i) => {
    const g = FONT[ch] || FONT[' '];
    SS(x + i * 4 * s + 1, y + 1, g, { r: shadow }, s);
    SS(x + i * 4 * s, y, g, { r: colors[i % colors.length] }, s);
  });
}

// ------------------------------------------------------------ the floor

export function drawStageFloor(d) {
  const { P, R, Ci, El, S, SS, line } = d.at(X0, Y0);

  // Conference-centre carpet: purple, with teal squiggles and gold dots.
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const tile = ((x >> 3) + (y >> 3)) % 2;
    const sq = Math.abs(((x + Math.round(Math.sin(y / 3) * 3)) % 12) - 6) === 0;
    const dot = (x % 8 === 4 && y % 8 === 4);
    P(x, y, sq ? 'carpetSwirl' : dot ? 'carpetDot' : tile ? 'carpetHype' : 'carpetHype2');
  }

  // Hall walls with a marquee of bulbs.
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const ring = Math.min(x, y, SIZE - 1 - x, SIZE - 1 - y);
    if (ring >= WALL) continue;
    const t = x === ring || SIZE - 1 - x === ring ? y : x;
    if (ring === 1 && t % 6 === 0) P(x, y, NEON[(t / 6) % NEON.length]);
    else P(x, y, ring === 1 ? 'hallWall2' : 'hallWall');
  }
  // Exit doors in the south wall.
  for (const e of EXITS) {
    R(e.x0, SIZE - WALL, e.x1 - e.x0 + 1, WALL, 'carpetHype');
    R(e.x0 - 1, SIZE - WALL, 1, WALL, 'exitGreen'); R(e.x1 + 1, SIZE - WALL, 1, WALL, 'exitGreen');
  }

  // ---- The LED wall.
  const L = LED;
  R(L.x0 - 1, L.y0 - 1, L.x1 - L.x0 + 3, L.y1 - L.y0 + 3, 'ledBlack');
  for (let y = L.y0; y <= L.y1; y++) for (let x = L.x0; x <= L.x1; x++) {
    const band = (y + (x >> 4)) % 3;
    P(x, y, y % 2 ? 'ledBlack' : band ? 'ledDeep' : 'ledDeep2');
  }
  for (let n = 0; n < 60; n++) { // sparkles
    const x = L.x0 + Math.floor(hash(n, 1, 1301) * (L.x1 - L.x0)), y = L.y0 + Math.floor(hash(n, 2, 1301) * (L.y1 - L.y0));
    P(x, y, pick(NEON, hash(n, 3, 1301)));
  }
  // Rainbow frame.
  for (let x = L.x0 - 1; x <= L.x1 + 1; x++) { P(x, L.y0 - 1, NEON[(x >> 2) % NEON.length]); P(x, L.y1 + 1, NEON[((x >> 2) + 3) % NEON.length]); }
  for (let y = L.y0 - 1; y <= L.y1 + 1; y++) { P(L.x0 - 1, y, NEON[(y >> 2) % NEON.length]); P(L.x1 + 1, y, NEON[((y >> 2) + 3) % NEON.length]); }

  bigText(SS, 10, 7, 'VIBE CODING', 3, ['neonPink', 'neonOrange', 'neonYellow', 'neonLime', 'neonCyan', 'neonCyan', 'neonBlue', 'neonMagenta', 'neonPink', 'neonOrange', 'neonYellow']);
  text(S, 12, 26, 'SHIP 1000X - READ 0 LINES', 'neonYellow');
  // The chart: VIBES, up and to the right, and off the top of the screen.
  const C = { x0: 150, y0: 6, x1: 228, y1: 31 };
  R(C.x0, C.y0, C.x1 - C.x0 + 1, C.y1 - C.y0 + 1, 'ledBlack');
  R(C.x0 + 3, C.y0 + 2, 1, C.y1 - C.y0 - 3, 'paper'); R(C.x0 + 3, C.y1 - 2, C.x1 - C.x0 - 5, 1, 'paper');
  for (let x = C.x0 + 6; x < C.x1 - 2; x += 6) for (let y = C.y0 + 3; y < C.y1 - 2; y += 2) P(x, y, 'ledDeep');
  text(S, C.x0 + 6, C.y0 + 2, 'VIBES', 'neonLime');
  text(S, C.x0 + 40, C.y1 - 8, 'PROD?', 'shirtGrey');
  const pts = [[C.x0 + 4, C.y1 - 4], [C.x0 + 30, C.y1 - 5], [C.x0 + 48, C.y1 - 8], [C.x0 + 60, C.y1 - 16], [C.x0 + 68, C.y0 - 3]];
  for (let k = 1; k < pts.length; k++) {
    line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], 'neonLime');
    line(pts[k - 1][0] + 1, pts[k - 1][1], pts[k][0] + 1, pts[k][1], 'neonLime');
  }
  const tip = pts[pts.length - 1]; // the arrow, punching through the frame into the wall
  P(tip[0] - 2, tip[1] + 2, 'neonLime'); P(tip[0] - 1, tip[1] + 1, 'neonLime'); P(tip[0] + 2, tip[1] + 1, 'neonLime'); P(tip[0] + 3, tip[1] + 2, 'neonLime');
  P(tip[0], tip[1] - 1, 'neonLime'); P(tip[0] + 1, tip[1] - 1, 'neonLime');
  for (const [x, y] of [[-2, -2], [3, -2], [-3, 1], [4, 1]]) P(tip[0] + x, tip[1] + y, 'brickMortar'); // cracked plaster

  // ---- The stage: glossy black with a synthwave grid.
  const T = STAGE;
  R(T.x0, T.y0, T.x1 - T.x0 + 1, T.y1 - T.y0 + 1, 'stageFloor');
  const vx = Math.floor((T.x0 + T.x1) / 2);
  for (let y = T.y0; y <= T.y1; y++) {
    const f = (y - T.y0 + 4) / (T.y1 - T.y0 + 4);
    for (let k = -7; k <= 7; k++) P(vx + Math.round(k * 15 * f), y, 'stageGrid');
    if ((y - T.y0) % 6 === 5) R(T.x0, y, T.x1 - T.x0 + 1, 1, 'stageGrid');
  }
  for (let n = 0; n < 40; n++) P(T.x0 + Math.floor(hash(n, 1, 1302) * (T.x1 - T.x0)), T.y0 + Math.floor(hash(n, 2, 1302) * (T.y1 - T.y0)), 'paper'); // glitter
  // Neon front edge, and steps down to the centre aisle.
  for (let x = T.x0; x <= T.x1; x++) { P(x, T.y1 + 1, NEON[(x >> 3) % NEON.length]); P(x, T.y1 + 2, 'ledBlack'); }
  for (let s = 0; s < 3; s++) R(AISLE.x0 + 2, T.y1 + 3 + s * 2, AISLE.x1 - AISLE.x0 - 3, 2, s % 2 ? 'stageFloor' : 'hallWall2');

  // Speaker stacks at both wings.
  for (const x of [T.x0 + 2, T.x1 - 12]) for (let k = 0; k < 3; k++) {
    const y = T.y0 + 2 + k * 10;
    R(x, y, 11, 9, 'ledBlack'); R(x + 1, y + 1, 9, 7, 'monitor');
    Ci(x + 5, y + 4, 3, 'ledBlack'); Ci(x + 5, y + 4, 1, 'steelDark');
  }
  // Confetti cannons along the stage front, aimed at the empty seats.
  for (const x of [T.x0 + 16, T.x0 + 62, T.x1 - 64, T.x1 - 18]) {
    R(x, T.y1 - 4, 5, 5, 'steelDark'); R(x + 1, T.y1 - 3, 3, 4, 'neonMagenta'); P(x + 2, T.y1, 'ledBlack');
  }
  // The inflatable rocket (TO THE MOON), lying on its side, stage left.
  const Rk = ROCKET;
  El(Rk.x + 22, Rk.y + 6, 20, 6, 'paper');
  El(Rk.x + 22, Rk.y + 7, 19, 3, 'steel');
  for (let y = -4; y <= 4; y++) for (let x = 0; x <= 6; x++) if (Math.abs(y) <= 6 - x) P(Rk.x + 38 + x, Rk.y + 6 + y, 'neonPink'); // nose
  R(Rk.x + 2, Rk.y - 2, 6, 3, 'neonPink'); R(Rk.x + 2, Rk.y + 12, 6, 3, 'neonPink'); // fins
  Ci(Rk.x + 26, Rk.y + 6, 2, 'neonCyan'); P(Rk.x + 25, Rk.y + 5, 'paper'); // porthole
  text(S, Rk.x + 7, Rk.y + 4, 'AI', 'neonBlue');
  // A spotlight pool on the speaker.
  for (let y = -9; y <= 9; y++) for (let x = -16; x <= 16; x++) {
    const q = (x * x) / 256 + (y * y) / 81;
    if (q <= 1 && (q < 0.5 || (x + y) % 2 === 0)) P(SPEAKER.x + 4 + x, SPEAKER.y + 4 + y, q < 0.5 ? 'spot' : 'spot2');
  }
  // The stool, the laptop and the demo.
  Ci(SPEAKER.x + 18, SPEAKER.y + 8, 4, 'steelDark');
  R(SPEAKER.x + 14, SPEAKER.y + 5, 9, 6, 'monitor'); R(SPEAKER.x + 15, SPEAKER.y + 6, 7, 4, 'angry');
  P(SPEAKER.x + 18, SPEAKER.y + 7, 'paper'); P(SPEAKER.x + 18, SPEAKER.y + 8, 'paper'); // the "!" of a stack trace
  // DJ booth.
  const D = DJ;
  R(D.x, D.y + 6, D.w, D.h - 6, 'neonPurple'); R(D.x + 1, D.y + 7, D.w - 2, D.h - 8, 'ledBlack');
  for (const tx of [D.x + 7, D.x + D.w - 8]) { Ci(tx, D.y + 10, 3, 'monitor'); P(tx, D.y + 10, 'neonCyan'); }
  R(D.x + 14, D.y + 8, 8, 5, 'steelDark'); for (let k = 0; k < 4; k++) P(D.x + 15 + k * 2, D.y + 9 + (k % 3), 'neonLime');

  // ---- Seats: hot pink, a brochure on every one.
  for (let j = 0; j < ROWS; j++) for (const side of [0, 1]) for (let i = 0; i < COLS; i++) {
    const x = seatX(side, i), y = seatY(j);
    R(x + 1, y, 6, 1, 'seat');
    R(x, y + 1, 8, 4, 'seat'); R(x + 1, y + 1, 6, 1, 'seatShine');
    R(x, y + 5, 8, 2, 'seatBack'); P(x, y + 1, 'seatBack'); P(x + 7, y + 1, 'seatBack');
    if (hash(i + side * 20, j, 1303) < 0.8) { R(x + 2, y + 2, 3, 2, 'paper'); P(x + 2, y + 2, pick(NEON, hash(i, j + side * 20, 1304))); }
  }

  // ---- The back of the hall.
  // Swag table: a mountain of tote bags and stickers.
  R(8, BACK.y + 2, 56, 10, 'tote'); R(8, BACK.y + 11, 56, 1, 'deskEdge');
  for (let n = 0; n < 16; n++) {
    const x = 10 + (n % 8) * 7, y = BACK.y + 1 + Math.floor(n / 8) * 5;
    R(x, y, 6, 5, 'tote'); R(x, y, 6, 1, 'deskEdge'); P(x + 1, y - 1, 'toteStrap'); P(x + 4, y - 1, 'toteStrap');
    P(x + 2, y + 2, pick(NEON, hash(n, 1, 1305))); P(x + 3, y + 2, pick(NEON, hash(n, 2, 1305)));
  }
  // The vibe bar: energy drinks, all full.
  R(176, BACK.y + 2, 42, 9, 'counter'); R(176, BACK.y + 10, 42, 1, 'deskEdge');
  for (let n = 0; n < 16; n++) Ci(179 + (n % 8) * 5, BACK.y + 4 + Math.floor(n / 8) * 4, 1, pick(['neonLime', 'neonCyan', 'neonPink', 'neonYellow'], hash(n, 1, 1306)));
  // The live-stream riser.
  R(AISLE.x0 - 3, BACK.y - 1, AISLE.x1 - AISLE.x0 + 7, 15, 'steelDark'); R(AISLE.x0 - 2, BACK.y, AISLE.x1 - AISLE.x0 + 5, 13, 'monitor');
  R(AISLE.x0 + 7, BACK.y + 1, 7, 5, 'ledBlack'); R(AISLE.x0 + 9, BACK.y - 1, 3, 2, 'ledBlack'); P(AISLE.x0 + 10, BACK.y - 1, 'neonCyan'); // camera, lens to the stage
  line(AISLE.x0 + 10, BACK.y + 6, AISLE.x0 + 5, BACK.y + 11, 'steel'); line(AISLE.x0 + 10, BACK.y + 6, AISLE.x0 + 15, BACK.y + 11, 'steel'); // tripod
  // Cable runs, gaffer-taped across the floor.
  for (let y = STAGE.y1 + 3; y < BACK.y - 1; y++) P(AISLE.x0 + 3 + Math.round(Math.sin(y / 5)), y, 'ledBlack');
}

// ------------------------------------------------------------ the life

export function drawStageLife(d) {
  const { P, R, Ci, El, S, line } = d.at(X0, Y0);
  const r = rng(13100);
  const T = STAGE;

  // ---- Lasers, fanning from the stage corners across the empty seats (dotted, so the seats still read).
  const beams = [
    [T.x0 + 2, T.y1 + 1, [[60, 236], [140, 236], [236, 150], [236, 96]], 'neonLime'],
    [T.x1 - 2, T.y1 + 1, [[176, 236], [96, 236], [2, 150], [2, 100]], 'neonPink'],
    [vxOf(T), T.y0 + 1, [[2, 200], [236, 200]], 'neonCyan'],
  ];
  for (const [sx, sy, ends, c] of beams) for (const [ex, ey] of ends) {
    const n = Math.max(Math.abs(ex - sx), Math.abs(ey - sy));
    for (let t = 0; t <= n; t += 2) P(Math.round(sx + (ex - sx) * t / n), Math.round(sy + (ey - sy) * t / n), c);
  }

  // ---- Confetti and streamers over the seats.
  for (let y = T.y0; y < BACK.y - 2; y++) for (let x = WALL; x < SIZE - WALL; x++) {
    if (hash(x, y, 1310) < 0.025) P(x, y, pick(NEON, hash(y, x, 1311)));
  }
  for (let n = 0; n < 22; n++) {
    let x = 6 + Math.floor(hash(n, 1, 1312) * 226), y = 72 + Math.floor(hash(n, 2, 1312) * 125);
    const c = pick(NEON, hash(n, 3, 1312));
    for (let t = 0; t < 10; t++) { P(x, y, c); x += 1; y += Math.round(Math.sin(t * 1.4 + n)); }
  }

  // Fog from the wings: dithered, so the stage glows through.
  const fog = (cx, cy, rx, ry, salt) => {
    for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
      const q = (x * x) / (rx * rx) + (y * y) / (ry * ry);
      if (q > 1) continue;
      if ((x + y) % 2 === 0 && hash(x, y, salt) < 1.15 - q) P(cx + x, cy + y, q < 0.4 ? 'fog' : 'fog2');
    }
  };
  fog(T.x0 + 14, T.y1 - 4, 16, 7, 1320); fog(T.x1 - 14, T.y1 - 6, 18, 8, 1321);
  fog(T.x0 + 34, T.y1 + 6, 12, 4, 1322); fog(T.x1 - 40, T.y1 + 5, 14, 4, 1323);

  // ---- The front row: reserved for agents, and every one of them attentive.
  for (const side of [0, 1]) for (let i = 0; i < COLS; i++) {
    if (hash(i, side, 1313) < 0.2) continue;
    robot(P, seatX(side, i), seatY(0) - 1, 'up');
  }
  sign(R, S, seatX(0, 1), seatY(0) - 12, ['RESERVED: AGENTS'], { bg: 'paper', fg: 'neonPurple', edge: 'neonPurple' });
  // Row two: a robot filming on its phone, a robot taking notes.
  robot(P, seatX(1, 3), seatY(1) - 1, 'up', ['......ks']);
  robot(P, seatX(0, 8), seatY(1) - 1, 'up', ['..kss...']);

  // ---- The humans: in the back, as far from the stage as the seats go.
  const heads = [];
  for (const [j, side, i, pose] of HUMANS) {
    const x = seatX(side, i), y = seatY(j) - 1;
    const pal = look(r, { f: pick(['skin1', 'skin2', 'skin3', 'skin4'], r()), M: '#5A2A20', l: pose === 'laptop' && j === 10 ? 'angry' : 'monitorGlow' });
    pal.k = pal.f;
    person(P, x, pose === 'laptop' ? y + 1 : y, 'up', pal, pose);
    heads.push({ x: x + 4, y, pose });
    if (pose === 'phone') { P(x + 7, y - 1, 'neonCyan'); } // the glow of something more interesting
  }
  // The sleepers: z z z.
  for (const h of heads.filter((h) => h.pose === 'slump')) { P(h.x + 5, h.y - 3, 'paper'); P(h.x + 7, h.y - 5, 'paper'); P(h.x + 8, h.y - 8, 'paper'); P(h.x + 9, h.y - 8, 'paper'); }
  // The one whose laptop is red: prod is down back at the office.
  const red = HUMANS.findIndex(([j, , , p]) => j === 10 && p === 'laptop');
  vein(S, heads[red].x + 2, heads[red].y - 1);
  bubble(P, R, S, heads[red].x - 2, heads[red].y - 16, '!?', ['angry', 'ink'], SIZE);
  sweat(P, heads[red].x - 4, heads[red].y + 1);
  // The fleece-vest guy from the VIP lane: on his feet, row three, the only human cheering.
  const fv = { x: seatX(1, 6), y: seatY(2) - 3 };
  const vest = look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1' });
  person(P, fv.x, fv.y, 'up', vest, 'clutch');
  bubble(P, R, S, fv.x + 4, fv.y - 14, '$$$', ['shirtGreen', 'shirtGreen', 'shirtGreen'], SIZE);
  burst(P, fv.x + 4, fv.y + 1, 0, -1, 'neonYellow');

  // People leaving down the side aisles, and out the exits.
  for (const [x, y] of [[1, 120], [1, 158], [229, 140], [229, 176]]) person(P, x, y, 'down', look(r), 'phone');
  for (const [k, e] of EXITS.entries()) {
    person(P, e.x0 + 4, SIZE - 5, 'down', look(r), k ? 'stand' : 'phone');
    person(P, e.x0 + 5, SIZE + 3, 'down', look(r), 'stand');
    sign(R, S, e.x0 + 1, SIZE - 13, ['EXIT'], { bg: 'exitGreen', fg: 'paper', edge: 'dumpsterDark' });
  }

  // ---- The Q&A mic, centre aisle. Nobody. A tumbleweed.
  const qx = AISLE.x0 + 9, qy = 128;
  Ci(qx, qy, 2, 'steelDark'); P(qx, qy, 'monitor'); line(qx, qy, qx, qy - 6, 'steel'); R(qx - 1, qy - 8, 3, 3, 'ink');
  sign(R, S, qx - 7, qy + 4, ['Q+A'], { bg: 'paper', fg: 'ink' });
  const tw = { x: qx + 2, y: 152 };
  for (let a = 0; a < 40; a++) {
    const t = a * 0.9, rr = 2 + (a % 4);
    P(tw.x + Math.round(Math.cos(t) * rr), tw.y + Math.round(Math.sin(t) * rr * 0.8), a % 3 ? 'plantDead' : 'plantDead2');
  }
  for (let t = 1; t < 7; t += 2) P(tw.x - 6 - t, tw.y + 1, 'smoke'); // rolling

  // ---- On stage.
  // The speaker: black tee, headset mic, shouting into it.
  const sp = SPEAKER;
  const spal = look(r, { S: 'ink', s: 'monitor', f: 'skin1', k: 'skin1', h: 'hairBlond', H: shade(palette.hairBlond, 1.25), M: 'angry2' });
  person(P, sp.x, sp.y, 'down', spal, 'shout');
  P(sp.x + 7, sp.y + 2, 'ink'); P(sp.x + 6, sp.y + 4, 'neonPink'); // headset
  P(sp.x - 1, sp.y + 1, 'skin1'); P(sp.x - 2, sp.y, 'skin1'); P(sp.x - 2, sp.y - 1, 'skin1'); // fist in the air
  burst(P, sp.x + 4, sp.y + 7, 0, 1, 'neonYellow');
  bubble(P, R, S, sp.x - 4, sp.y - 13, '!!!', ['neonPink', 'neonLime', 'neonCyan'], SIZE);
  // The DJ: a robot in headphones.
  robot(P, DJ.x + 14, DJ.y - 1, 'down', ['.kk..kk.']);
  P(DJ.x + 13, DJ.y + 1, 'neonPink'); P(DJ.x + 22, DJ.y + 1, 'neonPink');
  for (const [x, y] of [[DJ.x + 28, DJ.y - 2], [DJ.x + 31, DJ.y + 1], [DJ.x + 2, DJ.y]]) { // notes
    P(x, y, 'neonCyan'); P(x, y + 1, 'neonCyan'); P(x + 1, y - 1, 'neonCyan'); P(x - 1, y + 1, 'neonCyan');
  }
  sign(R, S, DJ.x + 4, DJ.y + 16, ['DJ AGENT'], { bg: 'neonPurple', fg: 'neonYellow', edge: 'ledBlack' });
  // A stagehand robot inflating the rocket.
  robot(P, ROCKET.x + 46, ROCKET.y + 14, 'left', ['k.......']);
  line(ROCKET.x + 46, ROCKET.y + 18, ROCKET.x + 40, ROCKET.y + 10, 'ink');
  sign(R, S, ROCKET.x + 6, ROCKET.y - 10, ['TO THE MOON'], { bg: 'neonYellow', fg: 'ink', edge: 'neonOrange' });

  // ---- The back of the hall.
  sign(R, S, 14, BACK.y + 14, ['FREE SWAG'], { bg: 'neonPink', fg: 'paper', edge: 'neonMagenta' });
  sign(R, S, 197, BACK.y + 14, ['VIBE BAR'], { bg: 'neonCyan', fg: 'ink', edge: 'neonBlue' });
  robot(P, 222, BACK.y + 1, 'left'); // the barista, waiting
  // Live stream: the operator is on their phone, watching something else.
  person(P, AISLE.x0 + 6, BACK.y + 6, 'up', look(r), 'phone');
  const lv = sign(R, S, AISLE.x0 - 14, BACK.y + 16, ['LIVE: 3 VIEWERS'], { bg: 'ledBlack', fg: 'paper', edge: 'angry' });
  Ci(lv.x + lv.w - 4, lv.y - 2, 1, 'angry');

  void Ci; void El;
}

function vxOf(T) { return Math.floor((T.x0 + T.x1) / 2); }
