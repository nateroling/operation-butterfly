// District: the breadlines, filling the 3 × 3 group of city blocks in the
// top-left corner of the map. A fenced concrete lot with a brick soup
// kitchen along its top edge. The streets between those blocks are built
// over, like the open-plan office's.
//
// Everyone in the line used to work in the office across town: half of them
// are still carrying their desk in a cardboard box. The queue snakes through
// airport-style belt barriers, out the gate and down the street. Ten serving
// windows, one open, staffed by the robots that took the jobs. Now serving 3;
// the newest arrival holds ticket 4812. The priority lane is empty except for
// one man in a fleece vest.
//
// Two halves, so the layer stack stays honest:
//   drawBreadlinesFloor(d) → city-blocks (lot, fence, kitchen, barriers, fixtures)
//   drawBreadlinesLife(d)  → city-life   (people, robots, fire, steam, signs, gloom)
// Both draw in a local frame: (0, 0) is the lot's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { person, sprite, bubble, burst, gloom, vein, sweat, sign, text, SKINS, HAIRS } from './figures.js';

/** Which city blocks the lot covers (block indices, like FARM_AREA). */
export const BREADLINES = { bx: 0, by: 0, blocks: 3 };
const X0 = BREADLINES.bx * CITY.block + CITY.street; // 14
const Y0 = BREADLINES.by * CITY.block + CITY.street; // 14
const SIZE = BREADLINES.blocks * CITY.block - CITY.street; // 238

/** The lot on the page, inclusive. */
export const BREADLINES_BOX = { x0: X0, y0: Y0, x1: X0 + SIZE - 1, y1: Y0 + SIZE - 1 };

// The soup kitchen: brick walls 3 px, across the top of the lot.
const KITCHEN = { y1: 49, wall: 3 }; // y 0..49, front wall y 47..49
const COUNTER = { x: 50, y: 37, h: 7 }; // serving counter, x 50..234

// The switchback queue: LANES lanes of LW px, alternately up (to the
// counter, backs to us) and down (faces to us). Lane 0 ends at the one
// open window; the last lane starts at the south gate.
const LANES = 11, LW = 12;
const Q = { x: 54, top: 58, bottom: 226 }; // lanes x 54..185
const laneX = (k) => Q.x + k * LW;
const SLOT = 8; // one person per 8 px of queue
const PRIORITY = { x: 190, w: 12 }; // the empty priority lane, x 190..201
const GATE = { x0: 176, x1: 203 }; // the south gate
const POTTY = { x: 206, y: 58 };
const DUMPSTER = { x: 207, y: 186, w: 27, h: 18 };
const BARRELS = [{ x: 25, y: 160 }, { x: 24, y: 206 }];
const BENCH = { x: 6, y: 66, w: 8, h: 34 };

// Cardboard signs held up in the line: [lines, lane, slot].
const CARDS = [
  [['WILL CODE', '4 SOUP'], 2, 5], [['EX-VP', 'OF AI'], 5, 13], [['10 YRS', 'EXP'], 8, 7],
  [['LAID OFF', 'BY BOT'], 1, 16], [['HIRE ME'], 9, 15], [['SPOT 4', 'SALE $40'], 3, 10],
  [['OPEN TO', 'WORK'], 7, 2], [['PROMPT', 'ENGINEER'], 4, 19],
];
const CARD_HEADS = CARDS.map(([, k, i]) => [k, i]);

// ------------------------------------------------------------ helpers

const SHIRTS = ['shirtWhite', 'shirtWhite', 'shirtBlue', 'shirtSky', 'shirtGrey', 'shirtGrey', 'shirtNavy', 'shirtNavy', 'shirtPink', 'shirtGreen', 'shirtMustard', 'fleeceVest'];

/** A breadline face: mostly resigned rather than furious, still in office clothes. */
function look(r, over = {}) {
  const skin = pick(SKINS, r());
  const hair = r() < 0.12 ? skin : pick(HAIRS, r());
  const shirt = pick(SHIRTS, r());
  const red = r() < 0.15;
  return {
    S: shirt, s: shade(palette[shirt], 0.78),
    h: hair, H: shade(palette[hair] ?? palette[skin], 1.25),
    f: red ? 'angry' : skin, k: skin,
    E: 'ink', M: red ? 'angry2' : '#5A2A20', O: 'ink',
    p: 'monitor', L: 'monitor', l: 'monitorGlow', m: 'mugCoffee',
    B: 'boxCardboard', g: 'plantDead', P: 'paper', d: 'monitor',
    w: 'steel', b: 'bread', t: 'paper',
    ...over,
  };
}

