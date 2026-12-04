// District: a super crowded open-plan office, roof off, filling the 3 × 3
// group of city blocks in the bottom-right corner of the map. The streets
// between those blocks are built over: it is one giant floor plate.
//
// It is loud and nobody is happy: long benching desks packed elbow to elbow,
// a queue for the one coffee machine, a queue for the one phone booth, a
// sales gong, a stand-up huddle shouting over everyone, ping-pong next to
// the desks, a jammed printer, people sitting on the floor with laptops.
//
// Two halves, so the layer stack stays honest:
//   drawOfficeFloor(d) → city-blocks (walls, carpet, desks, fixtures)
//   drawOfficeLife(d)  → city-life   (people, noise, speech bubbles, gloom)
// Both draw in a local frame: (0, 0) is the building's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';

/** Which city blocks the office covers (block indices, like FARM_AREA). */
export const OPEN_OFFICE = { bx: 7, by: 10, blocks: 3 };
const X0 = OPEN_OFFICE.bx * CITY.block + CITY.street; // 602
const Y0 = OPEN_OFFICE.by * CITY.block + CITY.street; // 854
const SIZE = OPEN_OFFICE.blocks * CITY.block - CITY.street; // 238

/** The building box on the page, inclusive. */
export const OFFICE_BOX = { x0: X0, y0: Y0, x1: X0 + SIZE - 1, y1: Y0 + SIZE - 1 };

const WALL = 3;
const IX0 = WALL, IY0 = WALL, IX1 = SIZE - 1 - WALL, IY1 = SIZE - 1 - WALL; // interior 3..234

// Benches of back-to-back desks:
//   yb+0..1 chair · yb+2..6 person (faces visible) · yb+7..18 desk
//   yb+19..23 person (backs) · yb+24..25 chair · yb+26..27 aisle
const SEAT = 8, SEATS = 13;
const BENCH = { y: IY0 + 46, pitch: 28, count: 6 };
const SEG = [IX0 + 5, IX0 + 5 + SEATS * SEAT + 15]; // x 8 and x 127
const AISLE = { x: SEG[0] + SEATS * SEAT, w: 15 }; // centre aisle, x 112..126
const benchY = (b) => BENCH.y + b * BENCH.pitch;
const BOTTOM = benchY(BENCH.count) - 2; // first free row under the last bench (y 214)

// Top-strip fixtures.
const KITCHEN = { x: IX0, y: IY0, w: 64 };
const BOOTH = { x: IX0 + 68, y: IY0, w: 17, h: 20 };
const GONG = { x: IX0 + 100, y: IY0 + 22, r: 7 };
const HUDDLE = { x: IX0 + 160, y: IY0 + 22, rx: 17, ry: 12 };
const PING = { x: IX0 + 193, y: IY0 + 6, w: 32, h: 22 };
const PRINTER = { x: IX0 + 4, y: BOTTOM + 3, w: 14, h: 10 };

// ------------------------------------------------------------ sprites
// People, in a local frame: u runs across the shoulders, v runs from the
// back of the body to the front. Faces show only on people facing down the
// page (a slight cheat on the plan view, as in Lego instructions).
//   S shirt · s shirt shade · h hair · H hair shine · f skin · E eye
//   M mouth · O shouting mouth · k hand · p phone / headphones · L laptop · l screen · m mug
const FACE = [
  '..hhhh..',
  '.ShHhhS.',
  'SShhhhSS',
  'SsEffEsS',
  'SsfMMfsS',
];
const BACK = [
  '.SSSSSS.',
  'SSShhSSS',
  'SShHhhSS',
  'SshhhhsS',
  '..hhhh..',
];
const SLUMP = [ // face down on the desk
  '.SSSSSS.',
  'SSSSSSSS',
  'SsShhSsS',
  'k.hhhh.k',
  '.khHhhk.',
  '..hhhh..',
];
const POSE_ROWS = {
  type: ['..k..k..'],
  laptop: ['..k..k..', '.LLLLLL.', '.llllll.'],
  coffee: ['......mm'],
  stand: [],
};

