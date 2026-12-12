// District: the startup slot machine, a casino 2 blocks wide and 3 tall on
// the east side of the farm (bx 7–8, by 4–6). Roof off, red carpet with gold
// diamonds, a marquee of bulbs.
//
// At the top, the MEGA machine: JACKPOT: UNICORN. Two reels show rockets,
// the third is still spinning, and a founder hangs off the lever while his
// cofounders pray. The odds board beside it reads IPO 0, ACQ 1, PIVOT 9,
// DEAD 90. Across the aisle the fleece-vest guy sells chips for equity,
// sitting on the biggest pile in the room.
//
// Two banks of small machines: the AI row is mobbed (people queue behind
// the players, sweating), the old row (NFT, DAO, VR, IOT...) is a ghost town
// of cobwebs and one man asleep at the B2B machine. Down the bottom: a cash-
// out cage where the IPO window is closed, a roulette wheel to spin for your
// next pivot (every chip on AI), a barrel burning money, a short queue at the
// BRIDGE LOAN ATM, and a sign by the
// door: NO CLOCKS, NO WINDOWS, NO REVENUE. One founder leaves with a box;
// another walks in with a laptop.
//
// Two halves, so the layer stack stays honest:
//   drawSlotsFloor(d) → city-blocks (carpet, walls, machines, tables, cage)
//   drawSlotsLife(d)  → city-life   (people, robots, fire, chips, signs)
// Both draw in a local frame: (0, 0) is the casino's top-left corner.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { person, robot, bubble, burst, vein, sweat, sign, text, look, FONT } from './figures.js';

/** Which city blocks the casino covers (block indices). */
export const SLOTS = { bx: 7, by: 4, bw: 2, bh: 3 };
const X0 = SLOTS.bx * CITY.block + CITY.street; // 602
const Y0 = SLOTS.by * CITY.block + CITY.street; // 350
const W = SLOTS.bw * CITY.block - CITY.street; // 154
const H = SLOTS.bh * CITY.block - CITY.street; // 238

/** The casino on the page, inclusive. */
export const SLOTS_BOX = { x0: X0, y0: Y0, x1: X0 + W - 1, y1: Y0 + H - 1 };

const WALL = 3;
const MARQUEE = { x0: 20, y0: 4, x1: 133, y1: 19 };
const MEGA = { x0: 36, y0: 22, x1: 115, y1: 66 };
const REELS = [44, 67, 90]; // reel x, 20 px wide each
const REEL = { y0: 35, h: 20, w: 20 };
const LEVER = { x: 117, top: 28, knob: 45 };
const CHIPS = { x0: 128, y0: 30, x1: 149, y1: 50 }; // the VC's felt table

// Two banks of small machines, eight to a row.
const SM = { w: 14, h: 14, pitch: 17, x0: 9 };
const smX = (i) => SM.x0 + i * SM.pitch;
const ROW_A = { players: 84, machines: 91, labels: ['AI', 'AI', 'GPT', 'AI', 'AGI', 'AI', 'LLM', 'AI'] };
const ROW_B = { players: 114, machines: 121, labels: ['NFT', 'DAO', 'VR', 'IOT', 'APP', 'B2B', 'D2C', 'ETH'] };

const CAGE = { x0: 4, y0: 146, x1: 60, y1: 163 };
const TABLE = { x0: 86, y0: 152, x1: 150, y1: 194 };
const WHEEL = { x: 105, y: 168, r: 13 };
const BETS = { x: 124, y: 155, w: 24, h: 9, labels: ['AI', 'B2B', 'D2C', 'VR'] };
const BARREL = { x: 22, y: 202 };
const DOOR = { x0: 63, x1: 86 };
const ATM = { x: 52, y: 186 };

// Little reel icons, 3 × 3.
const ICONS = ['angry', 'ink', 'casinoGold', 'neonPink', 'shirtGreen', 'neonCyan'];

// Big reel icons, 8 × 8, drawn at 2×.
const ROCKET = [
  '...rr...',
  '..rwwr..',
  '..wbbw..',
  '..wbbw..',
  '..wwww..',
  '.rwwwwr.',
  'rr.oo.rr',
  '...yy...',
];
const ROCKET_PAL = { r: 'angry', w: 'chromeDark', b: 'neonCyan', o: 'neonOrange', y: 'neonYellow' };

