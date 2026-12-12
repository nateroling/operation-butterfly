// District: corporate cubes, filling the 3 × 3 group of city blocks in the
// bottom-left corner of the map. A beige cubicle farm, roof off: the quiet,
// lonely opposite of the open-plan office across town. Thirty fabric-walled
// cubes in three pods, one person per cube, each one alone with a beige CRT.
//
// Small stories: a skeleton still at its desk (sticky note: BRB), a 20-year
// anniversary party with one guest, a row of robots who started Monday, cubes
// emptied down to the desk, a hoarder, someone sleeping on the floor, the one
// cube that is an actual farm. Down the main aisle security walks someone out
// with their box while the neighbours prairie-dog over the partitions, and a
// line of people sweats outside HR. Up top, a glass room of red-faced suits
// planning REORG 4.0, and the corner office: the fleece-vest guy, feet up,
// practising his putting.
//
// Two halves, so the layer stack stays honest:
//   drawCubesFloor(d) → city-blocks (walls, carpet, partitions, desks, rooms)
//   drawCubesLife(d)  → city-life   (people, robots, the skeleton, marks, signs)
// Both draw in a local frame: (0, 0) is the building's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { person, look, robot, bubble, gloom, vein, sweat, sign, text, FONT } from './figures.js';

/** Which city blocks the cube farm covers (block indices, like FARM_AREA). */
export const CUBES = { bx: 0, by: 10, blocks: 3 };
const X0 = CUBES.bx * CITY.block + CITY.street; // 14
const Y0 = CUBES.by * CITY.block + CITY.street; // 854
const SIZE = CUBES.blocks * CITY.block - CITY.street; // 238

/** The building box on the page, inclusive. */
export const CUBES_BOX = { x0: X0, y0: Y0, x1: X0 + SIZE - 1, y1: Y0 + SIZE - 1 };

const WALL = 3;
const IX0 = WALL, IY0 = WALL, IX1 = SIZE - 1 - WALL, IY1 = SIZE - 1 - WALL; // interior 3..234

// Cubes: CUBE px pitch with 2 px fabric partitions shared between neighbours.
// A pod is two rows back to back (the top row opens up, the bottom row opens
// down), five cubes wide on each side of the main aisle.
const CUBE = 20, COLS = 5, PART = 2;
const POD_Y = [58, 112, 166]; // each pod is 2 × CUBE + PART = 42 tall
const SIDE_X = [6, 130]; // left side x 6..107, right side x 130..231
const AISLE = { x: 108, w: 22 }; // main aisle x 108..129
const DOOR = { x: 112, w: 14 }; // south door

// Top-strip rooms.
const CONF = { x0: IX0, y0: IY0, x1: 86, y1: 44 };
const HR = { x0: 92, y0: IY0, x1: 145, y1: 40 };
const COOLER = { x: 156, y: 12 };
const VP = { x0: 180, y0: IY0, x1: IX1, y1: 50 };

// What is in each cube, by key `${pod}${row}${side}${col}`. Anything not
// listed is an ordinary worker.
const SPECIAL = {
  '0001': 'skeleton',
  '1113': 'party',
  '0110': 'robot', '0111': 'robot', '0112': 'robot', '2004': 'robot',
  '0013': 'empty', '1000': 'empty', '2102': 'empty', '2114': 'empty', '0103': 'empty', '1012': 'empty', '2011': 'empty',
  '2013': 'hoard',
  '2100': 'sleeper',
  '1014': 'farm',
  '1004': 'prairie', '1104': 'prairie', '1010': 'prairie', '1110': 'prairie', '0104': 'prairie',
};
const kindOf = (p, r, s, c) => SPECIAL[`${p}${r}${s}${c}`] || 'worker';

