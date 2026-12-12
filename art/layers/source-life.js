// Layer 6: source life. The people of the source: outdoors, in the open,
// coding, teaching and learning together. It is the hopeful answer to the
// city around it: nobody here works alone, and the city can walk right in.
//
//   cyan         an outdoor class at a whiteboard, hands up
//   blue         picnic tables of pairs, two to a laptop
//   deep blue    an architecture diagram chalked on the ground, drawn together
//   teal         a hackathon table and a sticky-note board
//   red          the temple: people heading up its steps with books and laptops
//   swoosh       mob programming on a blanket; someone explaining a bug to a giant rubber duck
//   green        a reading circle and a book cart
//   gradient     lightning talks: a speaker, a screen, an audience on terraces
//   olive        a mentor garden: one-on-ones on benches under the trees
//
// Each scene draws in its zone's own frame (0, 0 is the zone's top-left, CELL = 90).
import { ZONES, CELL, PLAZA, LOGO, PITCH, GAP } from '../geometry.js';
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { sprite, FACE, BACK, SKINS, HAIRS, GLYPHS } from '../districts/figures.js';

// ------------------------------------------------------------ people

// Shirts here run warm and bright: no grey, no fleece vests.
const SHIRTS = ['shirtWhite', 'shirtBlue', 'shirtSky', 'shirtPink', 'shirtGreen', 'shirtMustard', 'hay', 'templeRedLight', 'teal', 'duckBeak'];

/** A calm look: never red-faced. */
function look(r, over = {}) {
  const skin = pick(SKINS, r());
  const hair = r() < 0.08 ? skin : pick(HAIRS, r());
  const shirt = pick(SHIRTS, r());
  return {
    S: shirt, s: shade(palette[shirt], 0.78),
    h: hair, H: shade(palette[hair] ?? palette[skin], 1.25),
    f: skin, k: skin, E: 'ink', M: '#7A3A2A',
    L: 'monitor', l: 'monitorGlow', b: 'bookRed', B: 'bookBlue', g: 'bookGreen', w: 'paper',
    c: 'chalk', m: 'mugCoffee', t: 'timberDark',
    ...over,
  };
}

/** A person with extra rows held out in front (what they hold). */
function who(P, x, y, dir, pal, extra = []) {
  const rows = (dir === 'down' ? FACE : BACK).map((r) => r);
  if (dir !== 'down' && dir !== 'up') rows[4] = '..ffff..';
  sprite(P, x, y, dir, rows.concat(extra), pal);
}

const HOLD = ['..k..k..'];
const LAPTOP = ['..k..k..', '.LLLLLL.', '.llllll.'];
const BOOK = ['..kbbk..', '...ww...'];
const BOOK2 = ['..kBBk..', '...ww...'];
const CHALK = ['......kc'];

/** A raised hand: a skin pixel or two above the head. */
function raise(P, x, y, pal) { P(x + 6, y - 1, pal.k); P(x + 6, y - 2, pal.k); }

/** Small speech bubble with one or two glyphs (GLYPHS keys, or 'h' for a heart). */
function say(P, R, S, x, y, str, c = 'ink') {
  const w = str.length * 4 + 3;
  R(x + 1, y, w - 2, 1, 'ink'); R(x + 1, y + 8, w - 2, 1, 'ink'); R(x, y + 1, 1, 7, 'ink'); R(x + w - 1, y + 1, 1, 7, 'ink');
  R(x + 1, y + 1, w - 2, 7, 'paper');
  P(x + 2, y + 9, 'ink'); P(x + 1, y + 10, 'ink');
  [...str].forEach((ch, i) => {
    const g = ch === 'h' ? ['...', 'r.r', 'rrr', '.r.', '...'] : GLYPHS[ch];
    S(x + 2 + i * 4, y + 2, g, { r: ch === 'h' ? 'heart' : c });
  });
}

/** A laptop lying open on a table, screen toward the top of the page. */
function laptopOn(R, x, y) { R(x, y, 6, 2, 'monitor'); R(x + 1, y, 4, 1, 'monitorGlow'); R(x, y + 2, 6, 2, 'keyboard'); }

/** A picnic table seen from above, w long, benches top and bottom. */
function table(R, x, y, w, h = 8) {
  R(x, y - 3, w, 2, 'timberDark');
  R(x, y, w, h, 'timberLight'); for (let i = 0; i < w; i += 4) R(x + i, y, 1, h, 'timber');
  R(x, y + h + 1, w, 2, 'timberDark');
}

