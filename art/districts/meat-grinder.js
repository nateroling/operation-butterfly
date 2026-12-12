// District: the burnout meat grinder, filling a 3 × 2 group of city blocks
// on the west edge of the map, south-west of the farm. A factory floor with
// the roof off, built round one giant hand-cranked meat grinder.
//
// Fresh hires come in the west door on a conveyor, still smiling, coffee in
// hand, under a banner that says WELCOME TO THE FAMILY. The belt carries
// them up into the hopper (rim stencilled HUSTLE CULTURE), where they swirl
// round the auger. A robot turns the crank; the fleece-vest guy stands on
// the catwalk with a megaphone shouting FASTER. Out of the business end
// comes a stream of gold coins, into a bin marked PROFIT. Out of a chute
// underneath come the people, grey, flat and gently smoking, onto the rug
// of the WELLNESS ROOM: one beanbag, one yoga mat, one dead plant. A robot
// sweeps them toward the east door. The BURN RATE gauge is past red, and
// the board on the wall reads DAYS SINCE LAST BURNOUT: 0.
//
// Cartoonish, not gory: nothing comes out of the grinder but money and
// tired people.
//
// Two halves, so the layer stack stays honest:
//   drawGrinderFloor(d) → city-blocks (floor, walls, belts, grinder, bin, rug, signs)
//   drawGrinderLife(d)  → city-life   (people, robots, coins, smoke, noise)
// Both draw in a local frame: (0, 0) is the factory's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { person, robot, bubble, burst, gloom, vein, sweat, sign, text, look } from './figures.js';

/** Which city blocks the factory covers (block indices, like FARM_AREA). */
export const MEAT_GRINDER = { bx: 0, by: 7, bw: 3, bh: 2 };
const X0 = MEAT_GRINDER.bx * CITY.block + CITY.street; // 14
const Y0 = MEAT_GRINDER.by * CITY.block + CITY.street; // 602
const W = MEAT_GRINDER.bw * CITY.block - CITY.street; // 238
const H = MEAT_GRINDER.bh * CITY.block - CITY.street; // 154

/** The factory on the page, inclusive. */
export const MEAT_GRINDER_BOX = { x0: X0, y0: Y0, x1: X0 + W - 1, y1: Y0 + H - 1 };

const WALL = 3;
const WEST_DOOR = { y0: 119, y1: 136 }; // the intake belt comes in here
const EAST_DOOR = { y0: 122, y1: 142 }; // the sweepings go out here
const BELT = { y: 122, h: 12, x1: 97 }; // horizontal intake belt, x 0..97
const RISER = { x: 86, w: 12, y0: 96 }; // belt turning north into the hopper
const HOPPER = { cx: 102, cy: 68, half: 32, rim: 7 }; // x 70..134, y 36..100
const BARREL = { x0: 40, x1: 168, y0: 58, y1: 78 };
const COLLAR = { x0: 168, x1: 178, y0: 54, y1: 82 };
const HUB = { x: 36, y: 68 };
const HANDLE = { x0: 26, x1: 46, y: 29 };
const CATWALK = { x0: 56, x1: 134, y0: 12, y1: 21 };
const GAUGE = { cx: 156, cy: 31, r: 11 };
const CHUTE = { x0: 142, x1: 157, y0: 79, y1: 104 };
const BIN = { x0: 190, x1: 232, y0: 26, y1: 92 };
const RUG = { x0: 116, x1: 230, y0: 104, y1: 149 };
const PIZZA = { x: 6, y: 40 };
const DESK = { x: 8, y: 96 };

// ------------------------------------------------------------ helpers

const FRESH = ['shirtWhite', 'shirtSky', 'shirtPink', 'shirtGreen', 'shirtMustard', 'shirtBlue'];