const HOODIES = ['hoodie', 'hoodie', 'hoodie2', 'shirtGrey', 'shirtNavy', 'shirtBlue', 'shirtWhite'];
function founder(r, over = {}) {
  const S = pick(HOODIES, r());
  return look(r, { S, s: shade(palette[S], 0.78), ...over });
}

// ------------------------------------------------------------ the floor

export function drawSlotsFloor(d) {
  const { P, R, Ci, S, SS, line } = d.at(X0, Y0);

  // Casino carpet: deep red, gold diamonds, teal dots. Designed so you never look down.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const m = Math.abs((x % 12) - 6) + Math.abs((y % 12) - 6);
    const tile = ((x >> 2) + (y >> 2)) % 2;
    P(x, y, m === 5 ? 'casinoWall2' : m === 0 ? 'casinoGoldDark' : m === 1 && (x + y) % 2 ? 'casinoTeal' : tile ? 'casinoRed' : 'casinoRed2');
  }

  // Walls with chaser bulbs. No windows.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ring = Math.min(x, y, W - 1 - x, H - 1 - y);
    if (ring >= WALL) continue;
    const t = x === ring || W - 1 - x === ring ? y : x;
    if (ring === 1 && t % 5 === 0) P(x, y, t % 10 ? 'neonYellow' : 'casinoGold');
    else P(x, y, ring === 1 ? 'casinoWall2' : 'casinoWall');
  }
  // The door, south wall.
  R(DOOR.x0, H - WALL, DOOR.x1 - DOOR.x0 + 1, WALL, 'casinoRed');
  R(DOOR.x0 - 1, H - WALL, 1, WALL, 'casinoGold'); R(DOOR.x1 + 1, H - WALL, 1, WALL, 'casinoGold');

  // ---- Marquee: STARTUP SLOTS in bulbs.
  const M = MARQUEE;
  R(M.x0, M.y0, M.x1 - M.x0 + 1, M.y1 - M.y0 + 1, 'casinoWall');
  for (let x = M.x0; x <= M.x1; x++) { if (x % 3 === 0) { P(x, M.y0, 'neonYellow'); P(x, M.y1, 'neonYellow'); } }
  for (let y = M.y0; y <= M.y1; y++) { if (y % 3 === 0) { P(M.x0, y, 'neonYellow'); P(M.x1, y, 'neonYellow'); } }
  const title = 'STARTUP SLOTS';
  const tx = M.x0 + Math.floor((M.x1 - M.x0 + 1 - (title.length * 8 - 2)) / 2);
  [...title].forEach((ch, i) => {
    const g = FONT[ch] || FONT[' '];
    SS(tx + i * 8 + 1, M.y0 + 3, g, { r: 'casinoWall2' }, 2);
    SS(tx + i * 8, M.y0 + 2, g, { r: i < 7 ? 'neonYellow' : 'neonPink' }, 2);
  });

  // ---- The MEGA machine.
  const G = MEGA;
  R(G.x0, G.y0, G.x1 - G.x0 + 1, G.y1 - G.y0 + 1, 'slotBodyDark');
  R(G.x0 + 1, G.y0 + 1, G.x1 - G.x0 - 1, G.y1 - G.y0 - 1, 'slotBody');
  for (let x = G.x0 + 1; x < G.x1; x++) { P(x, G.y0 + 1, x % 4 ? 'casinoGold' : 'neonYellow'); P(x, G.y1 - 1, x % 4 ? 'casinoGold' : 'neonYellow'); }
  R(G.x0 + 3, G.y0 + 3, G.x1 - G.x0 - 5, 9, 'ledBlack');
  text(S, G.x0 + 8, G.y0 + 5, 'JACKPOT: UNICORN', 'neonYellow');
  // Reel window.
  R(REELS[0] - 3, REEL.y0 - 2, REELS[2] + REEL.w - REELS[0] + 6, REEL.h + 4, 'chrome');
  R(REELS[0] - 2, REEL.y0 - 1, REELS[2] + REEL.w - REELS[0] + 4, REEL.h + 2, 'chromeDark');
  REELS.forEach((rx, k) => {
    R(rx, REEL.y0, REEL.w, REEL.h, 'reelWhite');
    R(rx, REEL.y0, REEL.w, 1, 'shirtGrey'); R(rx, REEL.y0 + REEL.h - 1, REEL.w, 1, 'shirtGrey');
    if (k < 2) {
      SS(rx + 2, REEL.y0 + 2, ROCKET, ROCKET_PAL, 2);
    } else { // the third reel, still spinning
      for (let y = 1; y < REEL.h - 1; y++) {
        const band = Math.floor((y + 1) / 3) % 4;
        const c = ['angry', 'reelWhite', 'casinoGold', 'smoke'][band];
        for (let x = 2; x < REEL.w - 2; x++) if (c !== 'reelWhite' && (x + y) % 3) P(rx + x, REEL.y0 + y, c);
      }
    }
  });
  // Payline arrows.
  for (const [x, dx] of [[REELS[0] - 6, 1], [REELS[2] + REEL.w + 5, -1]]) {
    for (let t = 0; t < 3; t++) R(x + dx * t, REEL.y0 + 10 - t, 1, 1 + t * 2, 'neonYellow');
  }
  // Credits, and an empty tray.
  R(G.x0 + 8, G.y1 - 10, 40, 7, 'ledBlack');
  text(S, G.x0 + 9, G.y1 - 9, 'CREDIT 0', 'angry');
  R(G.x0 + 52, G.y1 - 9, 22, 6, 'chromeDark'); R(G.x0 + 53, G.y1 - 8, 20, 4, 'steelDark');
  P(G.x0 + 60, G.y1 - 6, 'casinoGold'); // one coin
  // The lever, pulled all the way down.
  R(LEVER.x - 1, LEVER.top - 2, 3, 4, 'chromeDark');
  line(LEVER.x, LEVER.top, LEVER.x, LEVER.knob, 'chrome');
  line(LEVER.x + 1, LEVER.top, LEVER.x + 1, LEVER.knob, 'chromeDark');

  // ---- The VC's chip table: green felt.
  const C = CHIPS;
  R(C.x0, C.y0, C.x1 - C.x0 + 1, C.y1 - C.y0 + 1, 'feltDark');
  R(C.x0 + 1, C.y0 + 1, C.x1 - C.x0 - 1, C.y1 - C.y0 - 1, 'felt');
  R(C.x0 + 3, C.y0 + 3, C.x1 - C.x0 - 5, 1, 'casinoGold');

  // ---- Small machines.
  for (const [row, lit] of [[ROW_A, true], [ROW_B, false]]) {
    row.labels.forEach((lab, i) => smallMachine(d, smX(i), row.machines, lab, lit, i + (lit ? 0 : 20)));
  }

  // ---- The cash-out cage.
  const K = CAGE;
  R(K.x0, K.y0, K.x1 - K.x0 + 1, K.y1 - K.y0 + 1, 'steelDark');
  R(K.x0 + 1, K.y0 + 1, K.x1 - K.x0 - 1, K.y1 - K.y0 - 6, 'concrete');
  R(K.x0, K.y1 - 4, K.x1 - K.x0 + 1, 5, 'counter'); R(K.x0, K.y1, K.x1 - K.x0 + 1, 1, 'deskEdge');
  for (let x = K.x0 + 2; x < K.x1; x += 3) line(x, K.y0 + 1, x, K.y1 - 5, 'brass');
  R(K.x0, K.y0, K.x1 - K.x0 + 1, 1, 'brass');

  // ---- Pivot roulette.
  const T = TABLE;
  R(T.x0 + 1, T.y0, T.x1 - T.x0 - 1, T.y1 - T.y0 + 1, 'feltDark');
  R(T.x0, T.y0 + 1, T.x1 - T.x0 + 1, T.y1 - T.y0 - 1, 'feltDark');
  R(T.x0 + 1, T.y0 + 1, T.x1 - T.x0 - 1, T.y1 - T.y0 - 1, 'felt');
  Ci(WHEEL.x, WHEEL.y, WHEEL.r + 1, 'casinoGoldDark');
  for (let y = -WHEEL.r; y <= WHEEL.r; y++) for (let x = -WHEEL.r; x <= WHEEL.r; x++) {
    const q = x * x + y * y;
    if (q > WHEEL.r * WHEEL.r) continue;
    const wedge = Math.floor(((Math.atan2(y, x) + Math.PI) / (2 * Math.PI)) * 16) % 16;
    P(WHEEL.x + x, WHEEL.y + y, q < 36 ? 'casinoGoldDark' : wedge === 0 ? 'shirtGreen' : wedge % 2 ? 'angry' : 'ink');
  }
  Ci(WHEEL.x, WHEEL.y, 2, 'casinoGold'); P(WHEEL.x, WHEEL.y, 'chrome');
  // Betting board: one column of pivots.
  BETS.labels.forEach((lab, k) => {
    const y = BETS.y + k * (BETS.h + 1);
    R(BETS.x, y, BETS.w, BETS.h, 'reelWhite'); R(BETS.x + 1, y + 1, BETS.w - 2, BETS.h - 2, 'feltDark');
    text(S, BETS.x + 2, y + 2, lab, 'reelWhite');
  });

  // ---- The ATM.
  R(ATM.x, ATM.y, 12, 10, 'steelDark'); R(ATM.x + 1, ATM.y + 1, 10, 8, 'steel');
  R(ATM.x + 2, ATM.y + 6, 8, 3, 'monitor'); R(ATM.x + 3, ATM.y + 7, 6, 1, 'monitorGlow'); R(ATM.x + 3, ATM.y + 2, 6, 2, 'ledBlack');

  // ---- The burn barrel.
  Ci(BARREL.x, BARREL.y, 6, 'barrel'); Ci(BARREL.x, BARREL.y, 4, 'ink');
  void C;
}