// ------------------------------------------------------------ the zones

function whiteboardClass(d, r) {
  const { P, R, S } = d;
  // The whiteboard on its easel, with code on it.
  R(22, 10, 48, 16, 'ink'); R(23, 11, 46, 14, 'screen');
  const ink = ['bookBlue', 'bookRed', 'bookGreen', 'ink'];
  for (let j = 0; j < 5; j++) {
    const ind = [0, 3, 6, 3, 0][j];
    R(26 + ind, 13 + j * 2 + (j > 2 ? 1 : 0), 10 + Math.floor(hash(j, 1, 90) * 22) - ind, 1, ink[j % 4]);
  }
  R(28, 26, 1, 3, 'ink'); R(63, 26, 1, 3, 'ink');
  // The teacher beside it, marker in hand, and the class on cushions.
  const t = look(r, { h: 'hairGrey', H: 'paper' });
  who(P, 72, 14, 'down', t, ['......kb']);
  say(P, R, S, 76, 2, '!');
  const rows = [[16, 36], [30, 36], [44, 36], [58, 36], [10, 52], [24, 52], [38, 52], [52, 52], [66, 52], [22, 68], [40, 68], [58, 68]];
  rows.forEach(([x, y], i) => {
    const pal = look(r);
    R(x - 1, y + 3, 10, 5, pick(['templeRedLight', 'duck', 'flowerBlue2', 'screen'], hash(i, 2, 91))); // cushion
    who(P, x, y, 'up', pal, i % 3 === 1 ? LAPTOP : HOLD);
    if (i === 5 || i === 2) { raise(P, x, y, pal); }
  });
  say(P, R, S, 30, 44, '?');
}

function pairTables(d, r) {
  const { P, R, S } = d;
  const pairs = [[8, 14, 34], [48, 14, 34], [8, 46, 34], [48, 46, 34], [26, 74, 38]];
  pairs.forEach(([x, y, w], i) => {
    table(R, x, y, w);
    // A pair on the far bench, facing down, one laptop between them.
    who(P, x + w / 2 - 9, y - 7, 'down', look(r), ['..k..k..']);
    who(P, x + w / 2 + 1, y - 7, 'down', look(r), ['..k..k..']);
    laptopOn(R, x + w / 2 - 3, y + 2);
    R(x + 3, y + 3, 2, 2, 'paper'); P(x + 3, y + 3, 'mugCoffee');
    if (i === 1) say(P, R, S, x + w - 6, y - 16, 'h');
    if (i === 2) say(P, R, S, x - 2, y - 18, '!');
  });
}

function chalkDiagrams(d, r) {
  const { P, R, line } = d;
  // Boxes and arrows, chalked big on the ground.
  const box = (x, y, w, h, c = 'chalk') => { R(x, y, w, 1, c); R(x, y + h - 1, w, 1, c); R(x, y, 1, h, c); R(x + w - 1, y, 1, h, c); };
  const arrow = (x0, y0, x1, y1, c = 'chalk') => {
    line(x0, y0, x1, y1, c);
    const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
    P(x1 - dx - dy, y1 - dy + dx, c); P(x1 - dx + dy, y1 - dy - dx, c);
  };
  box(14, 18, 20, 12); box(56, 14, 20, 12, 'chalkYellow'); box(34, 50, 22, 14, 'chalkPink'); box(64, 58, 16, 12);
  // A cylinder: the database.
  R(14, 56, 14, 1, 'chalk'); R(14, 70, 14, 1, 'chalk'); R(14, 56, 1, 15, 'chalk'); R(27, 56, 1, 15, 'chalk'); R(15, 58, 12, 1, 'chalk');
  arrow(34, 24, 55, 20); arrow(24, 30, 22, 55); arrow(64, 26, 50, 49, 'chalkYellow'); arrow(56, 58, 63, 62); arrow(34, 62, 28, 63, 'chalkPink');
  // Squiggles inside the boxes: labels.
  for (const [x, y] of [[18, 23], [60, 19], [38, 56], [67, 63]]) R(x, y, 8 + Math.floor(hash(x, y, 92) * 5), 1, 'chalk');
  // Drawing it together: two on their knees with chalk, one pointing, one with the eraser.
  who(P, 36, 30, 'down', look(r), CHALK);
  who(P, 42, 66, 'up', look(r), CHALK);
  who(P, 72, 34, 'left', look(r), ['......k.']);
  who(P, 4, 38, 'right', look(r), HOLD);
}