/** Every cube, with a mapper into its local frame (u across, v from the opening to the back wall). */
function cubes() {
  const out = [];
  for (let p = 0; p < POD_Y.length; p++) for (let r = 0; r < 2; r++) for (let s = 0; s < 2; s++) for (let c = 0; c < COLS; c++) {
    const x = SIDE_X[s] + c * CUBE, y = POD_Y[p] + r * CUBE, flip = r === 1;
    // v runs 0..21 from the opening wall to the back wall; flipped for the bottom row.
    const Y = (v, h = 1) => (flip ? y + CUBE + 1 - (v + h - 1) : y + v);
    out.push({ p, r, s, c, x, y, flip, Y, id: p * 1000 + r * 100 + s * 10 + c, kind: kindOf(p, r, s, c) });
  }
  return out;
}

// ------------------------------------------------------------ the drawing

export function drawCubesFloor(d) {
  const { P, R, Ci, El, S, line } = d.at(X0, Y0);

  // Taupe carpet with a small repeating fleck.
  for (let y = IY0; y <= IY1; y++) for (let x = IX0; x <= IX1; x++) {
    const fleck = (x % 6 === 0 && y % 6 === 0) || (x % 6 === 3 && y % 6 === 3);
    P(x, y, fleck ? 'cubeCarpet2' : pick(['cubeCarpet', 'cubeCarpet', 'cubeCarpet3', 'cubeCarpet2'], hash(x, y, 901)));
  }
  // Worn path down the main aisle and along the aisle under the rooms.
  for (let y = IY0; y <= IY1; y++) for (let x = AISLE.x + 4; x < AISLE.x + AISLE.w - 4; x++) if (hash(x, y, 902) < 0.3) P(x, y, 'cubeCarpet3');

  // Outer walls: strip windows with the blinds drawn, then wall, then a dark inner face.
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
    const ring = Math.min(x, SIZE - 1 - x, y, SIZE - 1 - y);
    if (ring >= WALL) continue;
    const t = x === ring || SIZE - 1 - x === ring ? y : x;
    P(x, y, ring === 0 ? (t % 10 > 0 && t % 10 < 9 ? (t % 2 ? 'blinds' : 'officeGlass') : 'buildingWall') : ring === 1 ? 'buildingWall' : 'buildingWallDark');
  }
  R(DOOR.x, SIZE - WALL, DOOR.w, WALL, 'cubeCarpet3'); // south door

  // ---- the cubes
  for (const k of cubes()) drawCubeFurniture(P, R, Ci, k);
  for (let p = 0; p < POD_Y.length; p++) for (const sx of SIDE_X) drawPartitions(P, R, sx, POD_Y[p]);
  for (const k of cubes()) { // openings in the aisle-side wall
    R(k.x + 6, k.Y(0, PART), 9, PART, 'cubeCarpet');
  }

  // ---- conference room: glass walls, a long table, the REORG whiteboard.
  {
    const C = CONF;
    R(C.x1 - 1, C.y0, 2, C.y1 - C.y0 + 1, 'officeGlass'); P(C.x1 - 1, C.y0 + 14, 'buildingWallDark');
    R(C.x0, C.y1 - 1, C.x1 - C.x0 + 1, 2, 'officeGlass');
    R(C.x1 - 22, C.y1 - 1, 12, 2, 'cubeCarpet3'); // door
    for (let x = C.x0; x <= C.x1; x += 14) R(x, C.y1 - 1, 1, 2, 'buildingWallDark'); // mullions
    El(44, 25, 29, 7, 'mahogany'); El(44, 25, 27, 5, shade(palette.mahogany, 1.25));
    for (let i = 0; i < 6; i++) { R(24 + i * 8, 23, 3, 4, 'paper'); P(25 + i * 8, 24, 'ink'); } // agendas
    R(42, 24, 4, 2, 'monitor'); // speakerphone
    // Whiteboard along the top wall.
    R(14, IY0, 62, 11, 'paper'); R(14, IY0 + 10, 62, 1, 'cubeDeskEdge');
    text(S, 17, IY0 + 2, 'REORG 4.0', 'angry2');
    line(55, IY0 + 2, 62, IY0 + 7, 'shirtBlue'); line(62, IY0 + 7, 66, IY0 + 4, 'shirtBlue'); line(66, IY0 + 4, 73, IY0 + 9, 'shirtBlue'); // the chart
  }

  // ---- HR: a desk, two chairs, a tissue box, and boxes ready to go.
  {
    const H = HR;
    R(H.x0, H.y0, 2, H.y1 - H.y0 + 1, 'buildingWall'); R(H.x1 - 1, H.y0, 2, H.y1 - H.y0 + 1, 'buildingWall');
    R(H.x0, H.y1 - 1, H.x1 - H.x0 + 1, 2, 'buildingWall');
    R(DOOR.x + 1, H.y1 - 1, 12, 2, 'cubeCarpet3'); // door onto the main aisle
    for (let y = H.y0; y < H.y1 - 1; y++) for (let x = H.x0 + 2; x < H.x1 - 1; x++) P(x, y, hash(x, y, 903) < 0.5 ? 'kitchenTile' : 'kitchenTile2');
    R(108, 14, 30, 8, 'cubeDesk'); R(108, 21, 30, 1, 'cubeDeskEdge');
    R(124, 15, 5, 3, 'paper'); P(126, 14, 'paper'); P(125, 15, 'shirtSky'); // tissues
    R(112, 16, 7, 4, 'paper'); P(113, 17, 'ink'); P(115, 17, 'ink'); P(117, 18, 'angry'); // the paperwork
    // Flat-packed boxes, stacked and waiting.
    for (let n = 0; n < 4; n++) { R(96, 6 + n * 6, 10, 5, n % 2 ? 'boxCardboard2' : 'boxCardboard'); R(96, 8 + n * 6, 10, 1, 'deskEdge'); }
  }

  // ---- water cooler and copier
  Ci(COOLER.x, COOLER.y, 4, 'fridge'); Ci(COOLER.x, COOLER.y, 3, 'sweat'); Ci(COOLER.x - 1, COOLER.y - 1, 1, 'officeGlass');
  R(166, 4, 10, 9, 'counter'); R(167, 6, 8, 2, 'monitor'); R(168, 13, 6, 2, 'paper'); P(174, 5, 'angry'); // copier, error light

  // ---- the corner office: wood floor, rug, a desk the size of a cube, a putting green.
  {
    const V = VP;
    for (let y = V.y0; y <= V.y1; y++) for (let x = V.x0; x <= V.x1; x++) P(x, y, (x + Math.floor(y / 3) * 7) % 13 === 0 ? 'woodFloor2' : 'woodFloor');
    R(V.x0, V.y0, 2, V.y1 - V.y0 + 1, 'buildingWall'); R(V.x0, V.y1 - 1, V.x1 - V.x0 + 1, 2, 'buildingWall');
    R(V.x0, V.y1 - 12, 2, 9, 'woodFloor2'); // door, onto the aisle
    R(186, 22, 40, 22, 'vpRug'); R(188, 24, 36, 18, 'vpRug2'); R(190, 26, 32, 14, 'vpRug');
    R(196, 8, 30, 9, 'mahogany'); R(196, 16, 30, 1, 'leather'); // desk, back to the window
    R(199, 9, 8, 4, 'paper'); P(214, 10, 'brass'); R(218, 9, 5, 4, 'monitor'); R(219, 10, 3, 2, 'monitorGlow');
    R(207, 4, 9, 4, 'leather'); // the big chair (pushed back; he is not sitting in it)
    // Putting green across the rug, a ball, a hole, a putter.
    R(186, 32, 38, 7, 'pasture'); R(186, 32, 38, 1, 'pasture3');
    Ci(219, 35, 1, 'ink'); P(219, 31, 'angry'); P(219, 32, 'paper'); // hole and flag
    P(196, 36, 'paper');
    // The only living plants in the building.
    for (const [x, y] of [[228, 46], [185, 7]]) {
      Ci(x, y, 3, 'potTerracotta'); Ci(x, y, 2, 'tree'); P(x - 1, y - 1, 'treeLight'); P(x + 2, y - 2, 'treeLight'); P(x - 3, y + 1, 'treeDark');
    }
  }

  // ---- south strip: filing cabinets, the shredder, the security desk, the chair pile.
  for (let n = 0; n < 7; n++) { R(6 + n * 8, 224, 7, 10, 'cabinet'); for (let j = 0; j < 3; j++) R(7 + n * 8, 225 + j * 3, 5, 1, 'cabinetDark'); }
  R(64, 225, 12, 9, 'binGrey'); R(65, 226, 10, 2, 'monitor');
  for (let n = 0; n < 26; n++) { const px = 62 + Math.floor(hash(n, 1, 904) * 26), py = 214 + Math.floor(hash(n, 2, 904) * 11); P(px, py, n % 3 ? 'paper' : 'keyboard'); } // confetti of strips
  R(88, 218, 16, 8, 'cubeDesk'); R(88, 225, 16, 1, 'cubeDeskEdge'); R(90, 219, 5, 3, 'monitor'); R(91, 220, 3, 1, 'crtScreen'); // security desk
  // Badge turnstiles across the south door: three gates, one red light each.
  for (let n = 0; n < 4; n++) R(DOOR.x - 2 + n * 6, 222, 2, 8, 'steelDark');
  for (let n = 0; n < 3; n++) { R(DOOR.x + n * 6, 225, 4, 1, 'steel'); P(DOOR.x - 1 + n * 6, 223, 'angry'); }
  // Chairs from the empty cubes, stacked by the door.
  for (let n = 0; n < 14; n++) {
    const cx = 142 + (n % 7) * 9 + Math.floor(hash(n, 3, 905) * 3), cy = 216 + Math.floor(n / 7) * 9 + Math.floor(hash(n, 4, 905) * 3);
    R(cx, cy, 6, 6, 'chair'); R(cx + 1, cy + 1, 4, 3, 'monitor'); P(cx + 2, cy + 5, 'keyboard');
  }
  for (const [dx, dy, w, h] of [[0, 0, 12, 9], [13, 2, 11, 8], [4, 10, 12, 7], [17, 11, 10, 7]]) { // boxed-up desks
    R(204 + dx, 214 + dy, w, h, (dx + dy) % 2 ? 'boxCardboard2' : 'boxCardboard'); R(204 + dx, 214 + dy + Math.floor(h / 2), w, 1, 'deskEdge');
  }
}