/** Paint a local sprite at (x, y) facing `dir`. Footprint is w × h, or h × w facing left/right. */
function sprite(P, x, y, dir, rows, pal) {
  const h = rows.length;
  rows.forEach((row, v) => {
    for (let u = 0; u < row.length; u++) {
      const k = row[u];
      if (k === '.' || !pal[k]) continue;
      if (dir === 'down') P(x + u, y + v, pal[k]);
      else if (dir === 'up') P(x + u, y + h - 1 - v, pal[k]);
      else if (dir === 'right') P(x + v, y + u, pal[k]);
      else P(x + h - 1 - v, y + u, pal[k]);
    }
  });
}

const SKINS = ['skin1', 'skin1', 'skin2', 'skin2', 'skin3', 'skin4'];
const HAIRS = ['hairBlack', 'hairBlack', 'hairBrown', 'hairBrown', 'hairBlond', 'hairRed', 'hairGrey'];
const SHIRTS = ['shirtWhite', 'shirtWhite', 'shirtBlue', 'shirtSky', 'shirtSky', 'shirtGrey', 'shirtPink', 'shirtNavy', 'shirtGreen', 'shirtMustard', 'fleeceVest', 'fleeceVest'];

function look(r, over = {}) {
  const skin = pick(SKINS, r());
  const hair = r() < 0.1 ? skin : pick(HAIRS, r());
  const shirt = pick(SHIRTS, r());
  const red = r() < 0.35;
  return {
    S: shirt, s: shade(palette[shirt], 0.78),
    h: hair, H: shade(palette[hair] ?? palette[skin], 1.25),
    f: red ? 'angry' : skin, k: skin,
    E: 'ink', M: red ? 'angry2' : '#5A2A20', O: 'ink',
    p: 'monitor', L: 'monitor', l: 'monitorGlow', m: 'paper',
    ...over,
  };
}

/**
 * One person. pose: type, clutch, slump, phone, headphones, shout, coffee, laptop, stand.
 */
function person(P, x, y, dir, pal, pose = 'stand') {
  if (pose === 'slump') { sprite(P, x, y, dir, SLUMP, pal); return; }
  let rows = (dir === 'down' ? FACE : BACK).map((r) => r);
  if (pose === 'shout' && dir === 'down') rows[4] = 'SsfOOfsS';
  if (dir !== 'down' && dir !== 'up') rows[4] = '..ffff..'; // in profile: the face is the front of the head
  const extra = POSE_ROWS[pose] || POSE_ROWS.type;
  rows = rows.concat(extra);
  if (pose === 'clutch') { // hands on head, elbows into the neighbours
    rows[1] = 'SSkhhkSS';
    rows[2] = 'SkhhhhkS';
  }
  if (pose === 'phone') rows[3] = rows[3].slice(0, 6) + 'kp';
  if (pose === 'headphones') { rows[1] = '.SphhpS.'; rows[2] = 'SpphhppS'; }
  sprite(P, x, y, dir, rows, pal);
  if (pose === 'clutch' && (dir === 'down' || dir === 'up')) { P(x - 1, y + 2, pal.S); P(x + 8, y + 2, pal.S); } // elbows
}

// ------------------------------------------------------------ noise marks

const GLYPHS = {
  '!': ['.r.', '.r.', '.r.', '...', '.r.'],
  '?': ['rr.', '..r', '.r.', '...', '.r.'],
  '*': ['...', 'r.r', '.r.', 'r.r', '...'],
  '@': ['.rr', 'r.r', 'rrr', 'r..', '.rr'],
  '$': ['.rr', 'rr.', '.r.', '.rr', 'rr.'],
  '.': ['...', '...', '...', '...', '.r.'],
};

/** Speech bubble with up to three glyphs, tail at the bottom-left. */
function bubble(P, R, S, x, y, text, colors = ['angry', 'ink', 'noise2']) {
  const w = text.length * 4 + 3, h = 9;
  x = Math.max(1, Math.min(SIZE - w - 1, x));
  R(x + 1, y, w - 2, 1, 'ink'); R(x + 1, y + h - 1, w - 2, 1, 'ink');
  R(x, y + 1, 1, h - 2, 'ink'); R(x + w - 1, y + 1, 1, h - 2, 'ink');
  R(x + 1, y + 1, w - 2, h - 2, 'paper');
  P(x + 2, y + h, 'ink'); P(x + 3, y + h, 'paper'); P(x + 4, y + h - 1, 'paper');
  P(x + 1, y + h + 1, 'ink'); P(x + 2, y + h + 1, 'ink');
  [...text].forEach((ch, i) => S(x + 2 + i * 4, y + 2, GLYPHS[ch], { r: colors[i % colors.length] }));
}

