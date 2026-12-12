// Layer 8: farm life. The source, inside the wall: the logo's red centre is a
// big two-tier red temple (or tent) seen from straight above, filling the
// middle field, and the other eight fields are full of people doing things
// together. It is the hopeful answer to the city outside: nobody here works
// alone.
//
//   cyan pond      two rowing one boat, a third casting off from the dock
//   blue flowers   a row of gardeners passing the watering can along
//   deep pond      an old hand teaching a new one to fish off the pier
//   teal rows      a bucket chain of harvest baskets into a cart
//   temple         people carrying a long beam up to the steps
//   swoosh         a pair at one laptop, a third leaning in to help; a fence going up
//   pasture        sheep, a shepherd and a kid, the dog
//   wheat          a hay cart pulled by two and pushed by one, sheaves stacked
//   orchard        one up the ladder, one holding it, one with the basket
//
// Each scene draws in its field's own frame (0, 0 is the field's top-left).
import { FIELDS, CELL, FARM } from '../geometry.js';
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { sprite, FACE, BACK, SKINS, HAIRS } from '../districts/figures.js';

// ------------------------------------------------------------ people

// Shirts out here run warm and bright: no grey, no fleece vests.
const FARM_SHIRTS = ['shirtWhite', 'shirtBlue', 'shirtSky', 'shirtPink', 'shirtGreen', 'shirtMustard', 'hay', 'templeRedLight', 'teal'];

/** A calm look: never red-faced. */
function farmer(r, over = {}) {
  const skin = pick(SKINS, r());
  const hair = r() < 0.08 ? skin : pick(HAIRS, r());
  const shirt = pick(FARM_SHIRTS, r());
  return {
    S: shirt, s: shade(palette[shirt], 0.78),
    h: hair, H: shade(palette[hair] ?? palette[skin], 1.25),
    f: skin, k: skin, E: 'ink', M: '#7A3A2A',
    w: 'waterCan', W: shade(palette.waterCan, 0.75), b: 'timberLight', B: 'timberDark',
    y: 'hay', Y: 'hayDark', a: 'templeRedLight', L: 'monitor', l: 'monitorGlow',
    t: 'timber', T: 'timberDark', o: 'ink',
    ...over,
  };
}

/** A person with extra rows held out in front (what they carry). */
function worker(P, x, y, dir, pal, extra = []) {
  let rows = (dir === 'down' ? FACE : BACK).map((r) => r);
  if (dir !== 'down' && dir !== 'up') rows[4] = '..ffff..';
  sprite(P, x, y, dir, rows.concat(extra), pal);
}

const HOLD = ['..k..k..']; // hands out
const CAN = ['.....kWw', '......ww'];
const BASKET = ['..kbbk..', '..byyb..', '...bb...'];
const ROD = ['......k.'];
const LAPTOP = ['..k..k..', '.LLLLLL.', '.llllll.'];

/** A small heart over someone's head. */
function heart(S, x, y) {
  S(x, y, ['r.r', 'rrr', '.r.'], { r: 'heart' });
}

// ------------------------------------------------------------ the temple

/**
 * The logo's red centre: a two-tier hipped roof from above, filling the
 * field. Light falls from the top left, so the north and west slopes are
 * lit and the south and east ones are in shade. Gold tips on the eaves and
 * a gold finial on top.
 */