/** Extra rows each pose adds in front of the body (see POSE_ROWS in figures.js). */
const POSE_LEN = { box: 3, bowl: 2, bread: 2, ticket: 1, laptop: 3, coffee: 1, stand: 0, type: 1, clutch: 1, phone: 1, headphones: 1, shout: 1 };

/**
 * A person standing in a SLOT px queue slot whose top is `sy`, facing `dir`
 * ('up' or 'down'), so that the body sits at the front of the slot and
 * whatever they carry sits ahead of them.
 */
function queuer(P, x, sy, dir, pal, pose) {
  const h = 5 + (POSE_LEN[pose] ?? 1);
  person(P, x, dir === 'up' ? sy + SLOT - h : sy, dir, pal, pose);
}

/** A robot, from above: boxy head, cyan visor, arms. Faces 'down' or 'up'. */
const ROBOT = [
  '.aaaaaa.',
  'aAAAAAAa',
  'aAvvvvAa',
  'aAAAAAAa',
  'k.aaaa.k',
];
function robot(P, x, y, dir = 'down', extra = []) {
  sprite(P, x, y, dir, ROBOT.concat(extra), { a: 'robotDark', A: 'robot', v: 'visor', k: 'robotLight', s: 'steel', o: 'soup', b: 'bread', r: 'angry' });
  P(x + 4, dir === 'down' ? y - 1 : y + 5 + extra.length, 'angry'); // antenna light
}

/** A pigeon, 3 × 2. */
function pigeon(P, x, y, flip) {
  P(x + (flip ? 2 : 0), y, 'pigeonHead');
  P(x + 1, y, 'pigeon'); P(x + (flip ? 0 : 2), y, 'pigeon');
  P(x + 1, y + 1, 'pigeon'); P(x + (flip ? 0 : 2), y + 1, 'smoke');
}

// ------------------------------------------------------------ the floor