/** Shouting rays fanning out from (cx, cy) in direction (dx, dy). */
function burst(P, cx, cy, dx, dy, c = 'noise') {
  const px = -dy, py = dx;
  for (const s of [-2, -1, 0, 1, 2]) {
    const ox = dx * 3 + px * s * 2, oy = dy * 3 + py * s * 2;
    const len = s === 0 ? 4 : Math.abs(s) === 1 ? 3 : 2;
    for (let t = 0; t < len; t++) P(cx + ox + (dx * 2 + px * s) * t / 2, cy + oy + (dy * 2 + py * s) * t / 2, c);
  }
}

/** Storm cloud with a lightning bolt and rain. */
function gloom(P, S, x, y) {
  S(x, y, [
    '...gggg.....',
    '.ggccccgg...',
    'ccccccccccc.',
    '.dddddddddd.',
    '..y.....w...',
    '...y..w...w.',
    '..y.........',
    '.y....w.....',
  ], { g: 'shirtGrey', c: 'cloud', d: 'cloudDark', y: 'noise', w: 'sweat' });
}

/** The cartoon anger mark. */
function vein(S, x, y) {
  S(x, y, ['rr.rr', 'r...r', '.....', 'r...r', 'rr.rr'], { r: 'angry' });
}

/** A sweat drop. */
function sweat(P, x, y) {
  P(x, y, 'sweat'); P(x, y + 1, 'sweat'); P(x - 1, y + 1, 'sweat'); P(x, y + 2, 'shirtSky');
}

// ------------------------------------------------------------ the drawing