/** A fresh hire: bright shirt, good hair, nobody red in the face yet. */
function freshLook(r, over = {}) {
  const shirt = pick(FRESH, r());
  return look(r, { S: shirt, s: shade(palette[shirt], 0.78), M: '#5A2A20', m: 'mugCoffee', ...over, f: over.f ?? pick(['skin1', 'skin2', 'skin3', 'skin4'], r()) }); // look() turns some faces red
}

/** After the grinder: grey shirt, grey hair, ashen skin. */
function burntLook(r) {
  const p = look(r);
  return { ...p, S: 'shirtGrey', s: 'ash2', h: r() < 0.5 ? 'hairGrey' : 'ash2', H: 'ash', f: 'ash', k: 'ash', M: 'ink' };
}

/** A gold coin, 5 × 5. */
function coin(P, Ci, x, y) {
  Ci(x, y, 2, 'gold');
  P(x - 2, y + 1, 'goldDark'); P(x - 1, y + 2, 'goldDark'); P(x, y + 2, 'goldDark'); P(x + 1, y + 2, 'goldDark'); P(x + 2, y + 1, 'goldDark');
  P(x - 1, y - 1, 'paper');
}

/** A sign with a speech tail at its bottom-left. */
function say(P, R, S, x, y, str, opts) {
  const b = sign(R, S, x, y, [str], opts);
  P(b.x + 3, b.y + b.h, opts?.edge || 'ink'); P(b.x + 2, b.y + b.h + 1, opts?.edge || 'ink');
  return b;
}

/** A wisp of smoke rising from (x, y). */
function wisp(P, x, y, n, salt) {
  for (let t = 0; t < n; t++) {
    const dx = Math.round(Math.sin(t * 0.9 + salt) * 1.5);
    P(x + dx, y - t, t % 3 === 2 ? 'shirtGrey' : 'smoke');
  }
}

// ------------------------------------------------------------ the floor