function temple(d) {
  const { P, R, inRR, Ci } = d;
  const lo = 3, hi = CELL - 4; // roof box 3..70
  const c = (lo + hi) / 2;
  const FACET = {
    n: ['templeRedLight', 'barnRed'],
    w: ['barnRed', 'templeRedDark'],
    e: ['templeRedDark', 'barnRedShade'],
    s: ['barnRedShade', 'templeShadow'],
  };
  for (let y = lo; y <= hi; y++) for (let x = lo; x <= hi; x++) {
    if (!inRR(x, y, lo, lo, hi, hi, [7, 7, 7, 7])) continue;
    const dx = x - c, dy = y - c, ax = Math.abs(dx), ay = Math.abs(dy);
    const dd = Math.max(ax, ay);
    const facet = ay >= ax ? (dy < 0 ? 'n' : 's') : (dx < 0 ? 'w' : 'e');
    const [base, course] = FACET[facet];
    const along = ay >= ax ? x : y; // runs along the eave
    let col;
    if (dd > 32.6) col = 'barnRidge'; // eave edge
    else if (dd > 31.6) col = (facet === 'n' || facet === 'w') ? 'templeRedLight' : 'templeShadow';
    else if (dd > 15.6 && dd < 16.6) col = 'barnRidge'; // the upper roof's eave
    else if (dd >= 16.6 && dd < 19 && (facet === 's' || facet === 'e')) col = 'templeShadow'; // its shadow
    else if (Math.abs(ax - ay) < 0.8) col = dd < 3 ? 'gold' : 'barnRidge'; // hips
    else {
      const ring = Math.floor(dd);
      col = ring % 3 === 0 ? course : base; // tile courses
      if (ring % 3 !== 0 && (along + (Math.floor(ring / 3) % 2) * 2) % 4 === 0) col = course; // tile joints
    }
    P(x, y, col);
  }
  // Upturned eave tips and hip ends, gold.
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const ex = Math.round(c + sx * 31), ey = Math.round(c + sy * 31);
    P(ex, ey, 'gold'); P(ex + sx, ey + sy, 'goldDark'); P(ex - sx, ey - sy, 'gold');
    const ux = Math.round(c + sx * 15.5), uy = Math.round(c + sy * 15.5);
    P(ux, uy, 'gold'); P(ux + sx, uy + sy, 'goldDark');
  }
  // Finial.
  Ci(Math.floor(c), Math.floor(c), 2, 'goldDark');
  Ci(Math.floor(c), Math.floor(c), 1, 'gold');
  P(Math.floor(c) - 1, Math.floor(c) - 1, 'paper');
  // Front steps, out from under the south eave.
  for (let j = 0; j < 3; j++) R(29 + j, hi + 1 + j, 16 - 2 * j, 1, j % 2 ? 'stone2' : 'stone3');
}

// ------------------------------------------------------------ the fields

function cyanPond(d, r) {
  const { P, R, El, line } = d;
  // Dock from the west edge.
  R(0, 44, 16, 6, 'timber');
  for (let x = 0; x < 16; x += 3) R(x, 44, 1, 6, 'timberDark');
  R(14, 43, 2, 1, 'timberDark'); R(14, 50, 2, 1, 'timberDark');
  worker(P, 4, 37, 'right', farmer(r), ['..k..k..']); // casting off the rope
  worker(P, 4, 51, 'right', farmer(r), HOLD); // and one waving them off
  // Two more boats out on the far side, one towing the other home.
  for (const [x, y] of [[18, 62], [34, 62]]) { R(x, y, 12, 6, 'timberDark'); R(x + 1, y + 1, 10, 4, 'timber'); worker(P, x + 2, y - 3, 'down', farmer(r), []); }
  line(30, 65, 34, 65, 'hayDark');
  line(13, 41, 26, 34, 'hayDark');
  // The rowboat, two aboard, rowing in step.
  const bx = 40, by = 30;
  El(bx + 1, by + 1, 7, 15, shade(palette.pondCyan, 0.7)); // shadow on the water
  El(bx, by, 7, 15, 'timberDark');
  El(bx, by, 5, 13, 'timber');
  R(bx - 5, by - 2, 11, 2, 'timberDark'); R(bx - 5, by + 6, 11, 2, 'timberDark'); // thwarts
  worker(P, bx - 4, by - 10, 'down', farmer(r));
  worker(P, bx - 4, by + 9, 'up', farmer(r));
  for (const oy of [by - 6, by + 4]) { line(bx - 6, oy, bx - 15, oy + 3, 'timberLight'); line(bx + 6, oy, bx + 15, oy + 3, 'timberLight'); }
  // Wake.
  for (let i = 0; i < 6; i++) { P(bx - 3 - i, by + 17 + i * 2, 'pondCyanGlint'); P(bx + 3 + i, by + 17 + i * 2, 'pondCyanGlint'); }
}

