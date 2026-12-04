// Shared figures for the city districts: people seen from above, and the
// marks that go with them (speech bubbles, shouting rays, storm clouds,
// anger marks, sweat), plus a 3 x 5 pixel font for signs.
// Pulled out of open-office.js so every district draws the same people.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { pick } from '../lib/rng.js';

// ------------------------------------------------------------ sprites
// People, in a local frame: u runs across the shoulders, v runs from the
// back of the body to the front. Faces show only on people facing down the
// page (a slight cheat on the plan view, as in Lego instructions).
//   S shirt · s shirt shade · h hair · H hair shine · f skin · E eye
//   M mouth · O shouting mouth · k hand · p phone / headphones · L laptop · l screen · m mug
export const FACE = [
  '..hhhh..',
  '.ShHhhS.',
  'SShhhhSS',
  'SsEffEsS',
  'SsfMMfsS',
];
export const BACK = [
  '.SSSSSS.',
  'SSShhSSS',
  'SShHhhSS',
  'SshhhhsS',
  '..hhhh..',
];
export const SLUMP = [ // face down on the desk
  '.SSSSSS.',
  'SSSSSSSS',
  'SsShhSsS',
  'k.hhhh.k',
  '.khHhhk.',
  '..hhhh..',
];
export const POSE_ROWS = {
  type: ['..k..k..'],
  laptop: ['..k..k..', '.LLLLLL.', '.llllll.'],
  coffee: ['......mm'],
  stand: [],
  // Breadlines poses.
  box: ['.kBBBBk.', '.BgPmdB.', '.BBBBBB.'], // carrying everything from their desk
  bowl: ['..kwwk..', '...ww...'],
  ticket: ['......kt'],
  bread: ['..kbbk..', '...bb...'],
};