/** The fabric partitions of one side of one pod: 5 cubes wide, 2 deep. */
function drawPartitions(P, R, x0, y0) {
  const w = COLS * CUBE + PART, h = 2 * CUBE + PART;
  for (const dy of [0, CUBE, 2 * CUBE]) { R(x0, y0 + dy, w, PART, 'cubeWall'); R(x0, y0 + dy, w, 1, 'cubeTrim'); }
  for (let c = 0; c <= COLS; c++) { R(x0 + c * CUBE, y0, PART, h, 'cubeWall'); R(x0 + c * CUBE, y0, 1, h, 'cubeTrim'); }
  for (const dy of [0, CUBE, 2 * CUBE]) for (let c = 0; c <= COLS; c++) R(x0 + c * CUBE, y0 + dy, PART, PART, 'cubeWallDark'); // posts
  R(x0 + w, y0 + 1, 1, h, 'cubeCarpet2'); R(x0 + 1, y0 + h, w, 1, 'cubeCarpet2'); // a little shadow
}

/** One cube's desk, CRT, chair and clutter. */
function drawCubeFurniture(P, R, Ci, k) {
  const { x, Y, kind, id } = k;
  const RR = (u, v, w, h, c) => R(x + u, Y(v, h), w, h, c);
  const PP = (u, v, c) => P(x + u, Y(v), c);
  const left = hash(id, 1, 906) < 0.5; // which side the desk return is on
  const ru = left ? 2 : 15;
  // L-shaped desk: along the back, and a return down one side.
  RR(2, 14, 18, 6, 'cubeDesk'); RR(2, 14, 18, 1, 'cubeDeskEdge');
  RR(ru, 4, 5, 10, 'cubeDesk'); RR(left ? ru + 4 : ru, 4, 1, 10, 'cubeDeskEdge');
  if (kind === 'sleeper') { RR(4, 3, 14, 6, 'shirtNavy'); RR(4, 3, 4, 6, 'shirtWhite'); } // sleeping bag and pillow
  // The CRT: a deep beige box, its screen facing the chair.
  const off = kind === 'empty' || kind === 'skeleton';
  RR(8, 15, 9, 5, 'crt'); RR(8, 19, 9, 1, 'crtDark'); RR(9, 15, 7, 1, off ? 'crtScreenOff' : kind === 'robot' ? 'visor' : 'crtScreen');
  RR(9, 13, 7, 1, 'keyboard'); PP(17, 13, 'monitor');
  if (kind !== 'empty' && kind !== 'sleeper' && kind !== 'farm') RR(9, 6, 6, 2, 'chair');
  // Clutter on the return.
  const c = hash(id, 2, 906);
  if (kind === 'empty') {
    if (c < 0.5) { RR(ru, 6, 5, 4, 'boxCardboard'); RR(ru, 8, 5, 1, 'deskEdge'); }
    PP(ru + 2, 12, 'paper');
  } else if (kind === 'hoard') {
    for (let n = 0; n < 16; n++) { const u = 2 + Math.floor(hash(n, id, 907) * 16), v = 2 + Math.floor(hash(id, n, 907) * 17); if (u > 6 && u < 16 && v > 5 && v < 14) continue; RR(u, v, 3, 3, 'paper'); PP(u + 1, v + 1, 'keyboard'); PP(u, v + 2, 'cubeDeskEdge'); }
  } else if (kind === 'farm') {
    for (const [u, v] of [[4, 4], [4, 9], [17, 4], [17, 9], [12, 3], [7, 3]]) { Ci(x + u, Y(v), 2, 'tilledSoil'); P(x + u, Y(v), 'tree'); P(x + u - 1, Y(v + 1), 'treeLight'); P(x + u + 1, Y(v - 1), 'swoosh'); }
    RR(3, 16, 4, 3, 'tilledSoil'); PP(4, 17, 'wheatYellow'); PP(5, 16, 'wheatGreen');
  } else {
    if (c < 0.3) { RR(ru + 1, 5, 3, 3, 'paper'); PP(ru + 2, 6, 'shirtSky'); } // family photo
    else if (c < 0.5) { Ci(x + ru + 2, Y(6), 1, 'potTerracotta'); PP(ru + 1, 5, 'plantDead'); PP(ru + 3, 4, 'plantDead2'); } // dead plant
    else if (c < 0.7) { RR(ru, 9, 3, 3, 'paper'); RR(ru + 1, 10, 3, 3, 'paper'); PP(ru + 2, 11, 'keyboard'); }
    if (hash(id, 3, 906) < 0.5) PP(ru + 3, 12, 'mugCoffee');
    if (hash(id, 4, 906) < 0.4) { PP(10, 16, 'noise'); PP(15, 17, 'noise'); } // sticky notes on the CRT
  }
  if (kind === 'skeleton') { // a mug gone green, and cobwebs in the corners
    PP(ru + 2, 11, 'mugCoffee'); PP(ru + 2, 10, 'weed');
    for (let t = 0; t < 5; t++) { PP(2 + t, 2 + 4 - t, 'cobweb'); PP(19 - t, 2 + 4 - t, 'cobweb'); PP(2 + t, 2, 'cobweb'); PP(2, 2 + t, 'cobweb'); }
    PP(4, 4, 'cobweb'); PP(17, 4, 'cobweb');
  }
  if (kind === 'party') { // a cake with one candle, two balloons
    Ci(x + 4, Y(17), 2, 'cake'); PP(4, 17, 'shirtPink'); PP(3, 16, 'shirtPink'); PP(5, 18, 'shirtPink'); PP(4, 16, 'fire');
  }
}