function blueFlowers(d, r) {
  const { P, R } = d;
  // Two crews kneeling along the rows, close together, a tray of seedlings
  // going down the line and one watering can passed along.
  const crew = (x0, y, n, can) => {
    R(x0 - 2, y - 1, n * 9 + 3, 9, 'tilledSoil'); // the row they're working, cleared
    for (let j = 0; j < n; j++) worker(P, x0 + j * 9, y, 'down', farmer(r), j === can ? CAN : HOLD);
  };
  crew(4, 4, 4, 3);
  crew(22, 36, 4, -1);
  for (let i = 0; i < 3; i++) { P(42 + i, 12, 'sweat'); P(43 + i, 13, 'sweat'); } // watering
  // Seedling trays handed between hands.
  for (const [x, y] of [[11, 42], [29, 42], [47, 42]]) { R(x, y, 4, 3, 'timberLight'); P(x + 1, y + 1, 'teal'); P(x + 2, y, 'teal2'); }
  // The seedling crate they're working from.
  R(56, 56, 12, 10, 'timberDark'); R(57, 57, 10, 8, 'timber');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) P(58 + i * 2, 58 + j * 2, j % 2 ? 'teal' : 'swoosh');
  worker(P, 46, 58, 'right', farmer(r), HOLD);
  heart(d.S, 28, 30);
}

function deepPond(d, r) {
  const { P, R, line } = d;
  // Pier from the south.
  R(28, 44, 8, 30, 'timber');
  for (let y = 44; y < 74; y += 3) R(28, y, 8, 1, 'timberDark');
  // Teacher and learner, sitting at the end, side by side.
  worker(P, 20, 36, 'up', farmer(r, { h: 'hairGrey', H: 'paper' }), ROD);
  worker(P, 30, 36, 'up', farmer(r), ROD);
  line(26, 35, 22, 22, 'timberLight'); line(22, 22, 22, 14, '#E8EEF2'); P(22, 14, 'templeRedLight'); P(22, 13, 'paper'); // bobber
  line(36, 35, 40, 20, 'timberLight'); line(40, 20, 40, 12, '#E8EEF2'); P(40, 12, 'templeRedLight');
  // Ripples round the learner's bobber: a bite.
  for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -1], [2, 1]]) P(40 + dx, 12 + dy, 'pondDeepGlint');
  // Someone bringing the bait down the pier, someone already carrying the catch home.
  worker(P, 28, 52, 'up', farmer(r), HOLD);
  worker(P, 28, 64, 'down', farmer(r, { x: 'fishSilver' }), ['..kxxk..', '...xx...']);
  // The bucket, with a fish in it.
  R(37, 48, 6, 6, 'binGrey'); R(38, 49, 4, 4, 'pondDeep3'); R(38, 50, 4, 1, 'fishSilver');
  // A fish jumping.
  d.S(54, 28, ['.ss.s', 'sssss', '.ss.s'], { s: 'fishSilver' });
  P(52, 31, 'pondDeepGlint'); P(57, 31, 'pondDeepGlint');
}

function tealRows(d, r) {
  const { P, R } = d;
  // A bucket chain from the far corner to the cart: five people close
  // enough to pass a basket hand to hand, a basket between each pair.
  const chain = [[4, 4], [14, 14], [24, 24], [34, 34], [44, 44]];
  chain.forEach(([x, y], j) => worker(P, x, y, 'down', farmer(r), j === 4 ? BASKET : HOLD));
  for (let j = 0; j < 4; j++) {
    const [x, y] = chain[j];
    R(x + 8, y + 7, 5, 4, 'timberLight'); R(x + 9, y + 7, 3, 2, pick(['teal2', 'lightGreen', 'barnRed'], hash(j, 1, 86)));
  }
  // Pickers further down the rows, filling baskets.
  worker(P, 6, 40, 'up', farmer(r), HOLD); R(8, 50, 5, 4, 'timberLight'); R(9, 50, 3, 2, 'teal2');
  worker(P, 18, 52, 'up', farmer(r), HOLD); R(20, 62, 5, 4, 'timberLight'); R(21, 62, 3, 2, 'lightGreen');
  // The cart at the end, filling up.
  R(52, 56, 18, 14, 'timberDark'); R(53, 57, 16, 12, 'timber');
  for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) if (hash(i, j, 81) < 0.75) P(54 + i, 58 + j, pick(['teal', 'teal2', 'lightGreen', 'barnRed'], hash(i, j, 82)));
  R(50, 58, 2, 3, 'ink'); R(50, 65, 2, 3, 'ink'); R(70, 58, 2, 3, 'ink'); R(70, 65, 2, 3, 'ink'); // wheels
}

