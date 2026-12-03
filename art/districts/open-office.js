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
import { CITY } from '../geometry.js';
import { hash, pick, rng } from '../lib/rng.js';

/** Which city blocks the office covers (block indices, like FARM_AREA). */
export const OPEN_OFFICE = { bx: 7, by: 10, blocks: 3 };

const X0 = OPEN_OFFICE.bx * CITY.block + CITY.street; // 301
const Y0 = OPEN_OFFICE.by * CITY.block + CITY.street; // 427
const SIZE = OPEN_OFFICE.blocks * CITY.block - CITY.street; // 119
const X1 = X0 + SIZE - 1; // 419
const Y1 = Y0 + SIZE - 1; // 545

/** The building box, inclusive. */
export const OFFICE_BOX = { x0: X0, y0: Y0, x1: X1, y1: Y1 };

// Interior (inside the 2 px wall).
const IX0 = X0 + 2, IY0 = Y0 + 2, IX1 = X1 - 2, IY1 = Y1 - 2;

// Benching desks: rows of back-to-back desks, split by one centre aisle.
//   yb+0 chairs · yb+1..2 people · yb+3..8 desk · yb+9..10 people · yb+11 chairs · yb+12..13 aisle
const BENCH = { y: IY0 + 20, pitch: 14, count: 6, seat: 4, seats: 13 };
const SEGMENTS = [IX0 + 3, IX0 + 59]; // left half starts x 306, right half x 362
const DOOR = { x: SEGMENTS[0] + BENCH.seats * BENCH.seat, w: 4 }; // lines up with the centre aisle
const benchY = (b) => BENCH.y + b * BENCH.pitch;
const BOTTOM = benchY(BENCH.count); // first row below the last bench

// Top strip fixtures.
const KITCHEN = { x: IX0, y: IY0, w: 32 };
const BOOTH = { x: IX0 + 35, y: IY0, w: 8, h: 10 };
const GONG = { x: IX0 + 62, y: IY0 + 7, r: 3 };
const HUDDLE = { x: IX0 + 81, y: IY0 + 10, r: 7 };
const PING = { x: IX0 + 93, y: IY0 + 3, w: 19, h: 11 };
const PRINTER = { x: IX0 + 5, y: BOTTOM + 3, w: 6, h: 5 };

// ---------------------------------------------------------------- floor

