// District: the meeting rooms, a strip 4 blocks wide and 1 tall just north of
// the farm (bx 3–6, by 2), between the cloud and the phone shrine. Five glass
// boxes along a corridor, roof off, each packed past capacity with red-faced
// people around one table: SYNC, PRE-SYNC, SYNC RETRO, ALIGNMENT. One is on
// mute and shouting anyway. The last room holds a single calm person under a
// sign: COULD BE AN EMAIL. In the corridor: someone sprinting between
// back-to-backs with an open laptop, and a calendar with no white left on it.
//
//   drawMeetingsFloor(d) → city-blocks (floor, glass rooms, tables, calendar)
//   drawMeetingsLife(d)  → city-life   (the meetings)
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, rng } from '../lib/rng.js';
import { person, sign, look, vein, burst, sweat, bubble } from './figures.js';
import { blockFrame, walls, say } from './frame.js';

export const MEETINGS = blockFrame(3, 2, 4, 1);
const { x0: X0, y0: Y0, w: W, h: H } = MEETINGS; // 266, 182, 322 × 70
export const MEETINGS_BOX = MEETINGS.box;

const ROOMW = 54, ROOMH = 46, ROOMY = 12, PITCH = 60;
const NAMES = ['SYNC', 'PRE-SYNC', 'SYNC RETRO', 'ALIGNMENT', 'HUDDLE'];
const roomX = (k) => 5 + k * PITCH;
const CAL = { x: 305, y: 5 };

export function drawMeetingsFloor(d) {
  const { P, R, S } = d.at(X0, Y0);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, ((x >> 3) + (y >> 3)) % 2 ? 'meetFloor' : 'meetFloor2');
  walls(P, W, H, 3, (ring) => (ring === 1 ? 'officeWall' : 'officeWallDark'));
  R(3, H - 3, 12, 3, 'meetFloor'); // door, west end of the corridor

  NAMES.forEach((name, k) => {
    const x = roomX(k), y = ROOMY, calm = name === 'HUDDLE';
    R(x, y, ROOMW, ROOMH, 'glassEdge');
    R(x + 1, y + 1, ROOMW - 2, ROOMH - 2, 'officeGlass');
    R(x + 2, y + 2, ROOMW - 4, ROOMH - 4, calm ? 'carpet' : 'carpet2');
    R(x + 20, y + ROOMH - 1, 14, 1, 'meetFloor'); // glass door to the corridor
    const tw = calm ? 16 : 36, tx = x + Math.floor((ROOMW - tw) / 2), ty = y + 17;
    R(tx, ty, tw, 9, 'meetTable'); R(tx + 1, ty + 1, tw - 2, 7, shade(palette.meetTable, 1.15));
    R(x + ROOMW / 2 - 8, y + 2, 16, 2, 'monitor'); // wall screen
    sign(R, S, x + 1, 3, [name], { bg: 'paper', fg: 'ink', edge: 'glassEdge' });
  });

  // The calendar on the east wall: every slot booked, most twice.
  R(CAL.x, CAL.y, 13, 60, 'paper'); R(CAL.x, CAL.y, 13, 2, 'ink');
  for (let k = 0; k < 9; k++) {
    const y = CAL.y + 3 + k * 6;
    R(CAL.x + 1, y, 11, 5, hash(k, 1, 2301) < 0.8 ? 'angry' : 'shirtSky');
    if (hash(k, 2, 2301) < 0.6) R(CAL.x + 7, y, 5, 5, 'shirtPink');
  }
}

export function drawMeetingsLife(d) {
  const { P, R, S } = d.at(X0, Y0);
  const r = rng(23100);
  const suit = () => look(r, { f: r() < 0.7 ? 'angry' : undefined, M: 'angry2' });

  NAMES.forEach((name, k) => {
    const x = roomX(k), y = ROOMY;
    if (name === 'HUDDLE') {
      const calm = look(r, { S: 'shirtMustard', s: shade(palette.shirtMustard, 0.78), f: 'skin2', k: 'skin2', M: '#5A2A20' });
      person(P, x + 23, y + 27, 'up', calm, 'coffee');
      say(P, R, S, x + 4, y + 4, ['COULD BE', 'AN EMAIL'], { fg: 'ink' });
      return;
    }
    const tx = x + 9, ty = y + 17;
    for (let px = tx - 1; px <= tx + 28; px += 8) {
      person(P, px, ty - 7, 'down', suit(), hash(px, k, 2310) < 0.3 ? 'shout' : 'laptop');
      person(P, px + 2, ty + 10, 'up', suit(), hash(px, k, 2311) < 0.4 ? 'phone' : 'laptop');
    }
    person(P, x + 2, ty + 1, 'right', suit(), 'type');
    person(P, x + ROOMW - 8, ty + 1, 'left', suit(), 'type');
    if (k % 2 === 0) vein(S, x + 44, y + 4); else sweat(P, x + 46, y + 5);
    burst(P, tx + 18, ty + 4, 0, -1, 'noise');
  });
  say(P, R, S, roomX(2) + 6, ROOMY + 3, 'ON MUTE', { fg: 'angry' });
  bubble(P, R, S, roomX(1) + 30, ROOMY + 3, '!!', ['angry', 'angry'], W);
  bubble(P, R, S, roomX(3) + 30, ROOMY + 3, '?!', ['ink', 'angry'], W);

  // The corridor: someone sprinting between back-to-backs, laptop open.
  person(P, 284, 56, 'left', look(r, { f: 'angry' }), 'laptop');
  for (let t = 0; t < 4; t++) P(296 + t * 2, 58 + (t % 2), 'paper');
  sweat(P, 283, 55);
  person(P, 16, 60, 'right', suit(), 'phone');
}