export function drawBreadlinesFloor(d) {
  const { P, R, Ci, El, S, line } = d.at(X0, Y0);

  // Concrete lot, cracked, with weeds and puddles.
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const slab = x % 40 === 0 || y % 40 === 0;
    P(x, y, slab ? 'lot2' : pick(['lot', 'lot', 'lot2', 'lot3'], hash(x, y, 901)));
  }
  const cr = rng(9020);
  for (let n = 0; n < 26; n++) { // cracks: short random walks
    let x = cr.int(SIZE), y = 50 + cr.int(SIZE - 50);
    const len = 6 + cr.int(18);
    let dx = cr() < 0.5 ? 1 : -1, dy = cr() < 0.5 ? 1 : -1;
    for (let t = 0; t < len; t++) {
      P(x, y, 'lotCrack');
      if (t % 5 === 4 && cr() < 0.5) P(x + 1, y - 1, 'weed');
      if (cr() < 0.5) x += dx; else y += dy;
      if (cr() < 0.15) dx = -dx;
    }
  }
  for (const [x, y, rx, ry] of [[30, 128, 9, 4], [120, 233, 12, 3], [214, 142, 7, 4], [44, 232, 6, 3], [150, 54, 10, 2]]) {
    El(x, y, rx, ry, 'puddle');
    P(x - rx + 3, y - 1, 'puddleGlint'); P(x - rx + 4, y - 1, 'puddleGlint'); P(x + 2, y + 1, 'puddleGlint');
  }

  // Chain-link fence round the lot (the kitchen forms the top side).
  for (let y = KITCHEN.y1 - 2; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const ring = Math.min(x, SIZE - 1 - x, SIZE - 1 - y);
    if (ring > 1) continue;
    const t = x === ring || SIZE - 1 - x === ring ? y : x;
    if (y >= SIZE - 2 && x >= GATE.x0 && x <= GATE.x1) continue; // the south gate
    P(x, y, t % 16 === 0 ? 'fencePost' : ring === 0 ? ((t >> 1) % 2 ? 'fence' : 'fencePost') : ((t >> 1) % 2 ? 'fencePost' : 'fence'));
  }
  R(GATE.x0 - 2, SIZE - 3, 2, 3, 'fencePost'); R(GATE.x1 + 1, SIZE - 3, 2, 3, 'fencePost');
  // The gate itself, swung open against the fence.
  line(GATE.x1 + 2, SIZE - 3, GATE.x1 + 14, SIZE - 9, 'fence');
  line(GATE.x1 + 2, SIZE - 4, GATE.x1 + 14, SIZE - 10, 'fencePost');

  // ---- The soup kitchen.
  R(0, 0, SIZE, KITCHEN.y1 + 1, 'kitchenTile');
  for (let y = 3; y < KITCHEN.y1 - 2; y++) for (let x = 3; x < SIZE - 3; x++) {
    if (((x >> 2) + (y >> 2)) % 2) P(x, y, 'kitchenTile2');
  }
  for (let y = 0; y <= KITCHEN.y1; y++) for (let x = 0; x < SIZE; x++) {
    const ring = Math.min(x, SIZE - 1 - x, y, KITCHEN.y1 - y);
    if (ring >= KITCHEN.wall) continue;
    const course = Math.floor((x === ring || SIZE - 1 - x === ring ? y : x) / 1);
    P(x, y, ring === 2 ? 'brick2' : (course + ring) % 4 === 0 ? 'brickMortar' : 'brick');
  }
  R(3, KITCHEN.y1 - 2, 18, 3, 'kitchenTile2'); // side door for the lucky ones, out to the west yard

  // Bread racks, west end: crates, all empty but one.
  for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
    const x = 5 + i * 14, y = 5 + j * 10;
    R(x, y, 12, 8, 'crate'); R(x + 1, y + 1, 10, 6, 'crateDark');
    for (let s = 2; s < 7; s += 2) R(x + 1, y + s, 10, 1, 'crate');
    if (i === 1 && j === 1) { R(x + 2, y + 2, 7, 4, 'bread'); R(x + 2, y + 2, 7, 1, 'breadCrust'); R(x + 4, y + 3, 1, 2, 'breadCrust'); R(x + 7, y + 3, 1, 2, 'breadCrust'); }
    else if (hash(i, j, 903) < 0.6) P(x + 3 + Math.floor(hash(i, j, 904) * 6), y + 3 + Math.floor(hash(j, i, 904) * 3), 'breadCrust'); // crumbs
  }

  // Stoves and giant pots along the back wall.
  for (let n = 0; n < 4; n++) {
    const x = 60 + n * 26;
    R(x, 3, 22, 14, 'steelDark'); R(x + 1, 4, 20, 12, 'monitor');
    Ci(x + 11, 10, 8, 'steel'); Ci(x + 11, 10, 6, n === 3 ? 'steelDark' : 'soup');
    if (n !== 3) { Ci(x + 11, 10, 3, 'soup2'); P(x + 9, 8, 'kitchenTile'); }
    else { P(x + 10, 10, 'soup2'); P(x + 12, 11, 'soup2'); } // scraped dry
  }
  // Prep table with one onion and a lot of water.
  R(60, 21, 46, 7, 'steel'); R(60, 27, 46, 1, 'steelDark');
  for (let n = 0; n < 6; n++) { R(63 + n * 7, 22, 4, 4, 'officeGlass'); P(64 + n * 7, 22, 'paper'); } // water jugs
  Ci(104, 24, 1, 'shirtPink'); P(104, 23, 'weed');

  // Chalkboard menu.
  const mb = sign(d.at(X0, Y0).R, S, 166, 4, ['TODAY:', 'BROTH', 'TMRW:', 'TBD'], { bg: 'chalkboard', fg: 'paper', edge: 'boxCardboard2' });
  void mb;
  // Bin of empty soup cans.
  R(200, 5, 30, 28, 'binGrey'); R(201, 6, 28, 26, 'officeWallDark');
  for (let n = 0; n < 34; n++) Ci(203 + Math.floor(hash(n, 1, 905) * 24), 8 + Math.floor(hash(n, 2, 905) * 22), 1, n % 3 ? 'steel' : 'angry');

  // The serving counter, with ten windows: one open, the rest shuttered.
  R(COUNTER.x, COUNTER.y, SIZE - 3 - COUNTER.x, COUNTER.h, 'steel');
  R(COUNTER.x, COUNTER.y + COUNTER.h - 1, SIZE - 3 - COUNTER.x, 1, 'steelDark');
  for (let k = 0; k < 10; k++) {
    const x = laneX(k) + (k ? 0 : 0);
    if (k === 0) { // the open one: a tray slot and a ladle drip
      R(x + 2, COUNTER.y + 2, 8, 3, 'steelDark'); P(x + 4, COUNTER.y + 3, 'soup');
      continue;
    }
    R(x, COUNTER.y, 12, COUNTER.h, 'steelDark');
    for (let s = 1; s < COUNTER.h; s += 2) R(x + 1, COUNTER.y + s, 10, 1, 'robotDark');
  }
  sign(d.at(X0, Y0).R, S, laneX(2) + 6, COUNTER.y - 1, ['CLOSED'], { bg: 'angry', fg: 'paper', edge: 'angry2' });
  sign(d.at(X0, Y0).R, S, laneX(6) + 6, COUNTER.y - 1, ['CLOSED'], { bg: 'angry', fg: 'paper', edge: 'angry2' });
  // The priority window: open, polished, nobody there.
  R(PRIORITY.x, COUNTER.y, PRIORITY.w, COUNTER.h, 'brass'); R(PRIORITY.x + 2, COUNTER.y + 2, 8, 3, 'paper');
  // "Now serving" board over the open window.
  sign(d.at(X0, Y0).R, S, 8, 26, ['NOW SERVING', '3'], { bg: 'monitor', fg: 'angry', edge: 'robotDark' });
  // Front wall, broken by the counter openings.
  R(COUNTER.x, KITCHEN.y1 - 2, SIZE - 3 - COUNTER.x, 3, 'brick2');
  R(laneX(0) + 1, KITCHEN.y1 - 2, LW - 2, 3, 'lot'); // the one way through
  R(PRIORITY.x + 1, KITCHEN.y1 - 2, PRIORITY.w - 2, 3, 'lot');

  // ---- Queue barriers: belts between posts, switching back at the ends.
  const post = (x, y, c = 'beltPost', top = 'keyboard') => { R(x - 1, y - 1, 3, 3, c); P(x, y, top); };
  for (let k = 0; k <= LANES; k++) {
    const x = laneX(k) - 1;
    let y0 = Q.top - 6, y1 = Q.bottom;
    if (k > 0 && k < LANES) { if ((k - 1) % 2 === 0) y1 -= LW + 2; else y0 += LW + 4; } // switchback gaps
    if (k === LANES) y1 = Q.bottom - LW - 2; // leave room to come in from the gate
    R(x, y0, 1, y1 - y0 + 1, 'belt');
    for (let y = y0; y <= y1; y += 17) post(x, y);
    post(x, y1);
  }
  // A belt across the bottom of the lanes, and across the top except at the window.
  R(laneX(0) - 1, Q.bottom + 1, LANES * LW - 10, 1, 'belt');
  // Priority lane: brass posts, red velvet rope, a tidy little carpet.
  R(PRIORITY.x + 2, KITCHEN.y1 + 1, PRIORITY.w - 4, SIZE - KITCHEN.y1 - 3, 'velvet');
  for (let y = KITCHEN.y1 + 2; y < SIZE - 2; y += 4) R(PRIORITY.x + 3, y, PRIORITY.w - 6, 1, shade(palette.velvet, 1.2));
  for (const x of [PRIORITY.x, PRIORITY.x + PRIORITY.w - 1]) {
    for (let y = KITCHEN.y1 + 4; y < SIZE - 4; y += 14) {
      line(x, y, x, y + 14, 'velvet');
      post(x, y, 'brass', 'paper');
    }
  }

  // ---- West yard.
  // A bench, slept on.
  R(BENCH.x, BENCH.y, BENCH.w, BENCH.h, 'boxCardboard2');
  for (let y = BENCH.y + 1; y < BENCH.y + BENCH.h; y += 3) R(BENCH.x, y, BENCH.w, 1, 'plantDead2');
  // A shopping cart of someone's office chair, monitor and plant.
  const ct = { x: 30, y: 74 };
  R(ct.x, ct.y, 13, 18, 'steelDark'); R(ct.x + 1, ct.y + 1, 11, 16, 'officeWallDark');
  for (let y = ct.y + 2; y < ct.y + 17; y += 3) R(ct.x + 1, y, 11, 1, 'steelDark');
  R(ct.x + 2, ct.y + 2, 7, 5, 'monitor'); R(ct.x + 3, ct.y + 3, 5, 3, 'monitorGlow');
  R(ct.x + 3, ct.y + 9, 6, 6, 'chair');
  Ci(ct.x + 10, ct.y + 13, 2, 'potTerracotta'); P(ct.x + 10, ct.y + 10, 'plantDead'); P(ct.x + 11, ct.y + 9, 'plantDead2');
  R(ct.x + 4, ct.y + 18, 5, 1, 'steelDark');
  // Burning barrels.
  for (const b of BARRELS) { Ci(b.x, b.y, 5, 'barrel'); Ci(b.x, b.y, 4, 'monitor'); }
  // Litter: flyers and dropped badges.
  for (let n = 0; n < 40; n++) {
    const x = 4 + Math.floor(hash(n, 1, 906) * 46), y = 54 + Math.floor(hash(n, 2, 906) * 180);
    if (n % 5 === 0) { P(x, y, 'shirtBlue'); P(x, y - 1, 'paper'); P(x, y - 2, 'shirtGrey'); } // a lanyard
    else { R(x, y, 2, 2, 'paper'); P(x + 1, y + 1, 'keyboard'); }
  }

  // ---- East yard: porta-potties and a dumpster.
  for (let n = 0; n < 2; n++) {
    const x = POTTY.x + n * 15;
    R(x, POTTY.y, 13, 16, 'pottyDark'); R(x + 1, POTTY.y + 1, 11, 14, 'potty');
    R(x + 3, POTTY.y + 3, 7, 7, 'pottyRoof'); P(x + 6, POTTY.y + 6, 'officeWallDark');
    R(x + 2, POTTY.y + 13, 9, 2, 'pottyDark');
    R(x + 9, POTTY.y + 12, 2, 1, n ? 'shirtGreen' : 'angry'); // occupied / vacant (the vacant one is out of paper)
  }
  const Dm = DUMPSTER;
  R(Dm.x, Dm.y, Dm.w, Dm.h, 'dumpsterDark'); R(Dm.x + 1, Dm.y + 1, Dm.w - 2, Dm.h - 2, 'monitor');
  R(Dm.x, Dm.y - 6, Dm.w, 6, 'dumpster'); R(Dm.x, Dm.y - 1, Dm.w, 1, 'dumpsterDark'); // lid flung open
  for (let n = 0; n < 20; n++) {
    const x = Dm.x + 2 + Math.floor(hash(n, 1, 907) * (Dm.w - 4)), y = Dm.y + 2 + Math.floor(hash(n, 2, 907) * (Dm.h - 4));
    P(x, y, pick(['paper', 'boxCardboard', 'keyboard', 'monitorGlow', 'breadCrust'], hash(n, 3, 907)));
  }
}

