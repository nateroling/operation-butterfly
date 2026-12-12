// District: work from home, a suburb 4 blocks wide and 2 tall at the bottom
// of the page (bx 3–6, by 11–12). Eight houses, roofs off, every one of them
// on the same 9 AM all-hands. Every laptop shows the same grid of faces.
//
// Kitchen table, with a kid drawing on the laptop. A closet office among the
// coats. In bed. On a treadmill desk, sweating. A dog barking at the call
// (ON MUTE). Someone reading ACCESS REVOKED under a storm cloud. Camera off,
// asleep on the sofa. And the CEO's house: a pool, the CEO on a float with
// a laptop, telling everyone WE'RE ALL IN THIS TOGETHER.
//
//   drawWfhFloor(d) → city-blocks (lawns, hedges, houses, furniture)
//   drawWfhLife(d)  → city-life   (people, kid, dog, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, sweat, burst, gloom, sprite, text } from './figures.js';
import { blockFrame, say } from './frame.js';

export const WFH = blockFrame(3, 11, 4, 2);
const { x0: X0, y0: Y0, w: W, h: H } = WFH; // 266, 938, 322 × 154
export const WFH_BOX = WFH.box;

const CELL = { w: 80, h: 77 };
const cellX = (i) => 1 + i * CELL.w, cellY = (j) => j * CELL.h;
const HOUSE = (i, j) => ({ x: cellX(i) + 5, y: cellY(j) + 6, w: CELL.w - 10, h: CELL.h - 12 });

/** A laptop, 10 × 7, screen showing the call's grid of faces. */
function laptop(P, R, x, y, screen) {
  R(x, y, 10, 7, 'ink'); R(x + 1, y + 1, 8, 5, 'monitor');
  if (screen) { screen(x + 1, y + 1); return; }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { R(x + 1 + i * 2, y + 1 + j * 3, 2, 2, ['skin1', 'skin2', 'skin3', 'skin4'][(i + j * 2) % 4]); P(x + 1 + i * 2, y + 1 + j * 3, 'hairBrown'); }
  R(x + 1, y + 7, 8, 1, 'steelDark');
}