export function drawOfficeFloor(d) {
  const { P, R, Ci, line } = d.at(X0, Y0);
  for (let y = IY0; y <= IY1; y++) for (let x = IX0; x <= IX1; x++) {
    const seam = (x - IX0) % 16 === 0 || (y - IY0) % 16 === 0;
    const worn = x >= AISLE.x + 3 && x < AISLE.x + AISLE.w - 3 && hash(x, y, 801) < 0.35;
    P(x, y, seam ? 'carpet2' : worn ? 'carpet3' : pick(['carpet', 'carpet', 'carpet3', 'carpet2'], hash(x, y, 802)));
  }

  // Walls: glass strip windows outside, then wall, then a dark inner face.
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const ring = Math.min(x, SIZE - 1 - x, y, SIZE - 1 - y);
    if (ring >= WALL) continue;
    const t = x === ring || SIZE - 1 - x === ring ? y : x;
    P(x, y, ring === 0 ? (t % 12 > 1 && t % 12 < 10 ? 'officeGlass' : 'officeWall') : ring === 1 ? 'officeWall' : 'officeWallDark');
  }
  R(AISLE.x + 3, 0, AISLE.w - 6, WALL, 'carpet3'); // north door
  R(AISLE.x + 3, SIZE - WALL, AISLE.w - 6, WALL, 'carpet3'); // south door

  // Benching desks.
  for (let b = 0; b < BENCH.count; b++) {
    const yb = benchY(b);
    for (const sx of SEG) {
      const w = SEATS * SEAT;
      R(sx, yb + 7, w, 12, 'desk');
      R(sx, yb + 7, w, 1, 'deskEdge'); R(sx, yb + 18, w, 1, 'deskEdge');
      R(sx, yb + 12, w, 2, 'officeWallDark'); // the cable tray / privacy rail down the middle
      for (let i = 0; i < SEATS; i++) {
        const x = sx + i * SEAT, id = b * 100 + i + (sx === SEG[1] ? 50 : 0);
        // Chairs.
        R(x + 1, yb, 6, 2, 'chair'); R(x + 2, yb, 4, 1, 'monitor');
        R(x + 1, yb + 24, 6, 2, 'chair'); R(x + 2, yb + 25, 4, 1, 'monitor');
        // Monitors facing each user (screen glow toward them), and a second one jammed in sometimes.
        R(x + 1, yb + 11, 6, 1, 'monitor'); R(x + 1, yb + 10, 6, 1, 'monitorGlow');
        R(x + 1, yb + 14, 6, 1, 'monitor'); R(x + 1, yb + 15, 6, 1, 'monitorGlow');
        if (hash(id, 1, 803) < 0.25) { P(x + 7, yb + 10, 'monitorGlow'); P(x + 7, yb + 11, 'monitor'); }
        // Keyboards with key dots, and a mouse.
        for (const ky of [yb + 8, yb + 16]) {
          R(x + 2, ky, 4, 2, 'keyboard');
          P(x + 3, ky, 'deskEdge'); P(x + 5, ky + 1, 'deskEdge');
        }
        P(x + 7, yb + 9, 'officeWallDark'); P(x, yb + 16, 'officeWallDark');
        // Clutter.
        const c = hash(id, 2, 803);
        if (c < 0.22) { R(x + 6, yb + 8, 2, 2, 'paper'); P(x + 7, yb + 8, 'mugCoffee'); } // mug
        else if (c < 0.4) { R(x, yb + 8, 2, 2, 'paper'); P(x, yb + 9, 'keyboard'); } // paper stack
        else if (c < 0.5) { P(x + 1, yb + 10, 'noise'); P(x + 6, yb + 10, 'shirtPink'); } // sticky notes
        else if (c < 0.56) { P(x + 6, yb + 8, 'shirtGreen'); P(x + 6, yb + 9, 'keyboard'); } // energy drink
        const c2 = hash(id, 3, 803);
        if (c2 < 0.2) { R(x, yb + 16, 2, 2, 'paper'); P(x + 1, yb + 16, 'mugCoffee'); }
        else if (c2 < 0.32) { R(x + 6, yb + 16, 2, 2, 'paper'); }
        else if (c2 < 0.4) { P(x + 6, yb + 15, 'noise'); }
      }
    }
  }

  // Kitchen: one counter, one sink, one coffee machine (empty light on), a microwave, one fridge.
  const K = KITCHEN;
  R(K.x, K.y, K.w, 8, 'counter'); R(K.x, K.y + 7, K.w, 1, 'deskEdge');
  R(K.x + 6, K.y + 1, 9, 5, 'sink'); R(K.x + 7, K.y + 2, 7, 3, 'officeGlass'); P(K.x + 10, K.y + 1, 'keyboard');
  for (const [dx, dy] of [[7, 2], [9, 3], [12, 2]]) P(K.x + dx, K.y + dy, 'mugCoffee'); // dirty mugs in the sink
  R(K.x + 20, K.y, 9, 7, 'monitor'); R(K.x + 22, K.y + 1, 2, 2, 'angry'); R(K.x + 25, K.y + 4, 3, 2, 'officeWallDark');
  Ci(K.x + 24, K.y + 10, 2, 'mugCoffee'); // spilled
  R(K.x + 33, K.y, 8, 6, 'fridge'); R(K.x + 34, K.y + 1, 6, 3, 'officeWallDark'); // microwave
  R(K.x + 45, K.y, 14, 12, 'fridge'); R(K.x + 45, K.y + 11, 14, 1, 'deskEdge');
  for (const [dx, dy, c] of [[47, 3, 'angry'], [50, 6, 'noise'], [55, 4, 'shirtBlue'], [52, 9, 'shirtGreen']]) P(K.x + dx, K.y + dy, c); // magnets
  R(K.x + 54, K.y + 15, 7, 7, 'binGrey'); R(K.x + 55, K.y + 16, 5, 5, 'officeWallDark');
  for (let n = 0; n < 16; n++) { // overflow
    const px = K.x + 51 + Math.floor(hash(n, 1, 804) * 13), py = K.y + 13 + Math.floor(hash(n, 2, 804) * 12);
    P(px, py, n % 4 ? 'paper' : 'mugCoffee');
  }
  R(K.x + 40, K.y + 15, 9, 9, 'boxCardboard'); Ci(K.x + 44, K.y + 19, 3, 'shirtMustard'); P(K.x + 43, K.y + 18, 'angry'); P(K.x + 45, K.y + 20, 'angry'); // empty pizza box

  // Phone booth: one, glass.
  const B = BOOTH;
  R(B.x, B.y, B.w, B.h, 'officeGlass');
  R(B.x + 1, B.y + 1, B.w - 2, B.h - 2, 'carpet3');
  R(B.x + 1, B.y + 1, B.w - 2, 3, 'desk'); R(B.x + 1, B.y + 3, B.w - 2, 1, 'deskEdge');
  R(B.x + 4, B.y + B.h - 1, 9, 1, 'carpet3'); // its door

  // Sales gong on a stand.
  line(GONG.x - GONG.r - 2, GONG.y - GONG.r, GONG.x - GONG.r - 2, GONG.y + GONG.r + 2, 'monitor');
  line(GONG.x + GONG.r + 2, GONG.y - GONG.r, GONG.x + GONG.r + 2, GONG.y + GONG.r + 2, 'monitor');
  line(GONG.x - GONG.r - 2, GONG.y - GONG.r, GONG.x + GONG.r + 2, GONG.y - GONG.r, 'monitor');
  Ci(GONG.x, GONG.y, GONG.r, 'gongDark');
  Ci(GONG.x, GONG.y, GONG.r - 1, 'gong');
  Ci(GONG.x, GONG.y, 2, 'gongDark'); P(GONG.x - 3, GONG.y - 3, 'noise');

  // Ping-pong, an arm's length from the desks.
  R(PING.x, PING.y, PING.w, PING.h, 'paper');
  R(PING.x + 1, PING.y + 1, PING.w - 2, PING.h - 2, 'pingPong');
  R(PING.x + 1, PING.y + Math.floor(PING.h / 2), PING.w - 2, 1, 'paper');
  R(PING.x + Math.floor(PING.w / 2), PING.y - 2, 1, PING.h + 4, 'officeWallDark');

  // Printer, jammed, paper everywhere.
  R(PRINTER.x, PRINTER.y, PRINTER.w, PRINTER.h, 'counter');
  R(PRINTER.x + 2, PRINTER.y + 2, PRINTER.w - 4, 2, 'monitor');
  R(PRINTER.x + PRINTER.w - 3, PRINTER.y + 1, 2, 2, 'angry');
  R(PRINTER.x + 3, PRINTER.y + 4, 5, 3, 'paper'); // a sheet half out, crumpled
  P(PRINTER.x + 5, PRINTER.y + 5, 'keyboard');
  for (let n = 0; n < 22; n++) {
    const px = PRINTER.x + Math.floor(hash(n, 3, 805) * 40), py = PRINTER.y + PRINTER.h + Math.floor(hash(n, 4, 805) * (IY1 - PRINTER.y - PRINTER.h));
    R(px, py, 2, 3, 'paper'); P(px + 1, py + 1, 'keyboard');
  }

  // Delivery boxes nobody has room to unpack.
  const bx = IX1 - 34, by = BOTTOM + 2;
  [[0, 4, 12, 11], [10, 0, 13, 10], [21, 6, 13, 12], [5, 13, 11, 6], [14, 10, 9, 8]].forEach(([dx, dy, w, h], k) => {
    R(bx + dx, by + dy, w, h, k % 2 ? 'boxCardboard2' : 'boxCardboard');
    R(bx + dx, by + dy + Math.floor(h / 2), w, 1, 'deskEdge'); // tape
    P(bx + dx + 2, by + dy + 2, 'ink');
  });

  // Dead pot plants.
  for (const [x, y] of [[IX0 + 3, BENCH.y - 5], [IX1 - 3, BENCH.y - 5], [IX1 - 40, IY1 - 4], [AISLE.x - 4, IY0 + 4]]) {
    Ci(x, y, 3, 'potTerracotta'); Ci(x, y, 2, 'tilledSoil');
    for (const [dx, dy, c] of [[-3, -3, 'plantDead'], [-2, -2, 'plantDead2'], [3, -2, 'plantDead'], [2, -1, 'plantDead2'], [0, 3, 'plantDead'], [1, 4, 'plantDead2'], [4, 2, 'plantDead']]) P(x + dx, y + dy, c);
  }

}

