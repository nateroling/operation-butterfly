// District: the phone shrine, a plaza 4 blocks wide and 1 tall just north of
// the farm (bx 3–6, by 3). A giant smartphone lies face up in the middle
// like an altar, in landscape: 3:47, battery 2, a banner from WORK marked
// URGENT, and a red notification dot reading 99 hanging off its corner.
//
// The faithful kneel around it in ranks, faces lit, some prostrate. Candles.
// One has climbed onto the screen to scroll. A crew hauls the giant charging
// cable toward a plug in the east wall and can't quite reach. Signs: DO NOT
// DISTURB: OFF, SCREEN TIME 19H.
//
//   drawShrineFloor(d) → city-blocks (plaza, phone, cable, plug)
//   drawShrineLife(d)  → city-life   (worshippers, candles, signs)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { inRR } from '../lib/draw.js';
import { person, sign, text, look, sweat, burst } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const SHRINE = blockFrame(3, 3, 4, 1);
const { x0: X0, y0: Y0, w: W, h: H } = SHRINE; // 266, 266, 322 × 70
export const SHRINE_BOX = SHRINE.box;

const PH = { x0: 104, y0: 11, x1: 215, y1: 58 }; // the phone, 112 × 48, landscape
const SC = { x0: PH.x0 + 9, y0: PH.y0 + 4, x1: PH.x1 - 9, y1: PH.y1 - 4 };
const PLUG = { x: W - 14, y: 30 };

export function drawShrineFloor(d) {
  const { P, R, Ci, S, line } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = ((x / 7) | 0) + ((y / 7) | 0);
    P(x, y, x % 7 === 0 || y % 7 === 0 ? 'plaza2' : t % 2 ? 'plaza' : shade(palette.plaza, 1.04));
  }
  walls(P, W, H, 2, (ring) => (ring ? 'stone' : 'stone2'));

  // Glow on the plaza around the phone.
  for (let y = PH.y0 - 5; y <= PH.y1 + 5; y++) for (let x = PH.x0 - 5; x <= PH.x1 + 5; x++) {
    if (inRR(x, y, PH.x0, PH.y0, PH.x1, PH.y1, [9, 9, 9, 9])) continue;
    if (inRR(x, y, PH.x0 - 3, PH.y0 - 3, PH.x1 + 3, PH.y1 + 3, [12, 12, 12, 12]) && (x + y) % 2) P(x, y, 'officeGlass');
  }
  // The phone.
  for (let y = PH.y0; y <= PH.y1; y++) for (let x = PH.x0; x <= PH.x1; x++) if (inRR(x, y, PH.x0, PH.y0, PH.x1, PH.y1, [9, 9, 9, 9])) P(x, y, 'phoneBezel');
  for (let y = SC.y0; y <= SC.y1; y++) for (let x = SC.x0; x <= SC.x1; x++) P(x, y, x < SC.x0 + 40 ? 'phoneScreen2' : 'phoneScreen');
  R(PH.x0 + 3, PH.y0 + 16, 3, 16, 'ink'); // speaker
  R(PH.x1 - 5, PH.y0 + 18, 2, 12, 'chromeDark'); // home bar
  // Status bar: 3:47, battery 2.
  text(S, SC.x0 + 2, SC.y0 + 1, '3:47', 'paper');
  R(SC.x1 - 12, SC.y0 + 1, 10, 5, 'paper'); R(SC.x1 - 11, SC.y0 + 2, 8, 3, 'phoneScreen2'); R(SC.x1 - 11, SC.y0 + 2, 1, 3, 'notifRed'); P(SC.x1 - 2, SC.y0 + 3, 'paper');
  // The banner.
  R(SC.x0 + 2, SC.y0 + 8, 40, 14, 'paper');
  R(SC.x0 + 4, SC.y0 + 10, 4, 4, 'notifRed');
  text(S, SC.x0 + 10, SC.y0 + 10, 'WORK', 'ink');
  text(S, SC.x0 + 4, SC.y0 + 16, 'URGENT!!', 'notifRed');
  // App icons, each with its own little red dot.
  const APPS = ['notifRed', 'chipBlue', 'shirtGreen', 'neonYellow', 'neonPink', 'neonCyan', 'courierOrange', 'shirtSky', 'neonPurple', 'carGreen', 'hoodie2', 'angry'];
  APPS.forEach((c, k) => {
    const ix = SC.x0 + 47 + (k % 4) * 11, iy = SC.y0 + 4 + Math.floor(k / 4) * 12;
    R(ix + 1, iy, 7, 9, c); R(ix, iy + 1, 9, 7, c);
    R(ix + 3, iy + 3, 3, 3, shade(palette[c], 0.7));
    if (hash(k, 1, 2201) < 0.7) { R(ix + 7, iy - 1, 3, 3, 'notifRed'); P(ix + 8, iy, 'paper'); }
  });
  // The giant notification dot: 99.
  Ci(PH.x1 - 1, PH.y0 + 1, 8, 'paper'); Ci(PH.x1 - 1, PH.y0 + 1, 7, 'notifRed');
  text(S, PH.x1 - 4, PH.y0 - 1, '99', 'paper');

  // The charging cable: out the east end, snaking toward the plug, a few px short.
  const cy = Math.floor((PH.y0 + PH.y1) / 2);
  R(PH.x1 - 1, cy - 3, 4, 6, 'chrome');
  const pts = [[PH.x1 + 3, cy], [236, cy], [236, 52], [268, 52], [268, 34], [292, 34]];
  for (let k = 0; k < pts.length - 1; k++) {
    line(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 'cupWhite');
    line(pts[k][0] + 1, pts[k][1] + 1, pts[k + 1][0] + 1, pts[k + 1][1] + 1, 'chromeDark');
  }
  R(292, 31, 6, 7, 'cupWhite'); R(298, 32, 2, 1, 'chrome'); R(298, 35, 2, 1, 'chrome');
  // The outlet in the east wall.
  R(PLUG.x, PLUG.y - 1, 10, 10, 'cupWhite'); R(PLUG.x + 2, PLUG.y + 1, 3, 1, 'ink'); R(PLUG.x + 2, PLUG.y + 5, 3, 1, 'ink'); P(PLUG.x + 7, PLUG.y + 3, 'ink');
}