export function drawOfficeFloor({ P, R, Ci, line }) {
  // Carpet tiles: a speckled grey-blue, with faint seams every 8 px.
  for (let y = IY0; y <= IY1; y++) for (let x = IX0; x <= IX1; x++) {
    const seam = (x - IX0) % 8 === 0 || (y - IY0) % 8 === 0;
    P(x, y, seam ? 'carpet2' : pick(['carpet', 'carpet', 'carpet3', 'carpet2'], hash(x, y, 701)));
  }

  // Walls, with strip windows on the outer face.
  for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
    const ring = Math.min(x - X0, X1 - x, y - Y0, Y1 - y);
    if (ring > 1) continue;
    const t = x - X0 === ring || X1 - x === ring ? y : x; // position along the wall
    P(x, y, ring === 0 ? (t % 6 > 0 && t % 6 < 4 ? 'officeGlass' : 'officeWall') : 'officeWallDark');
  }
  // Doors: north and south, both onto the centre aisle.
  R(DOOR.x, Y0, DOOR.w, 2, 'carpet3');
  R(DOOR.x, Y1 - 1, DOOR.w, 2, 'carpet3');

  // Benching desks.
  for (let b = 0; b < BENCH.count; b++) {
    const yb = benchY(b);
    for (const sx of SEGMENTS) {
      const w = BENCH.seats * BENCH.seat;
      R(sx, yb + 3, w, 6, 'desk');
      R(sx, yb + 3, w, 1, 'deskEdge');
      R(sx, yb + 8, w, 1, 'deskEdge');
      for (let i = 0; i < BENCH.seats; i++) {
        const x = sx + i * BENCH.seat;
        // Monitors back to back down the middle.
        R(x, yb + 5, 3, 1, 'monitor');
        R(x + 1, yb + 6, 3, 1, 'monitor');
        // Keyboards, and clutter: mugs, paper, a second monitor squeezed in.
        R(x + 1, yb + 4, 2, 1, 'keyboard');
        R(x + 1, yb + 7, 2, 1, 'keyboard');
        const c = hash(b, i + (sx > SEGMENTS[0] ? 50 : 0), 702);
        if (c < 0.25) P(x + 3, yb + 4, 'mugCoffee');
        else if (c < 0.45) P(x, yb + 4, 'paper');
        if (hash(b, i, 703) < 0.2) P(x, yb + 7, 'mugCoffee');
        else if (hash(b, i, 704) < 0.25) P(x + 3, yb + 7, 'paper');
        // Chair backs, touching the next row's chair backs across a 2 px aisle.
        R(x + 1, yb, 2, 1, 'chair');
        R(x + 1, yb + 11, 2, 1, 'chair');
      }
    }
  }

  // Kitchen: one counter, one sink, one coffee machine (empty light on), one fridge, one bin.
  R(KITCHEN.x, KITCHEN.y, KITCHEN.w, 4, 'counter');
  R(KITCHEN.x, KITCHEN.y + 3, KITCHEN.w, 1, 'deskEdge');
  R(KITCHEN.x + 4, KITCHEN.y + 1, 4, 2, 'sink');
  R(KITCHEN.x + 13, KITCHEN.y, 4, 3, 'monitor');
  P(KITCHEN.x + 14, KITCHEN.y + 1, 'angry');
  P(KITCHEN.x + 15, KITCHEN.y + 2, 'mugCoffee');
  R(KITCHEN.x + 21, KITCHEN.y, 6, 6, 'fridge');
  R(KITCHEN.x + 21, KITCHEN.y + 5, 6, 1, 'deskEdge');
  R(KITCHEN.x + 29, KITCHEN.y + 6, 3, 3, 'binGrey');
  // The bin overflows.
  for (let k = 0; k < 9; k++) P(KITCHEN.x + 27 + Math.floor(hash(k, 1, 705) * 7), KITCHEN.y + 5 + Math.floor(hash(k, 2, 705) * 6), 'paper');
  P(KITCHEN.x + 30, KITCHEN.y + 5, 'mugCoffee');

  // Phone booth: one, glass.
  const B = BOOTH;
  R(B.x, B.y, B.w, B.h, 'officeGlass');
  R(B.x + 1, B.y + 1, B.w - 2, B.h - 2, 'carpet3');
  R(B.x + 1, B.y + 1, B.w - 2, 1, 'desk');
  R(B.x + B.w - 1, B.y + 2, 1, 4, 'carpet3'); // its door, facing the queue

  // Sales gong on a stand.
  Ci(GONG.x, GONG.y, GONG.r, 'gongDark');
  Ci(GONG.x, GONG.y, GONG.r - 1, 'gong');
  P(GONG.x, GONG.y, 'gongDark');
  line(GONG.x - GONG.r - 1, GONG.y + GONG.r + 1, GONG.x + GONG.r + 1, GONG.y + GONG.r + 1, 'monitor');

  // Ping-pong, right next to the desks.
  R(PING.x, PING.y, PING.w, PING.h, 'paper');
  R(PING.x + 1, PING.y + 1, PING.w - 2, PING.h - 2, 'pingPong');
  R(PING.x + 1, PING.y + Math.floor(PING.h / 2), PING.w - 2, 1, 'paper');
  R(PING.x + Math.floor(PING.w / 2), PING.y - 1, 1, PING.h + 2, 'officeWallDark'); // the net

  // Printer, jammed, paper everywhere.
  R(PRINTER.x, PRINTER.y, PRINTER.w, PRINTER.h, 'counter');
  R(PRINTER.x + 1, PRINTER.y + 1, PRINTER.w - 2, 1, 'monitor');
  P(PRINTER.x + PRINTER.w - 1, PRINTER.y, 'angry');
  for (let k = 0; k < 16; k++) {
    const px = PRINTER.x + PRINTER.w + Math.floor(hash(k, 3, 706) * 14);
    const py = BOTTOM + 1 + Math.floor(hash(k, 4, 706) * (IY1 - BOTTOM - 1));
    P(px, py, 'paper');
  }

  // A pile of delivery boxes nobody has room to unpack.
  const bx = IX1 - 16, by = BOTTOM + 2;
  [[0, 2, 6, 6], [5, 0, 6, 5], [10, 3, 6, 6], [3, 5, 5, 4]].forEach(([dx, dy, w, h], k) => {
    R(bx + dx, by + dy, w, h, k % 2 ? 'boxCardboard2' : 'boxCardboard');
    R(bx + dx, by + dy + Math.floor(h / 2), w, 1, 'deskEdge'); // tape
  });

  // Dead pot plants.
  for (const [x, y] of [[IX0 + 1, BENCH.y - 3], [IX1 - 1, BENCH.y - 3], [IX1 - 21, IY1 - 2]]) {
    Ci(x, y, 1, 'potTerracotta');
    P(x - 1, y - 1, 'plantDead'); P(x + 1, y - 2, 'plantDead2'); P(x, y + 1, 'plantDead'); P(x + 2, y, 'plantDead2');
  }
}