export function drawOfficeLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const K = KITCHEN, B = BOOTH;
  const r = rng(8100);
  const heads = []; // for noise marks: { x, y } top-centre of a face, and pose

  const poses = ['type', 'type', 'type', 'type', 'clutch', 'clutch', 'slump', 'phone', 'headphones', 'headphones', 'shout', 'shout'];
  for (let b = 0; b < BENCH.count; b++) {
    const yb = benchY(b);
    for (const sx of SEG) for (let i = 0; i < SEATS; i++) {
      const x = sx + i * SEAT;
      const top = pick(poses, r());
      person(P, x, yb + 2, 'down', look(r), top);
      heads.push({ x: x + 4, y: yb + 2, face: true, pose: top });
      const bot = pick(poses.filter((p) => p !== 'shout'), r());
      person(P, x, yb + 18, 'up', look(r), bot);
      heads.push({ x: x + 4, y: yb + 22, face: false, pose: bot });
    }
    // People edging sideways through the aisle behind the chairs.
    if (b < BENCH.count - 1) for (let n = 0; n < 3; n++) {
      const x = SEG[n % 2] + 6 + Math.floor(r() * 90);
      person(P, x, yb + 23, r() < 0.5 ? 'left' : 'right', look(r), r() < 0.5 ? 'coffee' : 'stand');
    }
  }

  // Centre aisle: people coming and going, both ways, all at once.
  for (let n = 0; n < 10; n++) {
    const y = BENCH.y + 2 + n * 16 + Math.floor(r() * 6);
    const lane = n % 2;
    person(P, AISLE.x + 1 + lane * 6, y, lane ? 'down' : 'up', look(r), r() < 0.4 ? 'coffee' : r() < 0.5 ? 'phone' : 'stand');
  }
  person(P, AISLE.x + 4, -3, 'down', look(r), 'coffee'); // arriving late, through the north door
  person(P, AISLE.x + 4, IY0 + 3, 'down', look(r), 'phone');

  // The coffee queue, snaking back and forth.
  for (let n = 0; n < 7; n++) person(P, K.x + 1 + n * 7, K.y + 12, 'up', look(r), n === 2 ? 'phone' : 'stand');
  for (let n = 0; n < 6; n++) person(P, K.x + 1 + n * 7, K.y + 22, 'left', look(r), n % 3 === 1 ? 'coffee' : 'stand');
  for (let n = 0; n < 8; n++) person(P, K.x + 1 + n * 7, K.y + 33, 'up', look(r), n === 5 ? 'phone' : 'stand');

  // Phone booth: one call that will not end, and the queue for it.
  person(P, B.x + 4, B.y + 5, 'down', look(r, { f: 'skin1' }), 'phone');
  for (let n = 0; n < 4; n++) person(P, B.x + 4, B.y + B.h + 2 + n * 6, 'up', look(r, { f: 'angry', M: 'angry2' }), n === 3 ? 'coffee' : 'stand');

  // The gong, and whoever just closed a deal.
  person(P, GONG.x + GONG.r + 4, GONG.y - 6, 'left', look(r, { S: 'shirtPink', s: shade(palette.shirtPink, 0.78) }), 'stand');
  for (const [rad, c] of [[11, 'noise'], [15, 'noise2'], [19, 'noise']]) for (let a = 0; a < 48; a++) {
    if (a % 4 === 3) continue;
    const t = (a / 48) * Math.PI * 2;
    const x = Math.round(GONG.x + Math.cos(t) * rad), y = Math.round(GONG.y + Math.sin(t) * rad);
    if (y > IY0 && y < BENCH.y - 1 && x > BOOTH.x + BOOTH.w + 1 && x < AISLE.x + AISLE.w + 2) P(x, y, c);
  }

  // Stand-up huddle: a tight ring, everyone talking at once, the manager in the middle.
  const H = HUDDLE;
  for (let n = 0; n < 12; n++) {
    const t = (n / 12) * Math.PI * 2;
    const cx = H.x + Math.cos(t) * H.rx, cy = H.y + Math.sin(t) * H.ry;
    const horiz = Math.abs(Math.cos(t)) * H.ry > Math.abs(Math.sin(t)) * H.rx;
    const dir = horiz ? (Math.cos(t) > 0 ? 'left' : 'right') : (Math.sin(t) > 0 ? 'up' : 'down');
    const x = Math.round(cx - (horiz ? 2 : 4)), y = Math.round(cy - (horiz ? 4 : 2));
    person(P, x, y, dir, look(r), dir === 'down' ? 'shout' : 'stand');
  }
  person(P, H.x - 4, H.y - 2, 'down', look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'angry', M: 'angry2' }), 'shout');

  // Ping-pong players, and the ball.
  person(P, PING.x - 6, PING.y + 7, 'right', look(r), 'stand');
  person(P, PING.x + PING.w, PING.y + 7, 'left', look(r), 'stand');
  R(PING.x + 9, PING.y + 6, 2, 2, 'paper');
  P(PING.x + 12, PING.y + 6, 'keyboard'); P(PING.x + 14, PING.y + 5, 'keyboard');

  // Waiting for the printer.
  for (let n = 0; n < 4; n++) person(P, PRINTER.x + PRINTER.w + 3 + n * 6, PRINTER.y + 1, 'left', look(r, n === 0 ? { f: 'angry', M: 'angry2' } : {}), n === 3 ? 'coffee' : 'stand');

  // Overflow: people on the floor with laptops, two rows of them.
  for (let x = IX0 + 44; x <= IX1 - 44; x += 9) {
    if (x > AISLE.x - 9 && x < AISLE.x + AISLE.w) continue;
    person(P, x, IY1 - 7, 'up', look(r), 'laptop');
    if (x > IX0 + 60) person(P, x + 3, BOTTOM + 1, 'down', look(r), r() < 0.6 ? 'laptop' : 'clutch');
  }

  // ---- noise
  const chosen = [];
  const choose = (n, salt, ok) => {
    const out = [];
    for (let t = 0; out.length < n && t < 4000; t++) {
      const m = heads[Math.floor(hash(t, salt, 806) * heads.length)];
      if (!ok(m) || chosen.some((c) => Math.abs(c.x - m.x) < 14 && Math.abs(c.y - m.y) < 14)) continue;
      chosen.push(m); out.push(m);
    }
    return out;
  };

  // Storm clouds over the slumped and the head-clutchers.
  for (const m of choose(12, 1, (m) => m.pose === 'slump' || m.pose === 'clutch')) {
    if (m.face) gloom(P, S, m.x - 6, m.y - 9);
    else gloom(P, S, m.x - 6, m.y + 1);
  }
  // Speech bubbles from the shouters.
  const lines = ['!!', '@*!', '?!', '$*!', '!', '...'];
  for (const [n, m] of choose(10, 2, (m) => m.face && m.pose === 'shout').entries()) bubble(P, R, S, m.x + 2, m.y - 12, lines[n % lines.length]);
  // Shouting rays, anger marks and sweat on everyone else.
  for (const m of choose(26, 3, (m) => m.face)) burst(P, m.x, m.y + 4, 0, 1, hash(m.x, m.y, 807) < 0.5 ? 'noise' : 'noise2');
  for (const m of choose(18, 4, () => true)) vein(S, m.x + 2, m.face ? m.y - 3 : m.y - 1);
  for (const m of choose(40, 5, () => true)) sweat(P, m.x - 4, m.face ? m.y - 1 : m.y - 2);

  // Bubbles from the huddle, the gong and the booth queue.
  bubble(P, R, S, H.x + 2, H.y - 16, '!!');
  bubble(P, R, S, GONG.x + GONG.r + 2, IY0 + 1, '$$$', ['shirtGreen', 'shirtGreen', 'shirtGreen']);
  bubble(P, R, S, B.x + B.w + 1, B.y + 22, '?!');
  burst(P, B.x + 8, B.y + 8, 0, 1, 'noise2');
}