/** One small slot machine, seen from above, its screen to the north where the player sits. */
function smallMachine(d, x, y, label, lit, salt) {
  const { P, R, S } = d.at(X0, Y0);
  R(x, y, SM.w, SM.h, 'slotBodyDark');
  R(x + 1, y + 1, SM.w - 2, SM.h - 2, lit ? 'slotBody' : 'slotDead');
  R(x + 1, y, SM.w - 2, 2, 'chromeDark'); // coin tray, player side
  for (let k = 0; k < 3; k++) {
    const rx = x + 1 + k * 4;
    R(rx, y + 2, 4, 5, lit ? 'reelWhite' : 'smoke');
    if (lit) { R(rx + 1, y + 3, 2, 3, pick(ICONS, hash(salt, k, 1501))); }
  }
  R(x + 1, y + 7, SM.w - 2, 6, 'ledBlack');
  const tw = label.length * 4 - 1;
  text(S, x + Math.floor((SM.w - tw) / 2), y + 8, label, lit ? 'neonYellow' : 'smoke');
  // Lever on the east side.
  P(x + SM.w, y + 3, 'chromeDark'); P(x + SM.w, y + 4, 'chrome'); P(x + SM.w, y + 5, 'chrome');
  P(x + SM.w + 1, y + 2, lit ? 'angry' : 'angry2');
}