// ---------------------------------------------------------------- life

const SKINS = ['skin1', 'skin1', 'skin2', 'skin2', 'skin3', 'skin4'];
const HAIRS = ['hairBlack', 'hairBlack', 'hairBrown', 'hairBrown', 'hairBlond', 'hairRed', 'hairGrey'];
const SHIRTS = ['shirtWhite', 'shirtWhite', 'shirtBlue', 'shirtSky', 'shirtSky', 'shirtGrey', 'shirtPink', 'shirtNavy', 'shirtGreen', 'shirtMustard', 'fleeceVest', 'fleeceVest'];

/** Seeded look for one person. */
function look(r) {
  const skin = pick(SKINS, r());
  return {
    skin,
    hair: r() < 0.1 ? skin : pick(HAIRS, r()), // a few bald heads
    shirt: pick(SHIRTS, r()),
    face: r() < 0.3 ? 'angry' : skin, // red-faced
  };
}

/**
 * One person seen from above: shoulders 4 px wide, head 2 × 2.
 * (x, y) is the top-left of their 4 × 2 footprint (2 × 4 when facing left or right).
 * Local u runs across the shoulders (0..3); v is depth: 0 back, 1 front, 2 hands.
 */
function person(P, x, y, dir, who, pose = 'stand') {
  const put = (u, v, c) => {
    if (dir === 'down') P(x + u, y + v, c);
    else if (dir === 'up') P(x + u, y + 1 - v, c);
    else if (dir === 'right') P(x + v, y + u, c);
    else P(x + 1 - v, y + u, c);
  };
  const { skin, hair, shirt, face } = who;
  put(0, 0, shirt); put(3, 0, shirt); put(0, 1, shirt); put(3, 1, shirt);
  if (pose === 'slump') {
    // Head down on the desk, arms around it.
    put(1, 0, shirt); put(2, 0, shirt);
    put(1, 1, hair); put(2, 1, hair);
    put(1, 2, hair); put(2, 2, hair); put(0, 2, skin); put(3, 2, skin);
    return;
  }
  put(1, 0, hair); put(2, 0, hair);
  put(1, 1, face); put(2, 1, face);
  if (pose === 'type') { put(1, 2, skin); put(2, 2, skin); }
  else if (pose === 'clutch') { put(1, 0, skin); put(2, 0, skin); put(-1, 0, shirt); put(4, 0, shirt); } // hands on head, elbows into the neighbours
  else if (pose === 'phone') { put(3, 1, skin); put(1, 2, skin); }
  else if (pose === 'headphones') { put(0, 1, 'monitor'); put(3, 1, 'monitor'); put(1, 2, skin); put(2, 2, skin); }
  else if (pose === 'coffee') { put(3, 2, 'paper'); }
  else if (pose === 'laptop') { put(1, 2, 'monitor'); put(2, 2, 'monitor'); }
}

/** Shouting: three short rays, pointing away from the mouth in direction (dx, dy). */
function burst(P, cx, cy, dx, dy, c = 'noise') {
  const px = -dy, py = dx; // perpendicular
  for (const s of [-1, 0, 1]) {
    const ox = dx * 2 + px * s * 2, oy = dy * 2 + py * s * 2;
    P(cx + ox, cy + oy, c);
    P(cx + ox + dx + px * s, cy + oy + dy + py * s, c);
  }
}

/** Speech bubble, 7 × 6 with a tail at the bottom-left; '!' or a grawlix. */
function bubble(P, R, x, y, kind) {
  R(x + 1, y, 5, 1, 'ink'); R(x + 1, y + 5, 5, 1, 'ink'); R(x, y + 1, 1, 4, 'ink'); R(x + 6, y + 1, 1, 4, 'ink');
  R(x + 1, y + 1, 5, 4, 'paper');
  P(x + 1, y + 6, 'ink'); P(x, y + 7, 'ink');
  if (kind === '!') { P(x + 3, y + 1, 'angry'); P(x + 3, y + 2, 'angry'); P(x + 3, y + 4, 'angry'); }
  else if (kind === '!!') { for (const dx of [2, 4]) { P(x + dx, y + 1, 'angry'); P(x + dx, y + 2, 'angry'); P(x + dx, y + 4, 'angry'); } }
  else { P(x + 2, y + 2, 'angry'); P(x + 3, y + 3, 'ink'); P(x + 4, y + 2, 'noise2'); P(x + 2, y + 3, 'ink'); P(x + 4, y + 3, 'angry'); }
}

