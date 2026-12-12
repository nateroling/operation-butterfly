// The streets between the districts: traffic and people on foot, drawn in
// the city-life layer over art/layers/ground.js. Cars sit in the road
// between sidewalks, one or two to a block; people cross at the zebra
// crossings, and at the centre's four entrances they walk in from the city.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash, pick, rng } from '../lib/rng.js';
import { CITY } from '../geometry.js';
import { CROSSINGS } from '../layers/ground.js';
import { person, look } from './figures.js';
import { car, CAR_COLORS } from './frame.js';

const { block: B, street: ST } = CITY;
const ROAD = 3; // road starts 3 px in from the block edge

// Spots where districts already put people in the street; keep traffic out.
const KEEP_OUT = [
  [190, 248, 352, 268], // the breadlines' queue tail
  [596, 244, 850, 268], // keynote exits
  [630, 584, 700, 604], // casino door
];
// Every district, as block rectangles [bx, by, bw, bh]: streets inside a
// district are built over, so nothing drives there. [3, 7.9, 4, 0.2] is the
// lawn that replaced the street between the source and the name plaza.
const DISTRICTS = [
  [0, 0, 3, 3], [3, 0, 4, 2], [7, 0, 3, 3], [3, 2, 4, 1], [0, 3, 3, 1], [3, 3, 4, 1], [7, 3, 3, 1],
  [0, 4, 2, 2], [2, 4, 1, 3], [3, 4, 4, 4], [7, 4, 2, 3], [9, 4, 1, 5], [0, 6, 2, 1], [0, 7, 3, 2],
  [7, 7, 2, 2], [3, 8, 4, 1], [3, 7.9, 4, 0.2], [0, 9, 3, 1], [3, 9, 4, 2], [7, 9, 3, 1], [0, 10, 3, 3], [3, 11, 4, 2], [7, 10, 3, 3],
].map(([bx, by, bw, bh]) => [bx * B + ST, by * B + ST, (bx + bw) * B, (by + bh) * B]);
const hit = (list, x0, y0, x1, y1) => list.some(([a, b, c, d]) => x0 < c && x1 > a && y0 < d && y1 > b);
const crossBoxes = CROSSINGS.map((c) => (c.axis === 'h' ? [c.x0 - 2, c.y, c.x1 + 2, c.y + ST] : [c.x, c.y0 - 2, c.x + ST, c.y1 + 2]));
const blocked = (x0, y0, x1, y1) => hit(KEEP_OUT, x0, y0, x1, y1) || hit(DISTRICTS, x0, y0, x1, y1) || hit(crossBoxes, x0, y0, x1, y1);

export function drawStreetsLife(d) {
  const { P } = d;
  const r = rng(36100);
  const paint = (c) => [c, shade(palette[c], 0.85)];

  // Horizontal streets.
  for (let by = 0; by <= 13; by++) for (let bx = 0; bx < 10; bx++) {
    const y = by * B + ROAD, x0 = bx * B + ST;
    [10, 42].forEach((off, k) => {
      if (hash(bx, by, 3601 + k) > 0.42) return;
      const x = x0 + off;
      if (blocked(x, y, x + 13, y + 8) || y + 8 > 1100) return;
      const [c, roof] = paint(pick(CAR_COLORS, hash(bx, by, 3603 + k)));
      car(P, x, y, hash(bx, by, 3605 + k) < 0.5 ? 'left' : 'right', c, roof);
    });
  }
  // Vertical streets.
  for (let bx = 0; bx <= 10; bx++) for (let by = 0; by < 13; by++) {
    const x = bx * B + ROAD, y0 = by * B + ST;
    [12, 44].forEach((off, k) => {
      if (hash(bx, by, 3611 + k) > 0.35) return;
      const y = y0 + off;
      if (blocked(x, y, x + 8, y + 13) || x + 8 > 850) return;
      const [c, roof] = paint(pick(CAR_COLORS, hash(bx, by, 3613 + k)));
      car(P, x, y, hash(bx, by, 3615 + k) < 0.5 ? 'up' : 'down', c, roof);
    });
  }

  // People on the crossings. At the centre's entrances (walkIn), two walk in.
  CROSSINGS.forEach((c, k) => {
    const entrance = Boolean(c.walkIn);
    if (!entrance && hash(k, 1, 3620) > 0.5) return;
    const box = c.axis === 'h' ? [c.x0, c.y + 1, c.x1, c.y + ST - 1] : [c.x + 1, c.y0, c.x + ST - 1, c.y1];
    if (hit(DISTRICTS, ...box) || hit(KEEP_OUT, ...box)) return;
    const n = entrance ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const p = look(r);
      if (entrance) p.f = p.k; // calm on the way in
      if (c.axis === 'h') {
        const x = c.x0 + (entrance ? 6 + i * 14 : 0);
        person(P, x, c.y + ROAD + 1, c.walkIn || (k % 2 ? 'down' : 'up'), p, 'stand');
      } else {
        const y = c.y0 + (entrance ? 6 + i * 14 : 0);
        person(P, c.x + ROAD, y, c.walkIn || (k % 2 ? 'right' : 'left'), p, 'stand');
      }
    }
  });
}