// ------------------------------------------------------------ the life

export function drawSlotsLife(d) {
  const { P, R, Ci, S, line } = d.at(X0, Y0);
  const r = rng(15100);

  // ---- Coins on the carpet, mostly where people lost them.
  for (let n = 0; n < 40; n++) {
    const x = WALL + Math.floor(hash(n, 1, 1510) * (W - 2 * WALL)), y = 70 + Math.floor(hash(n, 2, 1510) * 160);
    P(x, y, 'casinoGold'); if (n % 3 === 0) P(x + 1, y, 'casinoGoldDark');
  }

  // ---- The MEGA machine.
  // The odds, posted honestly, ignored completely.
  sign(R, S, 4, 24, ['ODDS', 'IPO   0', 'ACQ   1', 'PIVOT 9', 'DEAD 90'], { bg: 'ledBlack', fg: 'neonYellow', edge: 'casinoGold' });
  // The founder on the lever, facing left, hanging off it.
  const lp = founder(r, { f: 'angry', M: 'angry2' });
  person(P, LEVER.x + 3, 40, 'left', lp, 'type');
  Ci(LEVER.x + 1, LEVER.knob, 2, 'angry'); P(LEVER.x, LEVER.knob - 1, 'paper');
  sweat(P, LEVER.x + 10, 38); vein(S, LEVER.x + 4, 32);
  // The cofounders, in front of the machine: two praying, one filming, one can't look.
  const crowd = [[40, 'clutch'], [52, 'phone'], [64, 'clutch'], [77, 'stand'], [89, 'clutch'], [101, 'phone']];
  for (const [x, pose] of crowd) person(P, x, 69, 'up', founder(r), pose);
  person(P, 22, 70, 'down', founder(r), 'clutch'); // can't look
  burst(P, 92, 67, 0, -1, 'neonYellow');

  // ---- The VC, fleece vest, selling chips for equity.
  const vc = look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' });
  person(P, 135, 21, 'down', vc, 'type');
  // His pile, and the chips going out.
  for (let n = 0; n < 34; n++) {
    const x = CHIPS.x0 + 3 + (n % 8) * 2, y = CHIPS.y0 + 6 + Math.floor(n / 8) * 3;
    Ci(x, y, 1, pick(['angry', 'chipBlue', 'casinoGold', 'ink', 'reelWhite'], hash(n, 1, 1520)));
  }
  sign(R, S, 121, 53, ['CHIPS', '4 EQUITY'], { bg: 'felt', fg: 'reelWhite', edge: 'casinoGold' });

  // ---- Row A: AI machines, mobbed.
  ROW_A.labels.forEach((lab, i) => {
    const x = smX(i), hot = lab === 'AI';
    const pal = founder(r);
    person(P, x + 3, ROW_A.players, 'down', pal, hot && i % 2 ? 'shout' : 'type');
    if (hot) { // someone waiting behind, too close
      person(P, x + 1 + (i % 3) * 2, ROW_A.players - 6, 'down', founder(r), i % 3 === 1 ? 'phone' : 'clutch');
      if (i % 2) sweat(P, x + 1, ROW_A.players + 1);
    }
    if (pal.f === 'angry') vein(S, x + 8, ROW_A.players - 2);
  });
  bubble(P, R, S, smX(3) - 2, ROW_A.players - 16, '$$', ['shirtGreen', 'shirtGreen'], W);
  bubble(P, R, S, smX(5) + 4, ROW_A.players - 16, '!?', ['angry', 'ink'], W);
  // Lights on the AI row.
  for (let i = 0; i < 8; i++) if (ROW_A.labels[i] === 'AI') { P(smX(i) + 2, ROW_A.machines + SM.h, 'neonYellow'); P(smX(i) + 11, ROW_A.machines + SM.h, 'neonPink'); }

  // ---- Row B: last cycle's machines. Cobwebs.
  ROW_B.labels.forEach((lab, i) => {
    const x = smX(i), y = ROW_B.machines;
    for (let t = 0; t < 4; t++) { P(x + t, y + 3 - t, 'cobweb'); P(x + SM.w - 1 - t, y + t, 'cobweb'); }
    P(x + 1, y + 1, 'cobweb'); P(x + SM.w - 2, y + 1, 'cobweb'); P(x + 2, y + 2, 'cobweb');
  });
  // NFT: out of order.
  { const x = smX(0), y = ROW_B.machines; line(x, y + 1, x + SM.w - 1, y + SM.h - 2, 'neonYellow'); line(x, y + SM.h - 2, x + SM.w - 1, y + 1, 'neonYellow'); }
  // The one regular: asleep at B2B. And a believer at the ETH machine.
  person(P, smX(5) + 3, ROW_B.players - 1, 'down', founder(r, { h: 'hairGrey', H: 'smoke' }), 'slump');
  P(smX(5) + 12, ROW_B.players - 3, 'paper'); P(smX(5) + 14, ROW_B.players - 5, 'paper'); P(smX(5) + 15, ROW_B.players - 5, 'paper');
  person(P, smX(7) + 3, ROW_B.players, 'down', founder(r, { S: 'shirtMustard', s: shade(palette.shirtMustard, 0.78) }), 'type');
  bubble(P, R, S, smX(7) - 4, ROW_B.players - 12, '?', ['ink'], W);

  // ---- The cash-out cage. A robot teller, and the IPO window is shut.
  robot(P, 49, CAGE.y0 + 3, 'down');
  sign(R, S, 6, CAGE.y0 + 2, ['IPO WINDOW', 'CLOSED'], { bg: 'paper', fg: 'angry', edge: 'angry' });
  sign(R, S, 15, CAGE.y1 + 3, ['CASH OUT'], { bg: 'casinoWall', fg: 'casinoGold', edge: 'casinoGold' });
  const waiting = founder(r);
  person(P, 50, CAGE.y1 + 3, 'up', waiting, 'ticket');

  // ---- A robot waiter with free kombucha.
  robot(P, 66, 146, 'down', ['.ssssss.', '.o.b.o..']);
  // (the extra rows are a tray)

  // ---- Pivot roulette.
  sign(R, S, 92, 140, ['SPIN TO PIVOT'], { bg: 'casinoWall', fg: 'neonYellow', edge: 'casinoGold' });
  P(WHEEL.x + 8, WHEEL.y - 7, 'paper'); P(WHEEL.x + 9, WHEEL.y - 7, 'reelWhite'); // the ball
  robot(P, 76, 161, 'right'); // croupier
  // Every chip on AI.
  for (let n = 0; n < 14; n++) Ci(BETS.x + 15 + (n % 4) * 2, BETS.y + 3 + Math.floor(n / 4) * 2, 1, pick(['angry', 'chipBlue', 'casinoGold', 'reelWhite'], hash(n, 2, 1520)));
  for (const [x, pose] of [[94, 'clutch'], [108, 'stand'], [122, 'phone'], [136, 'clutch']]) person(P, x, TABLE.y1 + 3, 'up', founder(r), pose);

  // ---- The burn barrel: someone feeding it cash.
  const B = BARREL;
  for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y <= 10 && hash(x, y, 1530) < 0.8) P(B.x + x, B.y + y, (x + y) % 2 ? 'fire' : 'neonYellow');
  for (let k = 0; k < 7; k++) P(B.x + 2 + Math.round(Math.sin(k) * 2), B.y - 6 - k * 2, 'smoke');
  for (const [dx, dy] of [[9, -4], [12, 2], [6, -9], [-8, -7], [4, -12]]) { R(B.x + dx, B.y + dy, 3, 2, 'cashGreen'); P(B.x + dx + 1, B.y + dy, 'cashGreen2'); }
  person(P, B.x + 14, B.y - 3, 'left', founder(r), 'type');
  sign(R, S, 6, B.y + 10, ['BURN RATE'], { bg: 'ledBlack', fg: 'fire', edge: 'fire' });

  // ---- The ATM: bridge loans. A short, quiet queue.
  sign(R, S, 40, 176, ['BRIDGE LOAN'], { bg: 'ledBlack', fg: 'cashGreen', edge: 'steel' });
  person(P, ATM.x + 2, ATM.y + 12, 'up', founder(r), 'type');
  person(P, ATM.x + 2, ATM.y + 19, 'up', founder(r), 'phone');

  // ---- The door: one out with a box, one in with a laptop.
  const out = founder(r, { f: pick(['skin1', 'skin2', 'skin3'], r()), M: '#5A2A20' });
  out.B = 'boxCardboard'; out.g = 'monitor'; out.P = 'plantDead'; out.d = 'paper';
  person(P, DOOR.x0 + 2, H - 10, 'down', out, 'box');
  person(P, DOOR.x0 + 4, H + 3, 'down', founder(r), 'stand');
  person(P, DOOR.x1 - 9, H - 9, 'up', founder(r, { f: 'skin2', k: 'skin2', M: '#5A2A20' }), 'laptop');
  sign(R, S, DOOR.x0 + 2, H - 22, ['EXIT'], { bg: 'exitGreen', fg: 'paper', edge: 'dumpsterDark' });
  sign(R, S, 99, 211, ['NO CLOCKS', 'NO WINDOWS', 'NO REVENUE'], { bg: 'casinoWall', fg: 'casinoGold', edge: 'casinoGold' });
}