export function drawWfhFloor(d) {
  const { P, R, Ci } = d.at(X0, Y0);
  // Lawns and hedges.
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const hedge = (x - 1) % CELL.w < 2 || y % CELL.h < 2 || y === H - 1;
    P(x, y, hedge ? 'treeDark' : hash(x, y, 3401) < 0.3 ? 'lawn2' : 'lawn');
  }
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
    const k = j * 4 + i, Hs = HOUSE(i, j);
    const mansion = k === 7;
    // Walls and floor.
    R(Hs.x, Hs.y, Hs.w, Hs.h, 'buildingWallDark');
    R(Hs.x + 2, Hs.y + 2, Hs.w - 4, Hs.h - 4, k % 3 === 1 ? 'tile' : 'floorWood');
    for (let y = Hs.y + 2; y < Hs.y + Hs.h - 2; y += 4) if (k % 3 !== 1) R(Hs.x + 2, y, Hs.w - 4, 1, 'floorWood2');
    R(Hs.x + 28, Hs.y + Hs.h - 2, 12, 2, 'floorWood3'); // front door
    // Path to the street.
    R(Hs.x + 30, Hs.y + Hs.h, 8, CELL.h - Hs.h - 6 + 1, 'gravel');
    if (mansion) {
      // The pool fills the house's back half.
      R(Hs.x + 2, Hs.y + 2, Hs.w - 4, Hs.h - 4, 'tile');
      R(Hs.x + 6, Hs.y + 6, Hs.w - 12, 34, 'pool');
      for (let y = Hs.y + 8; y < Hs.y + 38; y += 5) for (let x = Hs.x + 8; x < Hs.x + Hs.w - 8; x += 7) R(x + (y % 2) * 3, y, 3, 1, 'poolDeep');
    }
  }
  // Every house: a kitchen counter along the back wall, a rug, plants, and
  // the week's deliveries piled inside the front door.
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) {
    const k = j * 4 + i, Hs = HOUSE(i, j);
    if (k === 7) continue;
    R(Hs.x + Hs.w - 6, Hs.y + 20, 4, 30, 'counter'); R(Hs.x + Hs.w - 5, Hs.y + 24, 2, 3, 'sink');
    if (k !== 1) for (let y = -5; y <= 5; y++) for (let x = -9; x <= 9; x++) if (x * x / 81 + y * y / 25 <= 1) P(Hs.x + 22 + x, Hs.y + Hs.h - 14 + y, (x + y) % 3 ? ['rug', 'vpRug', 'chipBlue', 'shirtGreen', 'casinoTeal', 'neonPurple', 'carRed'][k] : 'rug2');
    for (const [px, py] of [[Hs.x + 4, Hs.y + Hs.h - 7], [Hs.x + Hs.w - 7, Hs.y + 4]]) { R(px, py, 3, 3, 'potTerracotta'); P(px + 1, py - 1, k % 2 ? 'plantDead' : 'tree'); P(px, py - 2, k % 2 ? 'plantDead2' : 'treeLight'); P(px + 2, py - 2, k % 2 ? 'plantDead' : 'tree'); }
    for (let b = 0; b < 3 + (k % 3); b++) R(Hs.x + 42 + (b % 3) * 6, Hs.y + Hs.h - 8 - Math.floor(b / 3) * 5, 5, 4, b % 2 ? 'boxCardboard' : 'boxCardboard2');
  }
  // Furniture.
  const F = (i, j) => HOUSE(i, j);
  { const h = F(0, 0); R(h.x + 16, h.y + 20, 30, 16, 'meetTable'); R(h.x + h.w - 12, h.y + 4, 9, 12, 'fridge'); } // kitchen
  { const h = F(1, 0); // closet
    R(h.x + 4, h.y + 4, 30, 30, 'buildingWall'); R(h.x + 6, h.y + 6, 26, 26, 'floorWood2');
    for (let x = h.x + 7; x < h.x + 31; x += 2) { R(x, h.y + 7, 2, 7, ['shirtBlue', 'carRed', 'shirtGreen', 'shirtGrey', 'hoodie2', 'casinoGold'][(x >> 1) % 6]); }
    R(h.x + 44, h.y + 30, 20, 10, 'sofa'); }
  { const h = F(2, 0); R(h.x + 6, h.y + 8, 30, 40, 'mattress'); R(h.x + 6, h.y + 24, 30, 24, 'blanket'); R(h.x + 8, h.y + 10, 10, 6, 'paper'); R(h.x + 22, h.y + 10, 10, 6, 'paper'); } // bed
  { const h = F(3, 0); R(h.x + 20, h.y + 14, 16, 34, 'ink'); for (let y = h.y + 16; y < h.y + 46; y += 3) R(h.x + 21, y, 14, 1, 'steelDark'); R(h.x + 20, h.y + 12, 16, 3, 'desk'); } // treadmill desk
  { const h = F(0, 1); R(h.x + 30, h.y + 14, 22, 10, 'desk'); } // the dog's house
  { const h = F(1, 1); R(h.x + 10, h.y + 10, 30, 10, 'desk'); } // laid off
  { const h = F(2, 1); R(h.x + 8, h.y + 18, 40, 14, 'sofa'); R(h.x + 8, h.y + 18, 40, 3, shade(palette.sofa, 0.75)); R(h.x + 20, h.y + 38, 16, 8, 'meetTable'); } // sofa
  void Ci;
}