function hackathon(d, r) {
  const { P, R, S } = d;
  // One long table down the zone, laptops both sides.
  const tx = 34, ty = 8, th = 74;
  R(tx, ty, 18, th, 'timberLight'); for (let j = 0; j < th; j += 4) R(tx, ty + j, 18, 1, 'timber');
  for (let j = 0; j < 5; j++) {
    const y = ty + 4 + j * 14;
    who(P, tx - 10, y, 'right', look(r), []);
    who(P, tx + 18 + 2, y, 'left', look(r), []);
    R(tx + 1, y + 1, 3, 6, 'keyboard'); R(tx + 1, y + 2, 1, 4, 'monitor');
    R(tx + 14, y + 1, 3, 6, 'keyboard'); R(tx + 16, y + 2, 1, 4, 'monitor');
    if (j % 2) { R(tx + 7, y + 3, 4, 3, 'boxCardboard'); } // pizza
  }
  // The sticky-note board, and someone adding to it.
  R(4, 6, 24, 18, 'ink'); R(5, 7, 22, 16, 'cork');
  for (let i = 0; i < 12; i++) R(6 + (i % 4) * 5, 8 + Math.floor(i / 4) * 5, 4, 4, pick(['stickyYellow', 'stickyPink', 'stickyBlue', 'stickyGreen'], hash(i, 5, 93)));
  who(P, 10, 26, 'up', look(r), ['......k.']);
  say(P, R, S, 64, 22, 'h');
  // A banner flag on a pole at the head of the table.
  R(60, 82, 1, 6, 'timberDark'); R(61, 82, 8, 4, 'templeRedLight');
}

function templeSteps(d, r) {
  const { P, R } = d;
  // Steps out from under each eave, and people heading up them.
  const c = CELL / 2;
  for (let j = 0; j < 3; j++) R(c - 10 + j, CELL + j, 20 - 2 * j, 1, j % 2 ? 'pavingJoint' : 'paving3');
  for (let j = 0; j < 3; j++) R(c - 10 + j, -1 - j, 20 - 2 * j, 1, j % 2 ? 'pavingJoint' : 'paving3');
  who(P, c - 13, CELL + 2, 'up', look(r), BOOK);
  who(P, c + 4, CELL + 1, 'up', look(r), LAPTOP);
  who(P, c - 4, -11, 'down', look(r), BOOK2);
}

function mobAndDuck(d, r) {
  const { P, R, S } = d;
  // Mob programming on a picnic blanket: one at the keyboard, everyone round the screen.
  R(4, 6, 48, 30, 'templeRedLight');
  for (let x = 4; x < 52; x += 4) R(x, 6, 2, 30, 'paper');
  who(P, 24, 10, 'down', look(r), LAPTOP); // driver
  who(P, 14, 9, 'down', look(r), HOLD);
  who(P, 34, 9, 'down', look(r), HOLD);
  who(P, 8, 22, 'right', look(r), HOLD);
  who(P, 42, 21, 'left', look(r), ['......k.']); // pointing at the screen
  who(P, 23, 27, 'up', look(r), HOLD);
  say(P, R, S, 30, 0, 'h');
  // On the swoosh: someone explaining their bug to a giant rubber duck, and the duck listening.
  const dx = 56, dy = 58;
  d.El(dx + 9, dy + 12, 11, 9, shade(palette.duck, 0.85)); // body, shadow side
  d.El(dx + 8, dy + 11, 10, 8, 'duck');
  R(dx + 6, dy + 20, 5, 2, shade(palette.duck, 0.85)); P(dx + 8, dy + 22, shade(palette.duck, 0.85)); // tail
  d.El(dx + 14, dy + 13, 3, 5, shade(palette.duck, 0.85)); // wing
  d.Ci(dx + 8, dy + 1, 5, 'duck'); // head, turned to listen
  R(dx + 6, dy - 6, 5, 3, 'duckBeak'); R(dx + 7, dy - 7, 3, 1, 'duckBeak');
  P(dx + 5, dy, 'ink'); P(dx + 11, dy, 'ink');
  who(P, dx + 4, dy - 20, 'down', look(r), LAPTOP);
  say(P, R, S, dx + 14, dy - 30, '?!');
  // Two more on the grass, one showing the other a fix.
  who(P, 10, 58, 'down', look(r), LAPTOP);
  who(P, 19, 58, 'down', look(r), HOLD);
}

