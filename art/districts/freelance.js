// District: the freelance grind, a 2 × 2 group of city blocks on the left
// edge of the map, west of the farm. One small room, roof off, wood floor,
// and paper everywhere: drifts of it across the floor, towers of it on the
// desk, bankers boxes of receipts along the wall, a heap of bills inside
// the door.
//
// It is a team of one. The same person (mustard hoodie, messy hair) turns up
// four times: typing at a desk buried in paper at 3:47 AM, on the phone to a
// client who wants it ASAP, running in a hamster wheel that powers the
// laptop, and asleep in bed with the laptop still open on the blanket. A hat
// rack holds every job title. The cat is on the keyboard. The door plaque
// says ME, INC.
//
// Two halves, so the layer stack stays honest:
//   drawFreelanceFloor(d) → city-blocks (room, furniture, paper, fixtures)
//   drawFreelanceLife(d)  → city-life   (the four of them, cat, bubbles, gloom)
// Both draw in a local frame: (0, 0) is the room's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { person, sprite, gloom, sweat, vein, sign, text, FACE } from './figures.js';

/** Which city blocks the room covers (block indices, like FARM_AREA). */
export const FREELANCE = { bx: 0, by: 4, blocks: 2 };
const X0 = FREELANCE.bx * CITY.block + CITY.street; // 14
const Y0 = FREELANCE.by * CITY.block + CITY.street; // 350
const SIZE = FREELANCE.blocks * CITY.block - CITY.street; // 154

/** The room on the page, inclusive. */
export const FREELANCE_BOX = { x0: X0, y0: Y0, x1: X0 + SIZE - 1, y1: Y0 + SIZE - 1 };

const WALL = 3;
const I0 = WALL, I1 = SIZE - 1 - WALL; // interior 3..150

// Furniture, in the local frame.
const CORK = { x: 26, y: 3, w: 84, h: 7 }; // corkboard on the north wall
const DESK = { x: 30, y: 27, w: 74, h: 14 }; // the main desk, y 27..40
const RET = { x: 104, y: 27, w: 14, h: 42 }; // its return, down the right
const SEAT = { x: 62, y: 18 }; // the person at the desk, facing down
const RACK = { x: 14, y: 16 }; // hat rack (pole centre)
const BOXES = { x: 4, y: 34 }; // bankers boxes down the west wall
const BED = { x: 6, y: 108, w: 34, h: 40 }; // mattress on the floor
const WHEEL = { x: 120, y: 92, w: 20, h: 40 }; // hamster wheel, axle along x
const DOOR = { x: 66, w: 16 }; // south door, x 66..81
const BILLS = { x: 60, y: 128, w: 30, h: 18 }; // heap inside the door
const PHONE = { x: 76, y: 82 }; // the one pacing with the phone
const INVOICE = { x: 44, y: 62 }; // a big unpaid invoice on the floor

// Where floor paper does not drift (under furniture).
const SOLID = [
  [BED.x - 1, BED.y - 1, BED.w + 2, BED.h + 2],
  [WHEEL.x - 4, WHEEL.y - 2, WHEEL.w + 8, WHEEL.h + 4],
  [DESK.x, DESK.y, DESK.w, DESK.h], [RET.x, RET.y, RET.w, RET.h],
  [BOXES.x, BOXES.y, 16, 66],
  [PHONE.x - 3, PHONE.y - 3, 14, 13], // a little clearing where they pace
];
const inSolid = (x, y, pad = 0) => SOLID.some(([sx, sy, w, h]) => x >= sx - pad && x < sx + w + pad && y >= sy - pad && y < sy + h + pad);

/** The one employee: same look every time. */
const ME = {
  S: 'shirtMustard', s: shade(palette.shirtMustard, 0.78),
  h: 'hairBrown', H: shade(palette.hairBrown, 1.25),
  f: 'skin2', k: 'skin2', E: 'ink', M: '#5A2A20', O: 'ink',
  p: 'monitor', L: 'monitor', l: 'monitorGlow', m: 'mugCoffee',
};

// ------------------------------------------------------------ small things

/** A loose sheet of paper, 3 × 4 or 4 × 3, with a line or two of text. */
function sheet(P, R, x, y, r) {
  const tall = r() < 0.5, c = r() < 0.7 ? 'paper' : 'newspaper';
  const w = tall ? 3 : 4, h = tall ? 4 : 3;
  R(x, y, w, h, c);
  if (r() < 0.7) R(x, y + 1, w - 1, 1, 'inkLine');
  if (r() < 0.15) P(x + w - 1, y + h - 1, 'angry'); // stamped red: OVERDUE
}