function swoosh(d, r) {
  const { P, R, line } = d;
  // Mob programming on a picnic blanket: one at the keyboard, everyone
  // round the screen, one more coming over with coffee.
  R(4, 6, 44, 26, 'templeRedLight');
  for (let x = 4; x < 48; x += 4) R(x, 6, 2, 26, 'paper');
  worker(P, 22, 8, 'down', farmer(r), LAPTOP); // driver
  worker(P, 13, 8, 'down', farmer(r), HOLD);
  worker(P, 31, 8, 'down', farmer(r), HOLD);
  worker(P, 10, 18, 'right', farmer(r), HOLD);
  worker(P, 36, 17, 'left', farmer(r), ['......k.']); // pointing at the screen
  worker(P, 21, 24, 'up', farmer(r), HOLD);
  heart(d.S, 25, 2);
  worker(P, 50, 12, 'left', farmer(r), ['.kk.....']);
  P(49, 13, 'paper'); P(49, 14, 'mugCoffee');
  // A fence going up along the swoosh: one holds the rail, one hammers.
  for (let i = 0; i < 6; i++) R(30 + i * 7, 66 - i * 7, 2, 2, 'timberDark');
  line(31, 66, 66, 31, 'timberLight'); line(31, 64, 66, 29, 'timberLight');
  worker(P, 44, 42, 'down', farmer(r), HOLD);
  worker(P, 53, 42, 'down', farmer(r), HOLD);
  worker(P, 60, 52, 'up', farmer(r), ['......kt', '.......t']);
}

function pasture(d, r) {
  const { P, S, R } = d;
  const SHEEP = ['.wWw.', 'wwwwwf', 'wWwwwf', '.www.'];
  const flock = [[30, 8], [42, 6], [54, 12], [36, 18], [50, 24], [60, 30], [40, 32], [26, 26], [56, 44], [44, 48]];
  for (const [x, y] of flock) S(x, y, SHEEP, { w: 'wool', W: 'woolShade', f: 'sheepFace' });
  // Shearing: one holds the sheep still, one clips, one bags the wool.
  S(12, 50, ['.wWw..', 'wwwwwf', 'wWwwwf', 'wwwww.', '.www..'], { w: 'woolShade', W: 'wool', f: 'sheepFace' });
  worker(P, 10, 41, 'down', farmer(r), HOLD);
  worker(P, 20, 50, 'left', farmer(r), HOLD);
  worker(P, 4, 58, 'down', farmer(r), HOLD);
  R(14, 62, 7, 6, 'paper'); R(15, 63, 5, 4, 'wool');
  // The shepherd with a crook, and the kid helping.
  worker(P, 6, 18, 'down', farmer(r, { S: 'shirtGreen', s: shade(palette.shirtGreen, 0.78) }), ['......kt', '.......t', '.......t']);
  worker(P, 64, 58, 'up', farmer(r, { S: 'hay', s: 'hayDark' }), HOLD);
  // The dog, rounding them up.
  S(64, 40, ['.kk..', 'kkkkk', '.kkk.', 'k...k'], { k: 'hairBrown' });
  P(68, 40, 'ink');
}

function wheat(d, r) {
  const { P, R, line } = d;
  // Sheaves stood up in a row, two binding the next one.
  for (let i = 0; i < 5; i++) { const x = 6 + i * 13, y = 8; R(x, y, 5, 5, 'hayDark'); R(x + 1, y + 1, 3, 3, 'hay'); P(x + 2, y + 2, 'paper'); }
  worker(P, 56, 16, 'down', farmer(r), ['..kyyk..', '..yyyy..']);
  worker(P, 64, 18, 'left', farmer(r), HOLD);
  // The hay cart: two pull, one pushes, two pitch hay up from the sides.
  const cx = 24, cy = 34;
  R(cx, cy, 24, 18, 'timberDark'); R(cx + 1, cy + 1, 22, 16, 'hay');
  for (let i = 0; i < 22; i++) for (let j = 0; j < 16; j++) if (hash(i, j, 83) < 0.25) P(cx + 1 + i, cy + 1 + j, 'hayDark');
  R(cx - 2, cy + 2, 2, 4, 'ink'); R(cx - 2, cy + 12, 2, 4, 'ink'); R(cx + 24, cy + 2, 2, 4, 'ink'); R(cx + 24, cy + 12, 2, 4, 'ink');
  R(cx + 10, cy - 8, 1, 8, 'timberDark'); R(cx + 13, cy - 8, 1, 8, 'timberDark'); // shafts
  worker(P, cx + 3, cy - 13, 'up', farmer(r), HOLD);
  worker(P, cx + 13, cy - 13, 'up', farmer(r), HOLD);
  worker(P, cx + 8, cy + 19, 'up', farmer(r), HOLD);
  worker(P, cx + 27, cy + 4, 'left', farmer(r), ['k.......', 'kt......']);
  line(cx + 26, cy + 6, cx + 22, cy + 6, 'timberLight');
  worker(P, cx - 12, cy + 6, 'right', farmer(r), HOLD);
  line(cx - 4, cy + 8, cx + 2, cy + 8, 'timberLight');
  // A water jug going round.
  R(8, 62, 3, 4, 'waterCan'); worker(P, 4, 54, 'down', farmer(r), HOLD); worker(P, 12, 56, 'left', farmer(r), HOLD);
}