function readingCircle(d, r) {
  const { P, R } = d;
  // A ring of people sitting with books, facing in.
  const cx = 44, cy = 38, rad = 22;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(a) * rad) - 4, y = Math.round(cy + Math.sin(a) * rad) - 3;
    const dir = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 'left' : 'right') : (Math.sin(a) > 0 ? 'up' : 'down');
    who(P, x, y, dir, look(r), [i % 2 ? '..kbbk..' : '..kgBk..', '...ww...']);
  }
  // A stack of books in the middle to share.
  R(cx - 4, cy - 2, 8, 2, 'bookBlue'); R(cx - 3, cy, 7, 2, 'bookRed'); R(cx - 4, cy + 2, 8, 2, 'bookGreen');
  // The book cart, and the person running it.
  R(20, 72, 26, 10, 'timberDark');
  for (let i = 0; i < 12; i++) R(21 + i * 2, 73, 2, 8, pick(['bookRed', 'bookBlue', 'bookGreen', 'duck', 'paper'], hash(i, 7, 94)));
  R(20, 82, 2, 2, 'ink'); R(44, 82, 2, 2, 'ink');
  who(P, 48, 72, 'left', look(r), HOLD);
  who(P, 70, 74, 'down', look(r, { S: 'hay', s: 'hayDark' }), BOOK); // a kid, off with a book
}

function lightningTalks(d, r) {
  const { P, R, S } = d;
  // The screen and the speaker.
  R(26, 4, 40, 3, 'ink'); R(26, 7, 40, 14, 'screen'); R(26, 21, 40, 1, 'ink');
  // A rising chart on it.
  for (let i = 0; i < 7; i++) R(30 + i * 5, 18 - i * 1.5, 3, 2 + i * 1.5, i === 6 ? 'templeRedLight' : 'bookBlue');
  R(40, 23, 10, 4, 'timberDark'); // podium
  who(P, 41, 26, 'down', look(r), ['..k..k..']);
  say(P, R, S, 54, 23, '!');
  // Terraces, each a step greener, and the audience on them facing the screen.
  for (let j = 0; j < 4; j++) {
    const y = 40 + j * 12;
    R(4, y + 8, CELL - 8, 1, shade(palette.wheatGreen, 0.8));
    const n = 7;
    for (let i = 0; i < n; i++) {
      const x = 6 + i * 11 + (j % 2) * 4;
      if (x > CELL - 12) continue;
      const pal = look(r);
      who(P, x, y, 'up', pal, i % 3 === 2 ? LAPTOP : []);
      if ((i + j) % 5 === 1) raise(P, x, y, pal);
    }
  }
}

function mentorGarden(d, r) {
  const { P, R } = d;
  // Its trees are in the canopy pass, drawn over everything (see TREES).
  // One-on-ones on benches in the shade.
  const bench = (x, y) => { R(x, y, 18, 4, 'timber'); R(x, y + 4, 18, 1, 'timberDark'); };
  bench(26, 22); who(P, 27, 16, 'down', look(r, { h: 'hairGrey', H: 'paper' }), []); who(P, 35, 16, 'down', look(r), BOOK);
  bench(48, 60); who(P, 49, 54, 'down', look(r), LAPTOP); who(P, 57, 54, 'down', look(r, { h: 'hairGrey', H: 'paper' }), ['......k.']);
  // A walk-and-talk down the diagonal.
  who(P, 60, 30, 'down', look(r), HOLD); who(P, 69, 32, 'down', look(r), ['......km']);
  // Someone reading alone under the middle tree, happily.
  who(P, 6, 38, 'down', look(r), BOOK2);
}

// People walking in off the city streets: through the open edges, from every side.
function arrivals(d, r) {
  const { P } = d;
  const { x, y, size } = PLAZA;
  const mid = Math.floor(size / 2);
  who(P, x + mid - 20, y + 1, 'down', look(r), LAPTOP);
  who(P, x + mid + 18, y + size - 10, 'up', look(r), BOOK);
  who(P, x + 1, y + mid + 40, 'right', look(r), HOLD);
  // A suit from the city, stepping in for the first time.
  who(P, x + size - 9, y + mid - 50, 'left', look(r, { S: 'shirtGrey', s: shade(palette.shirtGrey, 0.78) }), ['......kk']);
  who(P, x + size - 9, y + mid + 54, 'left', look(r), BOOK2);
}