/** A crumpled ball of paper. */
function ball(P, x, y) {
  P(x, y, 'paper'); P(x + 1, y, 'newspaper'); P(x, y + 1, 'deskEdge'); P(x + 1, y + 1, 'paper');
}

/** A tower of paper seen from above: offset sheets, a clip, a shadow to the south-east. */
function tower(P, R, x, y, w, h, r) {
  R(x + 2, y + 2, w, h, 'floorSeam');
  for (let n = 0; n < 3; n++) {
    const dx = r.int(3) - 1, dy = r.int(3) - 1;
    R(x + dx, y + dy, w, h, n % 2 ? 'newspaper' : 'deskEdge');
  }
  R(x, y, w, h, 'paper');
  for (let j = 1; j < h - 1; j += 2) R(x + 1, y + j, w - 2 - r.int(2), 1, 'inkLine');
  P(x + 1, y, 'ink'); P(x + 2, y, 'ink'); // binder clip
}

/** A bankers box of records, lid on, with a label. */
function bankersBox(R, S, x, y, label, open, r) {
  R(x, y, 14, 10, 'boxCardboard2');
  R(x, y, 13, 9, 'boxCardboard');
  if (open) { // lid off, paper bursting out
    R(x + 1, y + 1, 11, 7, 'boxCardboard2');
    for (let n = 0; n < 6; n++) R(x + 1 + r.int(9), y + r.int(6), 3, 3, n % 2 ? 'paper' : 'newspaper');
  } else {
    R(x, y + 8, 13, 1, 'boxCardboard2');
    R(x + 1, y + 2, 11, 6, 'paper');
    text(S, x + 1 + Math.floor((11 - (label.length * 4 - 1)) / 2), y + 2, label, 'ink');
  }
}

/** A ramen cup from above. */
function ramen(P, Ci, x, y) {
  Ci(x, y, 2, 'paper'); P(x, y, 'ramen'); P(x - 1, y, 'ramen'); P(x, y - 1, 'ramen'); P(x + 1, y + 1, 'angry');
}

/** A coffee mug from above, with its handle. */
function mug(P, x, y) {
  P(x, y, 'paper'); P(x + 1, y, 'paper'); P(x, y + 1, 'paper'); P(x + 1, y + 1, 'mugCoffee');
  P(x + 2, y + 1, 'paper');
}

// ------------------------------------------------------------ the floor