function orchard(d, r) {
  const { P, R, Ci } = d;
  const trees = [[12, 12], [36, 8], [60, 14], [14, 38], [62, 50], [22, 62], [44, 64]];
  const tree = (x, y, rad) => {
    Ci(x + 2, y + 2, rad, 'treeDark'); Ci(x, y, rad, 'tree'); Ci(x - 2, y - 2, 3, 'treeLight');
    for (let i = 0; i < 7; i++) P(x - rad + 2 + Math.floor(hash(x, i, 84) * (rad * 2 - 3)), y - rad + 2 + Math.floor(hash(y, i, 85) * (rad * 2 - 3)), 'barnRed');
  };
  for (const [x, y] of trees) tree(x, y, 7);
  // The middle tree: a ladder up it, one picking at the top, one holding
  // the ladder, one with the basket, one carrying a full one away.
  tree(40, 34, 8);
  const lx = 38;
  R(lx, 34, 1, 18, 'timberLight'); R(lx + 5, 34, 1, 18, 'timberLight');
  for (let y = 36; y < 52; y += 3) R(lx, y, 6, 1, 'timberDark');
  worker(P, lx - 1, 32, 'up', farmer(r), HOLD); // up the ladder, reaching
  worker(P, lx - 1, 52, 'up', farmer(r), HOLD); // holding it
  worker(P, lx - 12, 46, 'right', farmer(r), HOLD);
  R(lx - 13, 56, 6, 5, 'timberLight'); R(lx - 12, 56, 4, 2, 'barnRed'); // basket
  worker(P, lx + 10, 50, 'down', farmer(r), ['..kbbk..', '..baab..', '...bb...']);
}

function paths(d, r) {
  const { P, R } = d;
  const tx = FIELDS[4].x, ty = FIELDS[4].y + CELL; // south of the temple
  const py = ty + 1;
  R(tx + 6, py + 4, 62, 2, 'timberLight'); R(tx + 6, py + 6, 62, 1, 'timberDark');
  for (let i = 0; i < 4; i++) worker(P, tx + 8 + i * 16, py - 1, 'up', farmer(r), []);
  // Two walking in from the west gate path with a basket between them.
  const wx = FARM.x - 4, wy = FIELDS[3].y + CELL + 1;
  worker(P, wx + 14, wy, 'right', farmer(r), []);
  R(wx + 21, wy + 2, 4, 4, 'timberLight'); R(wx + 22, wy + 2, 2, 2, 'barnRed');
  worker(P, wx + 26, wy, 'right', farmer(r), []);
  // One sitting with a friend at a path crossing, sharing a loaf.
  const cxp = FIELDS[0].x + CELL, cyp = FIELDS[0].y + CELL;
  worker(P, cxp - 2, cyp + 2, 'right', farmer(r), HOLD);
  R(cxp + 5, cyp + 4, 3, 3, 'breadCrust'); P(cxp + 6, cyp + 5, 'bread');
  worker(P, cxp + 8, cyp + 2, 'left', farmer(r), HOLD);
}

const SCENES = [cyanPond, blueFlowers, deepPond, tealRows, temple, swoosh, pasture, wheat, orchard];

export default {
  id: 'farm-life',
  name: 'Farm life',
  draw(d) {
    const r = rng(2025);
    FIELDS.forEach((f, k) => SCENES[k](d.at(f.x, f.y), r));
    paths(d, r);
  },
};