// ------------------------------------------------------------ the life

export function drawBreadlinesLife(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  const r = rng(9100);
  const heads = []; // { x, y, face, pose } for the noise marks

  // ---- The queue.
  const poses = ['stand', 'stand', 'stand', 'box', 'box', 'box', 'phone', 'clutch', 'coffee', 'laptop', 'headphones', 'ticket'];
  const slots = Math.floor((Q.bottom - Q.top) / SLOT); // per lane
  for (let k = 0; k < LANES; k++) {
    const up = k % 2 === 0, x = laneX(k) + 2;
    for (let i = 0; i < slots; i++) {
      if (k > 0 && hash(k, i, 910) < 0.04) continue; // a gap where someone gave up
      const sy = Q.top + i * SLOT;
      let pose = pick(poses, r());
      if (!up && r() < 0.1) pose = 'shout';
      if (pose === 'laptop' && up) pose = 'stand';
      const pal = look(r);
      queuer(P, x, sy, up ? 'up' : 'down', pal, pose);
      heads.push({ x: x + 4, y: up ? sy + SLOT - 2 : sy, face: !up, pose });
      if (!up && pose !== 'shout' && r() < 0.15) { P(x + 2, sy + 4, 'sweat'); P(x + 2, sy + 5, 'sweat'); } // a tear
    }
    // In the switchback turns, someone sideways.
    if (k < LANES - 1) {
      const ty = up ? Q.bottom - 10 : Q.top - 4;
      person(P, laneX(k) + 7, ty, up ? 'left' : 'right', look(r), 'box');
    }
  }
  // Lane 0 runs on up to the counter: the one person being served, with a bowl.
  person(P, laneX(0) + 2, KITCHEN.y1 - 3, 'up', look(r), 'bowl');
  person(P, laneX(0) + 2, KITCHEN.y1 + 5, 'up', look(r), 'stand');

  // The tail: from the last lane, out the gate and down the street.
  const tl = laneX(LANES - 1) + 2;
  person(P, tl, Q.bottom + 2, 'up', look(r), 'box');
  person(P, tl + 4, SIZE - 6, 'left', look(r), 'box');
  for (let n = 0; n < 12; n++) {
    const x = tl + 12 + n * 9;
    person(P, x, SIZE + 4, 'left', look(r), n % 3 === 0 ? 'box' : n % 4 === 1 ? 'phone' : 'stand');
  }
  // Ticket dispenser on the gate post, and the newest number.
  R(GATE.x0 - 6, SIZE - 8, 4, 6, 'angry'); P(GATE.x0 - 5, SIZE - 6, 'paper');
  sign(R, S, tl + 12 + 11 * 9 - 8, SIZE + 13, ['NO 4812'], { bg: 'paper', fg: 'ink' });
  sign(R, S, tl + 12 + 11 * 9 + 13, SIZE + 1, ['END OF', 'LINE'], { bg: 'noise', fg: 'ink' });

  // ---- Kitchen staff: robots.
  robot(P, laneX(0) + 2, COUNTER.y - 9, 'down', ['.ksso...', '...o....']); // ladling
  robot(P, 60 + 2 * 26 + 7, 19, 'up', ['...k....', '...s....']); // stirring
  robot(P, 60 + 3 * 26 + 7, 19, 'up'); // staring into the empty pot
  robot(P, 46, 9, 'left', ['k.......']); // counting the last loaf
  robot(P, PRIORITY.x + 2, COUNTER.y - 9, 'down', ['.kssk...']); // polishing the priority window
  robot(P, 140, 26, 'down');
  // Steam from the pots that still have soup.
  for (let n = 0; n < 3; n++) for (let t = 0; t < 7; t++) {
    const x = 60 + n * 26 + 11 + Math.round(Math.sin(t * 1.3 + n) * 2), y = 8 - t * 2;
    if (y > 2) P(x, y, 'paper');
  }
  bubble(P, R, S, 60 + 3 * 26 + 2, 10, '...', ['ink', 'ink', 'ink'], SIZE);

  // ---- The priority lane: one man in a fleece vest, coffee in hand.
  person(P, PRIORITY.x + 2, 112, 'up', look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78) }), 'coffee');
  sign(R, S, PRIORITY.x - 1, SIZE - 14, ['VIP'], { bg: 'brass', fg: 'ink' });
  bubble(P, R, S, PRIORITY.x - 4, 98, '$$$', ['shirtGreen', 'shirtGreen', 'shirtGreen'], SIZE);

  // ---- West yard.
  // The ones who got soup, round the burning barrels.
  for (const [bi, b] of BARRELS.entries()) {
    for (let n = 0; n < 7; n++) {
      const t = (n / 7) * Math.PI * 2 + bi;
      const cx = b.x + Math.cos(t) * 12, cy = b.y + Math.sin(t) * 11;
      const horiz = Math.abs(Math.cos(t)) * 11 > Math.abs(Math.sin(t)) * 12;
      const dir = horiz ? (Math.cos(t) > 0 ? 'left' : 'right') : (Math.sin(t) > 0 ? 'up' : 'down');
      person(P, Math.round(cx - (horiz ? 3 : 4)), Math.round(cy - (horiz ? 4 : 3)), dir, look(r), n % 2 ? 'bowl' : 'stand');
    }
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i * i + j * j <= 10) P(b.x + i, b.y + j, hash(i, j, 920 + bi) < 0.4 ? 'noise' : 'fire');
    for (let t = 0; t < 12; t++) P(b.x + Math.round(Math.sin(t * 0.8) * 2) + (t >> 2), b.y - 6 - t, t % 3 ? 'smoke' : 'shirtGrey');
  }
  // Leaving by the side door with a bowl.
  person(P, 8, KITCHEN.y1 + 2, 'down', look(r), 'bowl');
  // Asleep on the bench under a newspaper; shoes sticking out.
  R(BENCH.x, BENCH.y + 3, BENCH.w, 22, 'newspaper');
  for (let y = BENCH.y + 5; y < BENCH.y + 24; y += 2) R(BENCH.x + 1, y, BENCH.w - 2 - (y % 4 ? 2 : 0), 1, 'keyboard');
  R(BENCH.x + 1, BENCH.y + 8, 3, 3, 'shirtGrey'); // a photo
  R(BENCH.x + 1, BENCH.y + 25, 6, 3, 'pants'); R(BENCH.x + 1, BENCH.y + 28, 2, 2, 'ink'); R(BENCH.x + 5, BENCH.y + 28, 2, 2, 'ink');
  person(P, BENCH.x, BENCH.y - 4, 'down', look(r, { f: 'skin2' }), 'stand');
  P(BENCH.x + 11, BENCH.y - 6, 'paper'); P(BENCH.x + 13, BENCH.y - 8, 'paper'); P(BENCH.x + 14, BENCH.y - 10, 'paper'); // z z z
  // Pigeons fighting over a crumb.
  R(30, 110, 2, 1, 'breadCrust');
  for (const [x, y, f] of [[25, 108, 0], [33, 109, 1], [29, 105, 0], [31, 113, 1], [36, 104, 1], [22, 114, 0]]) pigeon(P, x, y, f);
  P(29, 103, 'smoke'); P(34, 106, 'smoke'); // feathers

  // ---- East yard.
  for (let n = 0; n < 6; n++) person(P, POTTY.x + 4 + (n % 2) * 13, POTTY.y + 18 + Math.floor(n / 2) * 8, 'up', look(r, n === 0 ? { f: 'angry', M: 'angry2' } : {}), n === 3 ? 'box' : 'stand');
  burst(P, POTTY.x + 6, POTTY.y + 8, 0, -1, 'noise2');
  // Somebody's legs sticking out of the dumpster.
  const Dm = DUMPSTER;
  R(Dm.x + 9, Dm.y + Dm.h - 8, 3, 9, 'pants'); R(Dm.x + 14, Dm.y + Dm.h - 8, 3, 9, 'pants');
  R(Dm.x + 9, Dm.y + Dm.h + 1, 3, 2, 'ink'); R(Dm.x + 14, Dm.y + Dm.h + 1, 3, 2, 'ink');
  bubble(P, R, S, Dm.x + 2, Dm.y - 18, '!?', ['angry', 'ink'], SIZE);
  // Sign at the potties.
  sign(R, S, POTTY.x - 2, POTTY.y + 44, ['WAIT', '9 HR'], { bg: 'noise', fg: 'ink' });

  // ---- Noise: less shouting than the office. Mostly weather.
  const chosen = CARD_HEADS.map(([k, i]) => ({ x: laneX(k) + 6, y: Q.top + i * SLOT - 6 }));
  const choose = (n, salt, ok) => {
    const out = [];
    for (let t = 0; out.length < n && t < 4000; t++) {
      const m = heads[Math.floor(hash(t, salt, 930) * heads.length)];
      if (!ok(m) || chosen.some((c) => Math.abs(c.x - m.x) < 22 && Math.abs(c.y - m.y) < 16)) continue;
      chosen.push(m); out.push(m);
    }
    return out;
  };
  for (const m of choose(14, 1, () => true)) gloom(P, S, m.x - 6, m.face ? m.y - 9 : m.y - 8);
  const lines = ['...', '?', '...', '$*!', '..?', '!'];
  for (const [n, m] of choose(9, 2, (m) => m.face).entries()) bubble(P, R, S, m.x + 2, m.y - 12, lines[n % lines.length], m.pose === 'shout' ? ['angry', 'ink', 'noise2'] : ['ink', 'ink', 'ink'], SIZE);
  for (const m of choose(6, 3, (m) => m.face && m.pose === 'shout')) burst(P, m.x, m.y + 4, 0, 1, 'noise2');
  for (const m of choose(6, 4, () => true)) vein(S, m.x + 2, m.face ? m.y - 3 : m.y - 1);
  for (const m of choose(30, 5, () => true)) sweat(P, m.x - 4, m.face ? m.y - 1 : m.y - 2);
  // ---- Cardboard signs held up in the line.
  for (const [lines, k, i] of CARDS) {
    const w = Math.max(...lines.map((l) => l.length)) * 4 + 3;
    const x = Math.max(Q.x - 4, Math.min(PRIORITY.x - w, laneX(k) + 6 - Math.floor(w / 2)));
    sign(R, S, x, Q.top + i * SLOT - lines.length * 6 - 1, lines, { bg: 'boxCardboard', fg: 'ink', edge: 'boxCardboard2' });
  }

  void text; void Ci;
}