export function drawFreelanceFloor(d) {
  const { P, R, Ci, S, line } = d.at(X0, Y0);
  const r = rng(7301);

  // Wood floor: boards running east-west, staggered seams.
  for (let y = I0; y <= I1; y++) for (let x = I0; x <= I1; x++) {
    const board = Math.floor((y - I0) / 5);
    const seam = (y - I0) % 5 === 4 || (x + board * 23) % 37 === 0;
    P(x, y, seam ? 'floorSeam' : pick(['floorWood', 'floorWood', 'floorWood2', 'floorWood3'], hash(x >> 2, y, 7302)));
  }

  // Walls: brick, with two windows on the west wall and the door to the south.
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const ring = Math.min(x, SIZE - 1 - x, y, SIZE - 1 - y);
    if (ring >= WALL) continue;
    const t = x === ring || SIZE - 1 - x === ring ? y : x;
    P(x, y, ring === 2 ? 'officeWallDark' : t % 4 === 0 ? 'brickMortar' : ring === 0 ? 'brick2' : 'brick');
  }
  for (const wy of [16, 64]) R(0, wy, 2, 14, 'officeGlass'); // west windows (blinds down)
  for (const wy of [16, 64]) for (let j = 0; j < 14; j += 2) P(1, wy + j, 'officeWall');
  R(SIZE - 2, 40, 2, 14, 'officeGlass'); // east window
  R(DOOR.x, SIZE - WALL, DOOR.w, WALL, 'floorWood3'); // south door, open
  line(DOOR.x + DOOR.w, SIZE - WALL - 1, DOOR.x + DOOR.w + 9, SIZE - WALL - 10, 'boxCardboard2'); // the door, swung in
  line(DOOR.x + DOOR.w, SIZE - WALL - 2, DOOR.x + DOOR.w + 8, SIZE - WALL - 10, 'crateDark');

  // ---- Paper drifts over the whole floor, thickest around the desk.
  for (let n = 0, placed = 0; placed < 380 && n < 6000; n++) {
    let x, y;
    if (r() < 0.55) { // around the desk
      x = DESK.x + DESK.w / 2 + (r() + r() + r() - 1.5) * 70;
      y = DESK.y + DESK.h + (r() + r() + r() - 1.5) * 55;
    } else { x = I0 + r() * (I1 - I0); y = I0 + r() * (I1 - I0); }
    x = Math.round(x); y = Math.round(y);
    if (x < I0 || y < I0 || x > I1 - 4 || y > I1 - 4 || inSolid(x, y, 2)) continue;
    // A trodden path: the line from the door to the desk chair is thinner.
    if (Math.abs(x - (DOOR.x + DOOR.w / 2)) < 6 && y > DESK.y + DESK.h && r() < 0.7) continue;
    if (r() < 0.12) ball(P, x, y); else sheet(P, R, x, y, r);
    placed++;
  }

  // Towers of paper on the floor.
  for (const [x, y, w, h] of [[24, 48, 8, 10], [36, 86, 7, 9], [96, 74, 8, 10], [22, 70, 7, 8], [100, 108, 7, 9], [48, 104, 8, 9]]) tower(P, R, x, y, w, h, r);

  // ---- Corkboard on the north wall: invoices, sticky notes and red string.
  R(CORK.x, CORK.y, CORK.w, CORK.h, 'cork2');
  R(CORK.x + 1, CORK.y, CORK.w - 2, CORK.h - 1, 'cork');
  const pins = [];
  for (let x = CORK.x + 2; x < CORK.x + CORK.w - 4; x += 5 + r.int(3)) {
    const y = CORK.y + r.int(3);
    if (r() < 0.4) { R(x, y, 4, 4, 'paper'); R(x, y + 1, 3, 1, 'inkLine'); P(x + 3, y + 3, 'angry'); }
    else R(x, y, 3, 3, pick(['stickyYellow', 'stickyYellow', 'stickyPink', 'stickyBlue', 'stickyGreen'], r()));
    pins.push([x + 1, y + 1]);
  }
  for (let i = 0; i + 2 < pins.length; i += 2) line(pins[i][0], pins[i][1], pins[i + 2][0], pins[i + 2][1], 'redString');
  for (const [x, y] of pins) P(x, y, 'angry');
  // Sticky notes that fell off.
  for (let n = 0; n < 9; n++) R(CORK.x + r.int(CORK.w), CORK.y + 8 + r.int(5), 3, 3, pick(['stickyYellow', 'stickyPink', 'stickyBlue'], r()));

  // ---- The desk, buried.
  const D = DESK;
  R(D.x, D.y, D.w, D.h, 'desk'); R(RET.x, RET.y, RET.w, RET.h, 'desk');
  R(D.x, D.y + D.h - 1, D.w, 1, 'deskEdge'); R(RET.x + RET.w - 1, RET.y, 1, RET.h, 'deskEdge');
  R(RET.x, RET.y + RET.h - 1, RET.w, 1, 'deskEdge'); R(D.x, D.y, 1, D.h, 'deskEdge');
  // Chair, behind the person (who faces down at the screens).
  R(SEAT.x, SEAT.y - 3, 8, 3, 'chair'); R(SEAT.x + 1, SEAT.y - 3, 6, 1, 'monitor');
  // Three monitors and a laptop, glow toward the chair.
  for (const [x, w] of [[SEAT.x - 18, 14], [SEAT.x - 3, 14], [SEAT.x + 12, 14]]) {
    R(x, D.y + 3, w, 1, 'monitorGlow'); R(x, D.y + 4, w, 2, 'monitor'); R(x + w / 2 - 1, D.y + 6, 2, 2, 'monitor');
  }
  R(SEAT.x + 1, D.y + 1, 6, 2, 'keyboard'); P(SEAT.x + 2, D.y + 1, 'deskEdge'); P(SEAT.x + 5, D.y + 2, 'deskEdge');
  // Paper on every other inch of desk.
  for (let n = 0; n < 70; n++) {
    const onRet = r() < 0.4;
    const x = onRet ? RET.x + 1 + r.int(RET.w - 4) : D.x + 1 + r.int(D.w - 4);
    const y = onRet ? RET.y + 10 + r.int(RET.h - 13) : D.y + 8 + r.int(D.h - 10);
    sheet(P, R, x, y, r);
  }
  for (const [x, y] of [[D.x + 3, D.y + 2], [D.x + 58, D.y + 6], [RET.x + 3, RET.y + 22]]) tower(P, R, x, y, 7, 8, r);
  for (const [x, y] of [[D.x + 4, D.y + 11], [D.x + 23, D.y + 1], [D.x + 52, D.y + 2], [RET.x + 9, RET.y + 13], [D.x + 70, D.y + 10]]) mug(P, x, y);
  ramen(P, Ci, D.x + 14, D.y + 11); ramen(P, Ci, RET.x + 4, RET.y + 36);
  // Printer on the return, still printing.
  R(RET.x + 2, RET.y + 1, 10, 8, 'fridge'); R(RET.x + 3, RET.y + 2, 8, 2, 'officeWallDark');
  R(RET.x + 4, RET.y + 5, 6, 4, 'paper'); P(RET.x + 10, RET.y + 7, 'shirtGreen');
  // Desk clock: 3:47 AM.
  R(RET.x - 15, D.y + 1, 15, 7, 'ledBlack'); text(S, RET.x - 14, D.y + 2, '3:47', 'angry');

  // ---- Hat rack: every job title, on a pole.
  Ci(RACK.x, RACK.y, 5, 'floorSeam');
  const hats = [
    [-6, -3, 'noise', 'shirtMustard'], // hard hat
    [3, -6, 'ink', 'monitor'], // top hat (CEO)
    [6, 3, 'shirtBlue', 'shirtNavy'], // ball cap (sales)
    [-3, 6, 'paper', 'deskEdge'], // chef's hat
    [-7, 5, 'angry', 'angry2'], // beret (design)
  ];
  for (const [dx, dy, top, brim] of hats) { Ci(RACK.x + dx, RACK.y + dy, 3, brim); Ci(RACK.x + dx, RACK.y + dy, 1, top); }
  Ci(RACK.x, RACK.y, 1, 'steelDark');

  // ---- Bankers boxes down the west wall: years of receipts.
  const labels = ['TAX', '19', '20', 'REC', 'TAX', '???'];
  labels.forEach((l, i) => bankersBox(R, S, BOXES.x, BOXES.y + i * 11, l, i === 3 || i === 5, r));

  // ---- Bed: a mattress on the floor, unmade.
  const B = BED;
  R(B.x + 1, B.y + 1, B.w, B.h, 'floorSeam');
  R(B.x, B.y, B.w, B.h, 'mattress');
  R(B.x + 3, B.y + 2, B.w - 6, 7, 'paper'); R(B.x + 3, B.y + 8, B.w - 6, 1, 'deskEdge'); // pillow
  for (let y = B.y + 14; y < B.y + B.h - 1; y++) for (let x = B.x; x < B.x + B.w - 2; x++) {
    P(x, y, ((x + y) >> 2) % 3 === 0 ? 'blanket2' : 'blanket');
  }
  R(B.x + B.w - 6, B.y + B.h - 8, 6, 9, 'blanket2'); // corner dragged off
  // Pizza boxes stacked by the bed.
  for (let n = 0; n < 3; n++) R(B.x + B.w + 4 + n, B.y + 22 - n * 2, 14, 14, n % 2 ? 'boxCardboard2' : 'boxCardboard');
  R(B.x + B.w + 6, B.y + 20, 2, 2, 'angry'); // grease

  // ---- Hamster wheel, seen from above: two rims, rungs along the axle.
  const W = WHEEL;
  R(W.x - 4, W.y + W.h / 2 - 1, W.w + 8, 3, 'steelDark'); // the axle stand
  R(W.x - 2, W.y, 2, W.h, 'steelDark'); R(W.x + W.w, W.y, 2, W.h, 'steelDark'); // rims
  for (let n = 0; n < 16; n++) {
    const y = Math.round(W.y + W.h / 2 + Math.sin((n / 16) * Math.PI * 2) * (W.h / 2 - 1));
    R(W.x, y, W.w, 1, 'steel');
  }
  // Generator box and the cord to the desk.
  R(W.x + W.w + 2, W.y + W.h / 2 - 4, 6, 8, 'barrel'); P(W.x + W.w + 4, W.y + W.h / 2 - 2, 'noise'); P(W.x + W.w + 5, W.y + W.h / 2 - 1, 'noise'); P(W.x + W.w + 4, W.y + W.h / 2, 'noise');
  let [cx, cy] = [W.x + W.w + 5, W.y - 1];
  for (const [tx, ty] of [[W.x + W.w + 5, RET.y + RET.h + 6], [RET.x + 8, RET.y + RET.h + 6], [RET.x + 8, RET.y + RET.h]]) {
    line(cx, cy, tx, ty, 'ink'); [cx, cy] = [tx, ty];
  }

  // ---- Bills heaped inside the door, under the mail slot.
  const M = BILLS;
  for (let n = 0; n < 34; n++) {
    const u = r() * r();
    const x = Math.round(M.x + M.w / 2 + (r() - 0.5) * M.w * (1 - u * 0.4));
    const y = Math.round(M.y + M.h - 2 - u * M.h);
    R(x, y, 4, 3, n % 3 ? 'paper' : 'newspaper'); P(x + 3, y, n % 2 ? 'angry' : 'shirtBlue');
  }

  // ---- A big unpaid invoice on the floor.
  const inv = sign(R, S, INVOICE.x, INVOICE.y, ['INVOICE', 'NET 120', 'UNPAID'], { edge: 'deskEdge' });
  R(inv.x + 1, inv.y + 13, inv.w - 2, 7, 'paper');
  text(S, inv.x + 4, inv.y + 14, 'UNPAID', 'angry');
  R(inv.x + 2, inv.y + 13, inv.w - 4, 1, 'angry');

  // Door plaque.
  sign(R, S, DOOR.x + DOOR.w + 12, SIZE - 12, ['ME, INC.'], { bg: 'brass', edge: 'gongDark' });
}