// ------------------------------------------------------------ the canopy

/**
 * A big tree from above: a shadow cast down-right, then a lumpy canopy of
 * overlapping lobes, lit from the top left. `bloom` scatters blossom.
 */
const SOURCE_TREE = { shade: 'treeShade', dark: 'treeDark', base: 'tree', mid: 'treeMid', light: 'treeLight', bloom: 'blossom' };

export function bigTree({ Ci, P }, x, y, rad, salt, bloom = false, tone = SOURCE_TREE) {
  Ci(x + 3, y + 4, rad, tone.shade);
  const lobes = 7;
  const pts = [];
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * Math.PI * 2 + hash(salt, i, 95);
    const d = rad * 0.5;
    pts.push([Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d), Math.round(rad * (0.5 + hash(salt, i, 96) * 0.15))]);
  }
  for (const [px, py, pr] of pts) Ci(px + 1, py + 1, pr, tone.dark);
  for (const [px, py, pr] of pts) Ci(px, py, pr - 1, tone.base);
  Ci(x, y, Math.round(rad * 0.55), tone.base);
  for (const [px, py, pr] of pts) if (px <= x && py <= y) Ci(px - 1, py - 1, Math.max(1, Math.round(pr * 0.45)), tone.mid);
  Ci(x - Math.round(rad * 0.35), y - Math.round(rad * 0.35), Math.max(1, Math.round(rad * 0.2)), tone.light);
  if (bloom) for (let i = 0; i < rad * 2; i++) {
    const a = hash(salt, i, 97) * Math.PI * 2, r = hash(salt, i, 98) * rad * 0.9;
    P(x + Math.cos(a) * r, y + Math.sin(a) * r, tone.bloom);
  }
}

const cross = (i, j) => [LOGO.x + i * PITCH - GAP / 2, LOGO.y + j * PITCH - GAP / 2];
const Z = (k, u, v) => [ZONES[k].x + u, ZONES[k].y + v];

/** [x, y, radius, bloom] on the page. */
export const TREES = [
  // Where the paths between the zones cross: sized to sit in the crossing, so
  // the zones' corners stay clear and the logo keeps its shape.
  [...cross(1, 1), 7, true], [...cross(2, 1), 7], [...cross(1, 2), 7], [...cross(2, 2), 7, true],
  // Along the edges, in the margin, between the benches and the entrances.
  [PLAZA.x + 6, PLAZA.y + 110, 6], [PLAZA.x + 6, PLAZA.y + 214, 6, true],
  [PLAZA.x + PLAZA.size - 7, PLAZA.y + 110, 6, true], [PLAZA.x + PLAZA.size - 7, PLAZA.y + 214, 6],
  [PLAZA.x + 110, PLAZA.y + 6, 6], [PLAZA.x + 214, PLAZA.y + 6, 6, true],
  [PLAZA.x + 110, PLAZA.y + PLAZA.size - 7, 6, true], [PLAZA.x + 214, PLAZA.y + PLAZA.size - 7, 6],
  // Inside the zones, where the scenes leave room, clear of the zone edges.
  Z(0, 74, 72).concat([9]), Z(0, 80, 44).concat([7, true]),
  Z(3, 72, 42).concat([10]), Z(3, 74, 70).concat([7, true]),
  Z(2, 72, 72).concat([8, true]), Z(5, 74, 16).concat([8]),
  Z(6, 44, 38).concat([9, true]), Z(6, 72, 16).concat([8]),
  // The mentor garden is mostly shade.
  Z(8, 14, 40).concat([9]), Z(8, 72, 16).concat([10, true]), Z(8, 70, 72).concat([10]), Z(8, 30, 72).concat([9, true]),
];

const SCENES = [whiteboardClass, pairTables, chalkDiagrams, hackathon, templeSteps, mobAndDuck, readingCircle, lightningTalks, mentorGarden];

export default {
  id: 'source-life',
  name: 'Source life',
  draw(d) {
    const r = rng(2026);
    ZONES.forEach((f, k) => SCENES[k](d.at(f.x, f.y), r));
    arrivals(d, r);
    TREES.forEach(([x, y, rad, bloom], i) => bigTree(d, x, y, rad, i + 1, bloom));
  },
};