export function drawCubesLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(9100);
  const marks = [];

  for (const k of cubes()) {
    const { x, Y, kind, flip, s } = k;
    const dir = flip ? 'up' : 'down';
    const seat = (rows) => Y(8, rows); // top-left y of a sprite of `rows` rows in the chair
    const headY = flip ? Y(8) - 2 : Y(8) + 1; // roughly the middle of the head
    if (kind === 'worker' || kind === 'hoard' || kind === 'farm' || kind === 'party') {
      const pose = kind === 'hoard' ? 'clutch' : kind === 'party' ? 'stand' : pick(['type', 'type', 'type', 'type', 'slump', 'slump', 'clutch', 'headphones', 'headphones', 'phone'], r());
      const lk = kind === 'party' ? look(r, { f: 'skin2', M: '#5A2A20' }) : look(r);
      person(P, x + 7, seat(pose === 'slump' ? 6 : 6), dir, lk, pose);
      marks.push({ x: x + 11, y: headY, pose, flip });
      if (kind === 'party') { // party hat, and nobody else came
        const hy = flip ? Y(8) : Y(8) - 1;
        P(x + 10, hy, 'neonPink'); P(x + 11, hy, 'neonYellow'); P(x + 12, hy, 'neonPink'); P(x + 11, flip ? hy + 1 : hy - 1, 'neonCyan');
        for (const [u, v, c] of [[16, 4, 'neonPink'], [18, 7, 'neonCyan']]) { R(x + u - 1, Y(v) - 1, 3, 3, c); P(x + u - 1, Y(v) - 1, 'paper'); P(x + u, Y(v) + 2, 'ink'); }
      }
    } else if (kind === 'skeleton') {
      person(P, x + 7, seat(6), dir, { S: 'shirtWhite', s: shade(palette.shirtWhite, 0.8), h: 'bone', H: 'bone', f: 'boneShade', k: 'bone', E: 'ink', M: 'ink', p: 'monitor' }, 'type');
      R(x + 11, seat(6) + 3, 1, 2, 'tie');
      sign(R, S, x + 3, flip ? Y(0, 1) - 3 : Y(0) - 5, ['BRB'], { bg: 'noise' });
    } else if (kind === 'robot') {
      robot(P, x + 7, Y(8, 5), dir, []);
      if (k.c === 1 && k.p === 0) sign(R, S, x - 6, Y(0) + (flip ? -4 : -5), ['NEW HIRES'], { bg: 'paper', fg: 'shirtBlue' });
    } else if (kind === 'sleeper') {
      const hy = Y(4, 4);
      R(x + 4, hy, 4, 4, 'hairBrown'); R(x + 6, hy + 1, 2, 2, 'skin2'); // the head on the pillow
      S(x + 9, hy - 6, FONT.Z, { r: 'paper' }); S(x + 13, hy - 9, FONT.Z, { r: 'paper' });
    } else if (kind === 'prairie') {
      // Standing up to look over the partition at the commotion in the aisle.
      const toAisle = s === 0 ? 'right' : 'left';
      const px = s === 0 ? x + 16 : x - 2;
      person(P, px, Y(6, 8), toAisle, look(r, r() < 0.5 ? { f: 'angry', M: 'angry2' } : {}), 'stand');
      marks.push({ x: px + 2, y: Y(6, 8), pose: 'prairie', s });
    }
  }

  // ---- the main aisle: security walks someone out with their box.
  const boxPal = { B: 'boxCardboard', g: 'plantDead', P: 'paper', d: 'monitor' };
  person(P, AISLE.x + 7, 150, 'down', { ...look(r, { S: 'shirtNavy', s: shade(palette.shirtNavy, 0.8) }), k: 'skin3' }, 'stand'); // guard
  P(AISLE.x + 9, 153, 'brass');
  person(P, AISLE.x + 7, 138, 'down', { ...look(r, { f: 'skin1', M: 'ink' }), ...boxPal }, 'box');
  person(P, AISLE.x + 7, 126, 'down', look(r, { S: 'shirtNavy', s: shade(palette.shirtNavy, 0.8), k: 'skin2' }), 'stand');
  P(AISLE.x + 9, 129, 'brass');
  bubble(P, R, S, AISLE.x + 1, 112, '...', ['ink', 'ink', 'ink']);

  // ---- the line outside HR: sweating, facing the door.
  for (let n = 0; n < 4; n++) {
    person(P, AISLE.x + 8, HR.y1 + 3 + n * 7, 'up', look(r, n % 2 ? {} : { f: 'angry', M: 'angry2' }), n === 2 ? 'phone' : 'stand');
    sweat(P, AISLE.x + 6, HR.y1 + 4 + n * 7);
  }

  // ---- HR: the HR person, and the one in the chair.
  person(P, 118, 6, 'down', look(r, { S: 'shirtPink', s: shade(palette.shirtPink, 0.8), f: 'skin1', M: '#5A2A20' }), 'stand');
  person(P, 117, 24, 'up', look(r), 'clutch');
  gloom(P, S, 112, 26);

  // ---- conference room: suits on every side of the table, all red.
  const suit = (o = {}) => look(r, { S: 'shirtNavy', s: shade(palette.shirtNavy, 0.78), f: 'angry', M: 'angry2', ...o });
  for (let n = 0; n < 6; n++) {
    person(P, 21 + n * 8, 13, 'down', suit(), n % 2 ? 'shout' : 'stand');
    person(P, 21 + n * 8, 33, 'up', suit(), 'stand');
  }
  person(P, 9, 21, 'right', suit({ S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78) }), 'stand');
  person(P, 74, 21, 'left', suit(), 'stand');
  bubble(P, R, S, 26, 19, '$*!');
  bubble(P, R, S, 54, 19, '!!');

  // ---- water cooler gossip
  person(P, 150, 18, 'right', look(r), 'coffee');
  person(P, 158, 18, 'left', look(r), 'stand');
  person(P, 152, 27, 'up', look(r), 'coffee');
  bubble(P, R, S, 160, 26, '?!', ['ink', 'angry']);

  // ---- the corner office: the fleece-vest guy, putting.
  person(P, 190, 29, 'right', look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', M: '#5A2A20', h: 'hairGrey' }), 'stand');
  P(195, 33, 'steel'); P(196, 34, 'steel'); P(196, 35, 'steelDark'); // the putter
  bubble(P, R, S, 196, 18, '$$$', ['shirtGreen', 'shirtGreen', 'shirtGreen']);

  // ---- at the south door: the guard on the desk, and someone badging out.
  person(P, 92, 212, 'down', look(r, { S: 'shirtNavy', s: shade(palette.shirtNavy, 0.8) }), 'stand');
  person(P, DOOR.x + 2, 226, 'down', { ...look(r), B: 'boxCardboard', g: 'plantDead', P: 'paper', d: 'monitor' }, 'stand');

  // ---- marks: quiet ones. Gloom over the slumped, sweat, the odd vein,
  // and question marks from the prairie dogs.
  let g = 0;
  for (const m of marks) {
    const h = hash(m.x, m.y, 908);
    if ((m.pose === 'slump' || m.pose === 'clutch') && g < 7 && h < 0.7) { gloom(P, S, m.x - 6, m.flip ? m.y + 2 : m.y - 10); g++; }
    else if (m.pose === 'prairie') bubble(P, R, S, m.s === 0 ? m.x - 4 : m.x - 2, m.y - 11, h < 0.5 ? '?' : '!?', ['angry', 'ink']);
    else if (h < 0.18) sweat(P, m.x - 5, m.y);
    else if (h < 0.26) vein(S, m.x + 1, m.y - 3);
  }
}