export function drawShrineLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(22100);
  const devotee = (x, y, dir, pose) => { const p = look(r); if (r() < 0.4) p.f = shade(palette[p.k], 1.15); person(P, x, y, dir, p, pose); };

  // Ranks of the faithful west of the altar, all facing it.
  for (let x = 30; x <= 92; x += 9) for (let y = 6; y <= 56; y += 10) {
    if (x < 52 && y < 30) continue; // room for the sign
    if (hash(x, y, 2210) < 0.12) continue;
    devotee(x, y, 'right', hash(x, y, 2211) < 0.3 ? 'slump' : x > 85 ? 'type' : 'phone');
  }
  // A row above and below the phone.
  for (let x = PH.x0 + 4; x <= PH.x1 - 20; x += 10) {
    devotee(x, 1, 'down', hash(x, 1, 2212) < 0.3 ? 'slump' : 'clutch');
    devotee(x + 3, 61, 'up', 'stand');
  }

  // Candles round the altar.
  for (let k = 0; k < 24; k++) {
    const t = (k / 24) * Math.PI * 2;
    const x = Math.round((PH.x0 + PH.x1) / 2 + Math.cos(t) * 62), y = Math.round((PH.y0 + PH.y1) / 2 + Math.sin(t) * 29);
    if (y < 3 || y > H - 4) continue;
    P(x, y, 'candle'); P(x, y + 1, 'candle'); P(x, y - 1, k % 2 ? 'neonYellow' : 'fire');
  }

  // One climbs onto the screen to scroll.
  person(P, SC.x0 + 18, SC.y0 + 26, 'right', look(r, { S: 'shirtPink', s: shade(palette.shirtPink, 0.78) }), 'clutch');
  for (let t = 0; t < 4; t++) P(SC.x0 + 12 - t * 2, SC.y0 + 30, 'paper');

  // The cable crew: hauling east, short by a few pixels.
  for (const x of [242, 254, 276]) person(P, x, x === 276 ? 25 : 45, 'right', look(r), 'type');
  sweat(P, 285, 23); burst(P, 301, 34, 1, 0, 'noise');
  say(P, R, S, 240, 6, 'PULL!', { fg: 'angry' });

  // Signs.
  sign(R, S, 5, 5, ['DO NOT', 'DISTURB:', 'OFF'], { bg: 'phoneBezel', fg: 'notifRed', edge: 'chromeDark' });
  sign(R, S, 5, 46, ['SCREEN', 'TIME 19H'], { bg: 'paper', fg: 'ink', edge: 'ink' });
  sign(R, S, 186, 1, ['1 NEW'], { bg: 'notifRed', fg: 'paper', edge: 'ink' });
}