export function drawGrinderFloor(d) {
  const { P, R, Ci, El, S, line } = d.at(X0, Y0);

  // Factory concrete: big slabs, oil stains.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const slab = x % 34 === 0 || y % 34 === 0;
    P(x, y, slab ? 'factory2' : pick(['factory', 'factory', 'factory2', 'factory3'], hash(x, y, 1301)));
  }
  for (const [x, y, rx, ry] of [[60, 112, 6, 3], [22, 70, 4, 2], [182, 98, 5, 2], [112, 140, 7, 2]]) El(x, y, rx, ry, 'grinderDark');

  // Hazard stripes round the machine.
  const hz = { x0: 24, x1: 186, y0: 26, y1: 106 };
  for (let y = hz.y0; y <= hz.y1; y++) for (let x = hz.x0; x <= hz.x1; x++) {
    const edge = Math.min(x - hz.x0, hz.x1 - x, y - hz.y0, hz.y1 - y);
    if (edge > 2) continue;
    P(x, y, ((x + y) >> 2) % 2 ? 'hazard' : 'ink');
  }

  // Walls, with a door each side.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ring = Math.min(x, W - 1 - x, y, H - 1 - y);
    if (ring >= WALL) continue;
    if (x < WALL && y >= WEST_DOOR.y0 && y <= WEST_DOOR.y1) continue;
    if (x >= W - WALL && y >= EAST_DOOR.y0 && y <= EAST_DOOR.y1) continue;
    P(x, y, ring === WALL - 1 ? 'officeWallDark' : (x + y) % 6 === 0 ? 'steelDark' : 'officeWall');
  }

  // ---- The intake belt: in at the west door, east, then north up to the hopper.
  const beltRows = (x0, y0, w, h, vertical) => {
    R(x0, y0, w, h, 'steelDark');
    R(x0 + 1, y0 + 1, w - 2, h - 2, 'monitor');
    if (vertical) for (let y = y0 + 2; y < y0 + h; y += 4) R(x0 + 1, y, w - 2, 1, 'chair');
    else for (let x = x0 + 2; x < x0 + w; x += 4) R(x, y0 + 1, 1, h - 2, 'chair');
  };
  beltRows(0, BELT.y, BELT.x1 + 1, BELT.h, false);
  beltRows(RISER.x, RISER.y0, RISER.w, BELT.y - RISER.y0 + 1, true);
  R(RISER.x + 1, BELT.y + 1, RISER.w - 2, BELT.h - 2, 'monitor'); // the corner
  // Arrows painted on the belt.
  for (const x of [20, 50]) S(x, BELT.y + 3, ['r..', '.r.', '..r', '.r.', 'r..'], { r: 'hazard' });
  S(RISER.x + 4, RISER.y0 + 8, ['..r..', '.r.r.', 'r...r'], { r: 'hazard' });

  // ---- The grinder barrel, running east-west under the hopper.
  for (let y = BARREL.y0; y <= BARREL.y1; y++) {
    const t = (y - BARREL.y0) / (BARREL.y1 - BARREL.y0);
    const c = y === BARREL.y0 || y === BARREL.y1 ? 'grinderDark' : t < 0.15 ? 'steel' : t < 0.35 ? 'robotLight' : t < 0.7 ? 'steel' : 'steelDark';
    R(BARREL.x0, y, BARREL.x1 - BARREL.x0, 1, c);
  }
  for (let x = BARREL.x0 + 6; x < BARREL.x1; x += 14) R(x, BARREL.y0 + 1, 1, BARREL.y1 - BARREL.y0 - 1, 'steelDark'); // seams
  text(S, 140, BARREL.y0 + 8, 'GRIND', 'angry2');
  // The collar nut and the output plate.
  for (let y = COLLAR.y0; y <= COLLAR.y1; y++) for (let x = COLLAR.x0; x <= COLLAR.x1; x++) {
    const edge = x === COLLAR.x0 || x === COLLAR.x1 || y === COLLAR.y0 || y === COLLAR.y1;
    P(x, y, edge ? 'grinderDark' : (y >> 1) % 2 ? 'steel' : 'robotLight');
  }
  R(COLLAR.x1 + 1, BARREL.y0 - 2, 3, BARREL.y1 - BARREL.y0 + 5, 'steelDark'); // the plate, edge-on
  for (let y = BARREL.y0; y <= BARREL.y1; y += 3) P(COLLAR.x1 + 2, y, 'ink'); // its holes

  // The crank: a hub at the west end and an arm up to the handle.
  R(BARREL.x0 - 4, HUB.y - 4, 5, 9, 'grinderDark');
  Ci(HUB.x, HUB.y, 6, 'grinderDark'); Ci(HUB.x, HUB.y, 5, 'steel'); Ci(HUB.x, HUB.y, 2, 'steelDark');
  R(HUB.x - 1, HANDLE.y, 3, HUB.y - HANDLE.y, 'steelDark'); R(HUB.x - 1, HANDLE.y, 1, HUB.y - HANDLE.y, 'steel');
  R(HANDLE.x0, HANDLE.y - 1, HANDLE.x1 - HANDLE.x0, 3, 'mugCoffee');
  R(HANDLE.x0, HANDLE.y - 1, HANDLE.x1 - HANDLE.x0, 1, 'boxCardboard2');

  // ---- The hopper: a square funnel with rounded corners, auger in the throat.
  const hc = HOPPER;
  for (let y = hc.cy - hc.half; y <= hc.cy + hc.half; y++) for (let x = hc.cx - hc.half; x <= hc.cx + hc.half; x++) {
    const dx = x - hc.cx, dy = y - hc.cy;
    const ax = Math.abs(dx), ay = Math.abs(dy);
    const corner = 8;
    if (ax > hc.half - corner && ay > hc.half - corner && (ax - hc.half + corner) ** 2 + (ay - hc.half + corner) ** 2 > corner * corner) continue;
    const dist = Math.max(ax, ay);
    let c;
    if (dist >= hc.half) c = 'grinderDark';
    else if (dist >= hc.half - hc.rim) c = dist === hc.half - hc.rim ? 'steelDark' : dy < -hc.half + hc.rim ? 'robotLight' : 'steel';
    else if (dist > 18) c = ax === ay ? 'steelDark' : 'steel';
    else if (dist > 12) c = ax === ay ? 'grinderDark' : 'steelDark';
    else if (Math.hypot(dx, dy) > 9) c = 'grinderDark';
    else {
      const a = Math.atan2(dy, dx), rr = Math.hypot(dx, dy);
      c = ((a / Math.PI + rr * 0.18) % 1 + 1) % 1 < 0.28 ? 'steel' : 'ink'; // the auger flight
    }
    P(x, y, c);
  }
  text(S, hc.cx - 27, hc.cy - hc.half + 1, 'HUSTLE CULTURE', 'ink');
  for (const [x, y] of [[-29, -29], [29, -29], [-29, 29], [29, 29]]) P(hc.cx + x, hc.cy + y, 'grinderDark'); // bolts

  // ---- The catwalk over the north wall, with a ladder.
  const cw = CATWALK;
  R(cw.x0, cw.y0, cw.x1 - cw.x0 + 1, cw.y1 - cw.y0 + 1, 'grinderDark');
  for (let y = cw.y0 + 1; y < cw.y1; y++) for (let x = cw.x0 + 1; x < cw.x1; x++) P(x, y, (x + y) % 2 ? 'grate' : 'steelDark');
  R(cw.x0, cw.y1, cw.x1 - cw.x0 + 1, 1, 'hazard');
  R(cw.x0 - 6, cw.y0 + 2, 6, 2, 'steelDark'); R(cw.x0 - 6, cw.y0 + 6, 6, 2, 'steelDark');

  // ---- BURN RATE gauge, needle pinned past red, glass cracked.
  const g = GAUGE;
  Ci(g.cx, g.cy, g.r + 1, 'grinderDark'); Ci(g.cx, g.cy, g.r, 'paper');
  for (let k = 0; k <= 12; k++) {
    const a = Math.PI * (0.85 + k * 0.11);
    const c = k < 5 ? 'shirtGreen' : k < 8 ? 'hazard' : 'angry';
    for (let t = g.r - 3; t < g.r; t++) P(g.cx + Math.round(Math.cos(a) * t), g.cy + Math.round(Math.sin(a) * t), c);
  }
  line(g.cx, g.cy, g.cx + 9, g.cy + 4, 'angry2'); // past the end of the scale
  Ci(g.cx, g.cy, 1, 'ink');
  line(g.cx - 6, g.cy - 7, g.cx - 2, g.cy - 2, 'keyboard'); line(g.cx - 2, g.cy - 2, g.cx - 5, g.cy + 3, 'keyboard');
  R(g.cx - 1, g.cy + g.r + 1, 3, BARREL.y0 - (g.cy + g.r + 1), 'grinderDark'); // its pipe down to the barrel
  sign(R, S, g.cx - 19, g.cy + g.r + 3, ['BURN RATE'], { bg: 'monitor', fg: 'angry', edge: 'grinderDark' });

  // ---- Output chute under the barrel, down to the wellness room.
  for (let y = CHUTE.y0; y <= CHUTE.y1; y++) {
    const spread = Math.floor((y - CHUTE.y0) / 6);
    const x0 = CHUTE.x0 - spread, x1 = CHUTE.x1 + spread;
    R(x0, y, x1 - x0 + 1, 1, 'steelDark');
    R(x0 + 1, y, x1 - x0 - 1, 1, (y >> 1) % 2 ? 'steel' : 'robotLight');
  }

  // ---- The PROFIT bin.
  const b = BIN;
  R(b.x0, b.y0, b.x1 - b.x0 + 1, b.y1 - b.y0 + 1, 'grinderDark');
  R(b.x0 + 2, b.y0 + 2, b.x1 - b.x0 - 3, b.y1 - b.y0 - 3, 'monitor');
  R(b.x0, b.y1 - 9, b.x1 - b.x0 + 1, 10, 'steelDark');
  text(S, b.x0 + 9, b.y1 - 7, 'PROFIT', 'gold');

  // ---- The wellness room: a rug, a beanbag, a yoga mat, a dead plant.
  const rg = RUG;
  for (let y = rg.y0; y <= rg.y1; y++) for (let x = rg.x0; x <= rg.x1; x++) {
    const edge = Math.min(x - rg.x0, rg.x1 - x, y - rg.y0, rg.y1 - y);
    P(x, y, edge === 0 ? 'rug2' : edge === 2 ? 'shirtMustard' : (x + y) % 7 === 0 ? 'rug2' : 'rug');
  }
  R(206, 128, 9, 20, 'neonPurple'); for (let y = 130; y < 148; y += 3) R(207, y, 7, 1, shade(palette.neonPurple, 0.8)); // yoga mat
  Ci(184, 144, 3, 'potTerracotta'); P(184, 141, 'plantDead'); P(183, 140, 'plantDead2'); P(185, 139, 'plantDead'); // the plant
  R(119, 140, 6, 5, 'shirtSky'); R(120, 139, 4, 1, 'paper'); // tissues, empty

  // ---- HR corner: pizza party, onboarding desk, energy drinks.
  R(PIZZA.x, PIZZA.y, 22, 16, 'desk'); R(PIZZA.x, PIZZA.y + 15, 22, 1, 'deskEdge');
  R(PIZZA.x + 2, PIZZA.y + 2, 14, 12, 'boxCardboard'); R(PIZZA.x + 2, PIZZA.y + 2, 14, 1, 'boxCardboard2');
  for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
    if (x * x + y * y > 18) continue;
    if (!(x > 0 && y >= 0)) continue; // one slice left
    P(PIZZA.x + 9 + x, PIZZA.y + 8 + y, x * x + y * y > 12 ? 'breadCrust' : (x + y) % 3 ? 'bread' : 'angry');
  }
  // Energy-drink fridge.
  R(6, 62, 14, 22, 'grinderDark'); R(7, 63, 12, 20, 'officeGlass');
  for (let s = 0; s < 3; s++) for (let n = 0; n < 4; n++) R(8 + n * 3, 65 + s * 6, 2, 4, s === 2 && n > 1 ? 'officeGlass' : 'neonLime');
  text(S, 6, 57, 'FUEL', 'neonLime');
  // Onboarding desk.
  R(DESK.x, DESK.y, 44, 10, 'desk'); R(DESK.x, DESK.y + 9, 44, 1, 'deskEdge');
  for (let n = 0; n < 6; n++) { R(DESK.x + 3 + n * 5, DESK.y + 3, 3, 4, 'paper'); P(DESK.x + 4 + n * 5, DESK.y + 2, 'angry'); } // lanyards
  R(DESK.x + 34, DESK.y + 2, 7, 6, 'paper'); R(DESK.x + 35, DESK.y + 4, 5, 1, 'keyboard'); R(DESK.x + 35, DESK.y + 6, 3, 1, 'keyboard'); // contracts

  // ---- Signs on the walls.
  sign(R, S, 4, 4, ['WELCOME TO', 'THE FAMILY'], { bg: 'shirtPink', fg: 'ink', edge: 'angry2' });
  sign(R, S, 172, 4, ['DAYS SINCE LAST', 'BURNOUT: 0'], { bg: 'paper', fg: 'ink', edge: 'angry2' });
  sign(R, S, DESK.x + 16, DESK.y - 10, ['ONBOARDING'], { bg: 'shirtSky', fg: 'ink' });
  sign(R, S, 158, RUG.y0 + 2, ['WELLNESS ROOM'], { bg: 'rug2', fg: 'paper', edge: 'treeDark' });
  sign(R, S, 6, 140, ['PTO: DENIED'], { bg: 'angry', fg: 'paper', edge: 'angry2' });
}