/** Paint a local sprite at (x, y) facing `dir`. Footprint is w × h, or h × w facing left/right. */
export function sprite(P, x, y, dir, rows, pal) {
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

export const SKINS = ['skin1', 'skin1', 'skin2', 'skin2', 'skin3', 'skin4'];
export const HAIRS = ['hairBlack', 'hairBlack', 'hairBrown', 'hairBrown', 'hairBlond', 'hairRed', 'hairGrey'];
export const SHIRTS = ['shirtWhite', 'shirtWhite', 'shirtBlue', 'shirtSky', 'shirtSky', 'shirtGrey', 'shirtPink', 'shirtNavy', 'shirtGreen', 'shirtMustard', 'fleeceVest', 'fleeceVest'];

export function look(r, over = {}) {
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
export function person(P, x, y, dir, pal, pose = 'stand') {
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

// Robots: the staff that replaced everyone. Same scale as a person.
/** A robot, from above: boxy head, cyan visor, arms. Faces 'down' or 'up'. */
export const ROBOT = [
  '.aaaaaa.',
  'aAAAAAAa',
  'aAvvvvAa',
  'aAAAAAAa',
  'k.aaaa.k',
];
export function robot(P, x, y, dir = 'down', extra = []) {
  sprite(P, x, y, dir, ROBOT.concat(extra), { a: 'robotDark', A: 'robot', v: 'visor', k: 'robotLight', s: 'steel', o: 'soup', b: 'bread', r: 'angry' });
  P(x + 4, dir === 'down' ? y - 1 : y + 5 + extra.length, 'angry'); // antenna light
}

// ------------------------------------------------------------ noise marks

export const GLYPHS = {
  '!': ['.r.', '.r.', '.r.', '...', '.r.'],
  '?': ['rr.', '..r', '.r.', '...', '.r.'],
  '*': ['...', 'r.r', '.r.', 'r.r', '...'],
  '@': ['.rr', 'r.r', 'rrr', 'r..', '.rr'],
  '$': ['.rr', 'rr.', '.r.', '.rr', 'rr.'],
  '.': ['...', '...', '...', '...', '.r.'],
};

/** Speech bubble with up to three glyphs, tail at the bottom-left. */
export function bubble(P, R, S, x, y, text, colors = ['angry', 'ink', 'noise2'], size = 238) {
  const w = text.length * 4 + 3, h = 9;
  x = Math.max(1, Math.min(size - w - 1, x));
  R(x + 1, y, w - 2, 1, 'ink'); R(x + 1, y + h - 1, w - 2, 1, 'ink');
  R(x, y + 1, 1, h - 2, 'ink'); R(x + w - 1, y + 1, 1, h - 2, 'ink');
  R(x + 1, y + 1, w - 2, h - 2, 'paper');
  P(x + 2, y + h, 'ink'); P(x + 3, y + h, 'paper'); P(x + 4, y + h - 1, 'paper');
  P(x + 1, y + h + 1, 'ink'); P(x + 2, y + h + 1, 'ink');
  [...text].forEach((ch, i) => S(x + 2 + i * 4, y + 2, GLYPHS[ch], { r: colors[i % colors.length] }));
}

/** Shouting rays fanning out from (cx, cy) in direction (dx, dy). */
export function burst(P, cx, cy, dx, dy, c = 'noise') {
  const px = -dy, py = dx;
  for (const s of [-2, -1, 0, 1, 2]) {
    const ox = dx * 3 + px * s * 2, oy = dy * 3 + py * s * 2;
    const len = s === 0 ? 4 : Math.abs(s) === 1 ? 3 : 2;
    for (let t = 0; t < len; t++) P(cx + ox + (dx * 2 + px * s) * t / 2, cy + oy + (dy * 2 + py * s) * t / 2, c);
  }
}

/** Storm cloud with a lightning bolt and rain. */
export function gloom(P, S, x, y) {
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
export function vein(S, x, y) {
  S(x, y, ['rr.rr', 'r...r', '.....', 'r...r', 'rr.rr'], { r: 'angry' });
}

/** A sweat drop. */
export function sweat(P, x, y) {
  P(x, y, 'sweat'); P(x, y + 1, 'sweat'); P(x - 1, y + 1, 'sweat'); P(x, y + 2, 'shirtSky');
}

// ------------------------------------------------------------ 3 x 5 font

const F = (s) => s.split(' ');
/** Uppercase letters, digits and a little punctuation, 3 × 5 on a 4 px advance. */
export const FONT = {
  A: F('.r. r.r rrr r.r r.r'), B: F('rr. r.r rr. r.r rr.'), C: F('.rr r.. r.. r.. .rr'),
  D: F('rr. r.r r.r r.r rr.'), E: F('rrr r.. rr. r.. rrr'), F: F('rrr r.. rr. r.. r..'),
  G: F('.rr r.. r.r r.r .rr'), H: F('r.r r.r rrr r.r r.r'), I: F('rrr .r. .r. .r. rrr'),
  J: F('..r ..r ..r r.r .r.'), K: F('r.r r.r rr. r.r r.r'), L: F('r.. r.. r.. r.. rrr'),
  M: F('r.r rrr rrr r.r r.r'), N: F('rr. r.r r.r r.r r.r'), O: F('.r. r.r r.r r.r .r.'),
  P: F('rr. r.r rr. r.. r..'), Q: F('.r. r.r r.r rr. .rr'), R: F('rr. r.r rr. r.r r.r'),
  S: F('.rr r.. .r. ..r rr.'), T: F('rrr .r. .r. .r. .r.'), U: F('r.r r.r r.r r.r rrr'),
  V: F('r.r r.r r.r r.r .r.'), W: F('r.r r.r rrr rrr r.r'), X: F('r.r r.r .r. r.r r.r'),
  Y: F('r.r r.r .r. .r. .r.'), Z: F('rrr ..r .r. r.. rrr'),
  0: F('rrr r.r r.r r.r rrr'), 1: F('.r. rr. .r. .r. rrr'), 2: F('rr. ..r .r. r.. rrr'),
  3: F('rr. ..r .r. ..r rr.'), 4: F('r.r r.r rrr ..r ..r'), 5: F('rrr r.. rr. ..r rr.'),
  6: F('.rr r.. rrr r.r rrr'), 7: F('rrr ..r .r. .r. .r.'), 8: F('rrr r.r rrr r.r rrr'),
  9: F('rrr r.r rrr ..r rr.'),
  ' ': F('... ... ... ... ...'), '-': F('... ... rrr ... ...'), ':': F('... .r. ... .r. ...'),
  '#': F('r.r rrr r.r rrr r.r'), '/': F('..r ..r .r. r.. r..'), '>': F('r.. .r. ..r .r. r..'),
  '<': F('..r .r. r.. .r. ..r'), '+': F('... .r. rrr .r. ...'), ',': F('... ... ... .r. r..'),
  ...GLYPHS,
};

/** Draw a line of text with its top-left at (x, y). Returns its width. */
export function text(S, x, y, str, c = 'ink') {
  [...str].forEach((ch, i) => S(x + i * 4, y, FONT[ch] || FONT[' '], { r: c }));
  return str.length * 4 - 1;
}

/** A sign: lines of text on a board with a 1 px border. Returns its box. */
export function sign(R, S, x, y, lines, { bg = 'paper', fg = 'ink', edge = 'ink' } = {}) {
  const w = Math.max(...lines.map((l) => l.length)) * 4 + 3, h = lines.length * 6 + 3;
  R(x, y, w, h, edge); R(x + 1, y + 1, w - 2, h - 2, bg);
  lines.forEach((l, j) => text(S, x + 2 + Math.floor((w - 3 - (l.length * 4 - 1)) / 2), y + 2 + j * 6, l, fg));
  return { x, y, w, h };
}