export function drawWfhLife(d) {
  const { P, R, Ci, S } = d.at(X0, Y0);
  const r = rng(34100);
  const H_ = (i, j) => HOUSE(i, j);

  // 0: kitchen table, a kid drawing on the laptop.
  { const h = H_(0, 0);
    laptop(P, R, h.x + 24, h.y + 24);
    person(P, h.x + 24, h.y + 37, 'up', look(r), 'stand');
    person(P, h.x + 37, h.y + 26, 'left', look(r, { S: 'shirtPink', s: shade(palette.shirtPink, 0.78) }), 'stand');
    for (let t = 0; t < 8; t++) { P(h.x + 24 + t, h.y + 26 + (t % 3), ['neonPink', 'shirtGreen', 'casinoGold'][t % 3]); }
    for (let t = 0; t < 12; t++) P(h.x + 4 + t, h.y + 50 + Math.round(Math.sin(t) * 2), 'chipBlue'); // on the wall, too
    say(P, R, S, h.x + 4, h.y + 4, 'MOM!', { fg: 'angry' }); }
  // 1: the closet office.
  { const h = H_(1, 0);
    person(P, h.x + 14, h.y + 18, 'up', look(r), 'stand'); laptop(P, R, h.x + 13, h.y + 15);
    sweat(P, h.x + 23, h.y + 19); }
  // 2: in bed.
  { const h = H_(2, 0);
    person(P, h.x + 16, h.y + 14, 'down', look(r, { S: 'shirtWhite', s: shade(palette.shirtWhite, 0.78) }), 'stand');
    R(h.x + 19, h.y + 20, 2, 4, 'tie');
    laptop(P, R, h.x + 15, h.y + 26);
    say(P, R, S, h.x + 38, h.y + 30, 'PANTS?', { fg: 'ink' }); }
  // 3: the treadmill desk.
  { const h = H_(3, 0);
    person(P, h.x + 24, h.y + 20, 'up', look(r, { f: 'angry' }), 'stand'); laptop(P, R, h.x + 23, h.y + 6);
    sweat(P, h.x + 22, h.y + 22); sweat(P, h.x + 33, h.y + 24); sweat(P, h.x + 28, h.y + 32);
    for (let t = 0; t < 3; t++) P(h.x + 27, h.y + 36 + t * 3, 'paper'); }
  // 4: the dog.
  { const h = H_(0, 1);
    laptop(P, R, h.x + 36, h.y + 15);
    person(P, h.x + 36, h.y + 26, 'up', look(r), 'clutch');
    sprite(P, h.x + 14, h.y + 24, 'right', ['.bb.', 'bbbb', 'bBBb', 'bBBb', 'bBBb', 'bbbb', '.EE.', '.nn.'], { b: 'floorWood3', B: 'boxCardboard2', E: 'ink', n: 'ink' });
    burst(P, h.x + 24, h.y + 26, 1, 0, 'noise');
    say(P, R, S, h.x + 24, h.y + 40, 'ON MUTE', { fg: 'ink' }); }
  // 5: ACCESS REVOKED.
  { const h = H_(1, 1);
    laptop(P, R, h.x + 20, h.y + 11, (x, y) => { R(x, y, 8, 5, 'angry'); R(x + 1, y + 2, 6, 1, 'paper'); });
    person(P, h.x + 20, h.y + 22, 'up', look(r), 'clutch');
    gloom(P, S, h.x + 18, h.y + 34);
    sign(R, S, h.x + 4, h.y + 46, ['ACCESS', 'REVOKED'], { bg: 'paper', fg: 'angry', edge: 'angry' }); }
  // 6: camera off, asleep on the sofa.
  { const h = H_(2, 1);
    person(P, h.x + 20, h.y + 19, 'right', look(r), 'slump');
    laptop(P, R, h.x + 23, h.y + 38, (x, y) => { R(x, y, 8, 5, 'ink'); P(x + 3, y + 2, 'angry'); });
    say(P, R, S, h.x + 4, h.y + 4, 'CAM OFF', { fg: 'ink' });
    say(P, R, S, h.x + 42, h.y + 12, 'ZZ', { fg: 'shirtSky' }); }
  // 7: the CEO, on a float, in the pool.
  { const h = H_(3, 1);
    Ci(h.x + 32, h.y + 22, 8, 'shirtPink'); Ci(h.x + 32, h.y + 22, 4, 'pool');
    person(P, h.x + 28, h.y + 16, 'down', look(r, { S: 'fleeceVest', s: shade(palette.fleeceVest, 0.78), f: 'skin1', k: 'skin1', M: '#5A2A20' }), 'stand');
    laptop(P, R, h.x + 27, h.y + 24);
    sign(R, S, h.x + 4, h.y + 44, ['ALL IN THIS', 'TOGETHER'], { bg: 'paper', fg: 'chipBlue', edge: 'chipBlue' });
    R(h.x + 52, h.y + 44, 10, 4, 'paper'); R(h.x + 52, h.y + 48, 10, 1, 'chromeDark'); } // a lounger

  // In most houses, a second person on a different call, in the corner.
  for (const [i, j, dx, dy, dir] of [[0, 0, 50, 40, 'up'], [1, 0, 46, 16, 'left'], [2, 0, 46, 6, 'down'], [3, 0, 46, 36, 'left'], [1, 1, 46, 26, 'left'], [2, 1, 6, 40, 'right']]) {
    const h = H_(i, j);
    person(P, h.x + dx, h.y + dy, dir, look(r), hash(i, j, 3410) < 0.5 ? 'headphones' : 'phone');
    if (hash(i, j, 3411) < 0.6) burst(P, h.x + dx + 4, h.y + dy + (dir === 'up' ? -1 : 9), 0, dir === 'up' ? -1 : 1, 'noise');
  }
  // A kid's toys in the kitchen, a cat on the bed, laundry in the closet house.
  { const h = H_(0, 0); for (let t = 0; t < 6; t++) P(h.x + 6 + t * 3, h.y + 44 + (t % 2), ['neonPink', 'casinoGold', 'chipBlue'][t % 3]); }
  { const h = H_(2, 0); R(h.x + 28, h.y + 40, 5, 3, 'hairGrey'); P(h.x + 33, h.y + 40, 'hairGrey'); }
  { const h = H_(1, 0); for (let t = 0; t < 9; t++) P(h.x + 12 + t, h.y + 42 + (t % 3), ['shirtBlue', 'paper', 'shirtPink'][t % 3]); }
  // The call itself, on a sign by the street: ALL HANDS 9AM.
  sign(R, S, 132, 70, ['ALL HANDS 9AM'], { bg: 'ink', fg: 'monitorGlow', edge: 'chromeDark' });
  void hash; void text;
}
