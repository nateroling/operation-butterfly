// Layer 1: ground. The city's streets: worn asphalt with patches, cracks and
// manholes, a sidewalk and curb along every block, and zebra crossings at
// some intersections and at the four entrances to the centre. No painted
// centre lines, so the street grid reads as part of the city rather than a
// diagram. Traffic and pedestrians are in art/districts/streets.js (city-life).
import { CITY, PAGE } from '../geometry.js';
import { hash } from '../lib/rng.js';
import { shade } from '../lib/color.js';
import { palette } from '../palette.js';

const { block: B, street: ST } = CITY;
const WALK = 3; // sidewalk width, including the curb

/** Zebra crossings: the centre's four entrances, plus a scatter of intersections. */
export const CROSSINGS = [
  { axis: 'h', y: 4 * B, x0: 410, x1: 443 }, // north entrance, across the street at y 336
  { axis: 'h', y: 8 * B, x0: 410, x1: 443 }, // south entrance, y 672
  { axis: 'v', x: 3 * B, y0: 494, y1: 527 }, // west entrance, x 252
  { axis: 'v', x: 7 * B, y0: 494, y1: 527 }, // east entrance, x 588
];
for (let by = 1; by < 13; by++) for (let bx = 1; bx < 10; bx++) {
  const x = bx * B, y = by * B;
  if (hash(bx, by, 101) < 0.35) CROSSINGS.push({ axis: 'h', y, x0: x + ST + 1, x1: x + ST + 6 }); // east side of the intersection
  if (hash(bx, by, 102) < 0.35) CROSSINGS.push({ axis: 'v', x, y0: y + ST + 1, y1: y + ST + 6 }); // south side
}

const patchy = shade(palette.street, 0.9), worn = shade(palette.street, 1.08);
const walk = palette.concrete, walk2 = shade(palette.concrete, 0.9), curb = shade(palette.concrete, 0.7);

export default {
  id: 'ground',
  name: 'Ground',
  draw({ fillAll, P, Ci }) {
    fillAll((x, y) => {
      const mx = x % B, my = y % B;
      const inStreetX = mx < ST, inStreetY = my < ST;
      if (!inStreetX && !inStreetY) return 'street'; // under a district
      // Sidewalk: within WALK px of a block edge, unless this is the middle of an intersection.
      const dX = inStreetX ? Math.min(mx + (x >= B ? 0 : 99), ST - 1 - mx) : 99; // distance to a block edge across x
      const dY = inStreetY ? Math.min(my + (y >= B ? 0 : 99), ST - 1 - my) : 99;
      const nearBlockX = inStreetX && !inStreetY, nearBlockY = inStreetY && !inStreetX;
      const d = nearBlockX ? dX : nearBlockY ? dY : 99;
      if (d < WALK) {
        if (d === WALK - 1) return curb;
        const along = nearBlockX ? y : x;
        return along % 7 === 0 ? walk2 : walk;
      }
      // Corners of intersections get a little sidewalk too.
      if (inStreetX && inStreetY && dX < WALK && dY < WALK) return dX === WALK - 1 || dY === WALK - 1 ? curb : walk;
      // Asphalt: worn, patched.
      const h = hash(x, y, 1);
      const patch = hash(Math.floor(x / 9), Math.floor(y / 7), 2) < 0.05;
      if (patch) return h < 0.1 ? 'asphalt' : patchy;
      return h < 0.06 ? 'asphaltLight' : h < 0.1 ? worn : 'street';
    });

    // Zebra crossings.
    for (const c of CROSSINGS) {
      if (c.axis === 'h') {
        for (let x = c.x0; x <= c.x1; x++) if ((x - c.x0) % 4 < 2) for (let y = c.y + WALK; y < c.y + ST - WALK; y++) P(x, y, 'laneMark');
      } else {
        for (let y = c.y0; y <= c.y1; y++) if ((y - c.y0) % 4 < 2) for (let x = c.x + WALK; x < c.x + ST - WALK; x++) P(x, y, 'laneMark');
      }
    }
    // Cracks and manholes.
    for (let n = 0; n < 90; n++) {
      let x = Math.floor(hash(n, 1, 3) * PAGE.w), y = Math.floor(hash(n, 2, 3) * PAGE.h);
      for (let t = 0; t < 8; t++) {
        if (x % B >= WALK && x % B < ST - WALK || y % B >= WALK && y % B < ST - WALK) {
          if ((x % B < ST) || (y % B < ST)) P(x, y, 'asphalt');
        }
        x += hash(n, t, 4) < 0.5 ? 1 : 0; y += hash(n, t, 5) < 0.5 ? 1 : -1;
      }
    }
    for (let by = 0; by < 14; by++) for (let bx = 0; bx < 11; bx++) {
      if (hash(bx, by, 6) < 0.5) continue;
      const horiz = hash(bx, by, 7) < 0.5;
      const cx = horiz ? bx * B + ST + 20 + Math.floor(hash(bx, by, 8) * 40) : bx * B + 7;
      const cy = horiz ? by * B + 7 : by * B + ST + 20 + Math.floor(hash(bx, by, 8) * 40);
      Ci(cx, cy, 2, 'asphalt'); P(cx, cy, 'steelDark'); P(cx - 1, cy, 'steelDark'); P(cx + 1, cy, 'steelDark');
    }
  },
};