// ------------------------------------------------------------ life

/** The cat: orange, loafing, 7 × 5, tail curled. */
const CAT = [
  '.o...o.',
  'ooooooo',
  'oeoooeo',
  '.ooooo.',
  '..oO.oO',
];

export function drawFreelanceLife(d) {
  const { P, R, S } = d.at(X0, Y0);

  // At the desk, typing, a cloud overhead.
  person(P, SEAT.x, SEAT.y, 'down', { ...ME, f: 'angry', M: 'angry2' }, 'type');
  gloom(P, S, SEAT.x - 2, SEAT.y - 13);
  sweat(P, SEAT.x - 2, SEAT.y + 1);

  // The cat, on the keyboard.
  S(SEAT.x - 1, DESK.y - 1, CAT, { o: 'hairRed', O: 'hairBlond', e: 'ink' });

  // In the wheel, running (facing up the page), sweating.
  const W = WHEEL;
  person(P, W.x + 6, W.y + W.h / 2 - 3, 'up', ME, 'stand');
  for (const y of [W.y + W.h / 2 - 5, W.y + W.h / 2 + 4]) R(W.x, y, W.w, 1, 'steel'); // the rungs above them
  sweat(P, W.x + 4, W.y + W.h / 2 - 4); sweat(P, W.x + 16, W.y + W.h / 2 - 2);
  for (const [x, y] of [[W.x + 3, W.y + W.h / 2 + 6], [W.x + 15, W.y + W.h / 2 + 8]]) { P(x, y, 'noise'); P(x + 1, y + 1, 'noise'); }

  // On the phone, pacing, with the client's voice coming out of it.
  person(P, PHONE.x, PHONE.y, 'down', { ...ME, f: 'angry', M: 'angry2' }, 'phone');
  vein(S, PHONE.x - 6, PHONE.y - 3);
  const b = sign(R, S, PHONE.x + 12, PHONE.y - 19, ['1 SMALL', 'CHANGE'], { fg: 'ink' });
  P(b.x + 1, b.y + b.h, 'ink'); P(b.x, b.y + b.h + 1, 'ink'); P(b.x + 2, b.y + b.h - 1, 'paper');
  const b2 = sign(R, S, PHONE.x - 26, PHONE.y + 9, ['ASAP!'], { fg: 'angry' });
  P(b2.x + b2.w, b2.y + 1, 'ink'); P(b2.x + b2.w + 1, b2.y, 'ink');

  // Asleep in bed, laptop still open on the blanket.
  const B = BED;
  const hx = B.x + 13, hy = B.y + 4;
  sprite(P, hx, hy, 'down', FACE, { ...ME, E: shade(palette.skin2, 0.75), M: shade(palette.skin2, 0.85) });
  R(hx - 2, hy + 5, 12, 2, 'blanket2'); // blanket pulled up to the chin
  R(B.x + 10, B.y + 17, 12, 8, 'monitor'); R(B.x + 11, B.y + 18, 10, 6, 'monitorGlow');
  R(B.x + 12, B.y + 19, 6, 1, 'monitor'); R(B.x + 12, B.y + 21, 8, 1, 'monitor');
  text(S, hx + 10, hy - 3, 'Z', 'cloud'); text(S, hx + 14, hy - 8, 'Z', 'cloud');
  text(S, hx + 19, hy - 12, 'Z', 'cloudDark');
}