// ------------------------------------------------------------ the life

export function drawGrinderLife(d) {
  const { P, R, Ci, S, line } = d.at(X0, Y0);
  const r = rng(13100);

  // ---- Fresh hires on the intake belt, facing east, coffee and laptops.
  const poses = ['coffee', 'stand', 'laptop', 'coffee', 'phone', 'stand'];
  for (let n = 0; n < 8; n++) {
    const pose = poses[n % poses.length];
    const len = 5 + (pose === 'laptop' ? 3 : pose === 'stand' ? 0 : 1);
    person(P, 4 + n * 10 + (8 - len), BELT.y + 2, 'right', freshLook(r), pose);
  }
  // Up the riser, backs to us.
  person(P, RISER.x + 2, RISER.y0 + 13, 'up', freshLook(r), 'coffee');
  person(P, RISER.x + 2, RISER.y0 + 3, 'up', freshLook(r), 'stand');
  // Sparkles: still excited.
  for (const [x, y] of [[14, 117], [44, 116], [70, 117]]) S(x, y, ['.r.', 'rrr', '.r.'], { r: 'noise' });
  bubble(P, R, S, 30, 108, '!!', ['shirtGreen', 'shirtGreen'], W);

  // ---- In the hopper, sliding round the funnel toward the auger.
  const inHopper = [
    [HOPPER.cx - 24, HOPPER.cy - 14, 'right', 'clutch'], [HOPPER.cx + 14, HOPPER.cy - 22, 'down', 'clutch'],
    [HOPPER.cx + 17, HOPPER.cy + 2, 'left', 'shout'], [HOPPER.cx - 8, HOPPER.cy + 15, 'up', 'clutch'],
    [HOPPER.cx - 22, HOPPER.cy + 6, 'right', 'laptop'], [HOPPER.cx - 4, HOPPER.cy - 20, 'down', 'shout'],
    [HOPPER.cx + 8, HOPPER.cy + 14, 'up', 'coffee'],
  ];
  const heads = [];
  for (const [x, y, dir, pose] of inHopper) {
    const pal = look(r, { m: 'mugCoffee' });
    person(P, x, y, dir, pal, pose);
    heads.push([x + 4, y + 2]);
  }
  // One just going under: a hand and a mug.
  R(HOPPER.cx - 2, HOPPER.cy - 1, 3, 3, 'skin2'); P(HOPPER.cx + 2, HOPPER.cy - 2, 'mugCoffee'); P(HOPPER.cx + 3, HOPPER.cy - 2, 'mugCoffee');
  for (const [x, y] of heads.slice(0, 5)) sweat(P, x - 4, y - 3);
  burst(P, HOPPER.cx - 1, HOPPER.cy - 16, 0, -1, 'noise2');
  bubble(P, R, S, HOPPER.cx + 20, HOPPER.cy - 12, '!?', ['angry', 'ink'], W);
  // Motion lines round the auger.
  for (let k = 0; k < 18; k++) {
    const a = k * 0.35, rr = 13 + (k % 3);
    if (k % 6 < 4) P(HOPPER.cx + Math.round(Math.cos(a) * rr), HOPPER.cy + Math.round(Math.sin(a) * rr), 'noise');
  }

  // ---- The crank: a robot doing the turning.
  robot(P, HUB.x - 4, HANDLE.y - 10, 'down', ['k......k']);
  P(HUB.x - 4, HANDLE.y - 4, 'robotLight'); P(HUB.x + 3, HANDLE.y - 4, 'robotLight');
  for (let k = 0; k < 14; k++) { // a curved arrow round the hub
    const a = -1.2 + k * 0.26;
    P(HUB.x + Math.round(Math.cos(a) * 10), HUB.y + Math.round(Math.sin(a) * 10), 'noise');
  }
  S(HUB.x + 2, HUB.y + 8, ['rrr', '.r.'], { r: 'noise' });

  // ---- The fleece-vest guy on the catwalk with a megaphone.
  const vest = look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1' });
  const bx = 98, by = CATWALK.y0 + 1;
  person(P, bx, by, 'down', vest, 'shout');
  R(bx + 2, by + 6, 4, 1, 'angry'); R(bx + 1, by + 7, 6, 1, 'angry'); R(bx + 2, by + 8, 4, 1, 'paper'); // megaphone
  burst(P, bx + 4, by + 9, 0, 1, 'noise');
  say(P, R, S, bx + 12, 1, 'FASTER!', { bg: 'noise', fg: 'ink' });
  vein(S, bx - 6, by - 1);
  // An assistant holding the stopwatch.
  person(P, 74, CATWALK.y0 + 1, 'down', look(r), 'phone');

  // ---- Out of the business end: coins.
  const arc = [[184, 66], [188, 60], [192, 54], [196, 49], [201, 45], [206, 42]];
  for (const [x, y] of arc) coin(P, Ci, x, y);
  for (let n = 0; n < 60; n++) {
    const x = BIN.x0 + 5 + Math.floor(hash(n, 1, 1310) * (BIN.x1 - BIN.x0 - 9));
    const y = BIN.y1 - 13 - Math.floor(hash(n, 2, 1310) ** 1.7 * 40);
    coin(P, Ci, x, y);
  }
  for (const [x, y] of [[182, 60], [186, 74], [180, 76]]) P(x, y, 'noise'); // glints

  // ---- Out of the chute: the people.
  const slider = burntLook(r);
  person(P, CHUTE.x0 + 4, CHUTE.y0 + 10, 'down', slider, 'slump');
  wisp(P, CHUTE.x0 + 7, CHUTE.y0 + 9, 5, 1);
  const pile = [
    [132, 110, 'down'], [146, 108, 'left'], [124, 122, 'right'], [140, 120, 'up'], [156, 122, 'down'],
    [170, 118, 'left'], [134, 134, 'down'], [150, 136, 'right'], [168, 134, 'up'], [184, 128, 'down'],
  ];
  for (const [n, [x, y, dir]] of pile.entries()) {
    person(P, x, y, dir, burntLook(r), n % 3 === 1 ? 'stand' : 'slump');
    wisp(P, x + 4, y - 1, 4 + (n % 3) * 2, n);
  }
  // One on the beanbag, staring at nothing.
  Ci(218, 117, 6, 'beanbag'); Ci(217, 116, 3, shade(palette.beanbag, 1.15));
  person(P, 214, 113, 'down', burntLook(r), 'stand');
  wisp(P, 218, 111, 6, 3);
  bubble(P, R, S, 205, 98, '...', ['ink', 'ink', 'ink'], W);
  // A small flame on one head: properly burnt out.
  S(155, 117, ['.r.', 'rfr', '.f.'], { r: 'fire', f: 'noise' });
  gloom(P, S, 138, 100);
  // A robot with a broom, sweeping them toward the east door.
  robot(P, 212, 132, 'right', ['....k...']);
  line(220, 134, 226, 128, 'boxCardboard2'); R(225, 125, 3, 5, 'hazard');
  person(P, 198, 136, 'right', burntLook(r), 'slump');
  for (const [x, y] of [[196, 141], [194, 143], [192, 140]]) P(x, y, 'smoke'); // dust

  // ---- HR corner: a robot recruiter at the desk, two new hires signing.
  robot(P, DESK.x + 4, DESK.y - 7, 'down');
  person(P, DESK.x + 6, DESK.y + 11, 'up', freshLook(r), 'stand');
  person(P, DESK.x + 28, DESK.y + 11, 'up', freshLook(r), 'coffee');
  // Someone with the last slice of pizza.
  person(P, PIZZA.x + 24, PIZZA.y + 4, 'left', freshLook(r), 'stand');
  person(P, PIZZA.x + 20, PIZZA.y + 19, 'left', freshLook(r), 'coffee');
}