/** A little storm cloud over someone's head. */
function gloom(P, R, x, y) {
  R(x + 1, y, 3, 1, 'cloud'); R(x, y + 1, 6, 1, 'cloud'); R(x + 1, y + 2, 4, 1, 'cloudDark');
  P(x + 4, y, 'cloud');
  P(x + 2, y + 3, 'noise'); P(x + 3, y + 4, 'noise'); // lightning
  P(x + 5, y + 3, 'sweat');
}

export function drawOfficeLife({ P, R }) {
  const r = rng(7100);
  const marks = []; // [x, y, dir] heads that get noise / bubbles / clouds later

  // Every desk seat is taken.
  const poses = ['type', 'type', 'type', 'type', 'clutch', 'slump', 'phone', 'headphones', 'headphones'];
  for (let b = 0; b < BENCH.count; b++) {
    const yb = benchY(b);
    for (const sx of SEGMENTS) {
      for (let i = 0; i < BENCH.seats; i++) {
        const x = sx + i * BENCH.seat;
        for (const dir of ['down', 'up']) {
          const pose = pick(poses, r());
          const y = dir === 'down' ? yb + 1 : yb + 9;
          person(P, x, y, dir, look(r), pose);
          marks.push({ x, y, dir, pose });
        }
      }
    }
    // People squeezing through the 2 px aisle behind the chairs.
    if (b < BENCH.count - 1) {
      for (let k = 0; k < 3; k++) {
        const x = SEGMENTS[k % 2] + 4 + Math.floor(r() * 44);
        person(P, x, yb + 12, r() < 0.5 ? 'left' : 'right', look(r), r() < 0.5 ? 'coffee' : 'stand');
      }
    }
  }

  // Centre aisle: a trickle of people heading for the doors.
  for (const y of [BENCH.y + 4, BENCH.y + 23, BENCH.y + 38, BENCH.y + 60, BENCH.y + 75]) {
    person(P, DOOR.x, y, r() < 0.5 ? 'down' : 'up', look(r), r() < 0.4 ? 'coffee' : 'stand');
  }
  person(P, DOOR.x, Y0 - 2, 'down', look(r), 'coffee'); // arriving late
  person(P, DOOR.x, Y0 + 2, 'down', look(r), 'stand');

  // The coffee queue.
  const k = KITCHEN;
  const queue = [];
  for (let x = k.x + 13; x >= k.x; x -= 4) queue.push([x, k.y + 4, 'up']);
  for (let x = k.x; x <= k.x + 24; x += 4) queue.push([x, k.y + 8, 'left']);
  for (let x = k.x + 26; x >= k.x + 2; x -= 4) queue.push([x, k.y + 14, 'up']);
  queue.forEach(([x, y, dir], n) => person(P, x, y, dir, look(r), dir === 'up' && n % 3 === 0 ? 'phone' : 'stand'));

  // The phone booth: one person on a call that will not end, and a queue.
  const B = BOOTH;
  person(P, B.x + 2, B.y + 3, 'up', { ...look(r), face: 'skin1' }, 'phone');
  for (let n = 0; n < 4; n++) person(P, B.x + B.w + 1 + n * 3, B.y + 2, 'left', { ...look(r), face: 'angry' }, n === 3 ? 'coffee' : 'stand');

  // The gong, and whoever just closed a deal.
  person(P, GONG.x + GONG.r + 2, GONG.y - 2, 'left', { ...look(r), shirt: 'shirtPink', face: 'angry' }, 'stand');
  for (const rad of [5, 7]) for (let a = 0; a < 24; a++) {
    if (a % 3 === 2) continue;
    const t = (a / 24) * Math.PI * 2;
    const x = Math.round(GONG.x + Math.cos(t) * rad), y = Math.round(GONG.y + Math.sin(t) * rad);
    if (y >= IY0 && y < BENCH.y) P(x, y, rad === 5 ? 'noise' : 'noise2');
  }

  // Stand-up huddle: a ring of people, everyone talking at once.
  const H = HUDDLE;
  for (let n = 0; n < 10; n++) {
    const t = (n / 10) * Math.PI * 2;
    const cx = H.x + Math.cos(t) * (H.r + 2), cy = H.y + Math.sin(t) * H.r;
    const dir = Math.abs(Math.cos(t)) > Math.abs(Math.sin(t)) ? (Math.cos(t) > 0 ? 'left' : 'right') : (Math.sin(t) > 0 ? 'up' : 'down');
    const horiz = dir === 'left' || dir === 'right';
    const x = Math.round(cx - (horiz ? 1 : 2)), y = Math.round(cy - (horiz ? 2 : 1));
    if (y < IY0) continue;
    person(P, x, y, dir, look(r), 'stand');
  }
  person(P, H.x - 2, H.y - 1, 'up', { ...look(r), shirt: 'fleeceVest', face: 'angry' }, 'stand'); // the manager in the middle

  // Ping-pong, three feet from someone's desk.
  person(P, PING.x - 3, PING.y + 3, 'right', look(r), 'stand');
  person(P, PING.x + PING.w + 1, PING.y + 4, 'left', look(r), 'stand');
  P(PING.x + 6, PING.y + 3, 'paper'); // the ball
  burst(P, PING.x + 6, PING.y + 3, 0, -1, 'noise');

  // Jammed printer: the people waiting on it.
  for (let n = 0; n < 3; n++) person(P, PRINTER.x + PRINTER.w + 2 + n * 3, PRINTER.y - 1, 'left', { ...look(r), face: n === 0 ? 'angry' : look(r).face }, n === 2 ? 'coffee' : 'stand');

  // Overflow: people sitting on the floor against the south wall with laptops.
  for (let x = IX0 + 28; x <= IX1 - 26; x += 5) {
    if (x >= DOOR.x - 4 && x <= DOOR.x + DOOR.w) continue;
    person(P, x, IY1 - 1, 'up', look(r), 'laptop');
    if (x > IX0 + 30) person(P, x + 2, BOTTOM + 2, 'down', look(r), r() < 0.5 ? 'laptop' : 'clutch');
  }

  // ---- The noise: speech bubbles, shouting, storm clouds, sweat.
  const at = (m) => {
    const hx = m.x + 1, hy = m.dir === 'down' ? m.y : m.y + 1; // back of the head
    return { hx, hy, out: m.dir === 'down' ? -1 : 1 };
  };
  const chosen = new Set();
  const choose = (n, salt, ok = () => true) => {
    const out = [];
    for (let tries = 0; out.length < n && tries < 2000; tries++) {
      const idx = Math.floor(hash(tries, salt, 707) * marks.length);
      const m = marks[idx];
      if (chosen.has(idx) || !ok(m)) continue;
      // keep marks apart so each one reads
      if ([...chosen].some((j) => Math.abs(marks[j].x - m.x) < 9 && Math.abs(marks[j].y - m.y) < 9)) continue;
      chosen.add(idx);
      out.push(m);
    }
    return out;
  };

  // Storm clouds over the slumped and the head-clutchers.
  for (const m of choose(12, 3, (m) => m.pose === 'slump' || m.pose === 'clutch')) {
    const { hx, hy, out } = at(m);
    gloom(P, R, hx - 2, out < 0 ? hy - 5 : hy + 1);
  }
  // Speech bubbles: '!', '!!' and grawlix.
  for (const [n, m] of choose(9, 2, (m) => m.dir === 'down').entries()) {
    const { hx, hy } = at(m);
    bubble(P, R, hx + 1, hy - 8, ['!', '#', '!!'][n % 3]);
  }
  // Shouting on the phone, or just shouting.
  for (const m of choose(22, 1)) {
    const { hx, hy, out } = at(m);
    burst(P, hx + 1, hy + (out < 0 ? 1 : 0), 0, -out, hash(m.x, m.y, 708) < 0.5 ? 'noise' : 'noise2');
  }
  // Sweat drops everywhere else: it is warm in here.
  for (const m of choose(30, 4)) {
    const { hx, hy } = at(m);
    P(hx - 1, hy - 1, 'sweat');
  }

  // Bubbles from the huddle, the gong and the booth queue.
  bubble(P, R, H.x - 1, H.y - 9, '!!');
  bubble(P, R, GONG.x + GONG.r + 4, GONG.y - 9 < IY0 ? IY0 : GONG.y - 9, '!');
  burst(P, B.x + 3, B.y + 3, 0, -1, 'noise2');
}
