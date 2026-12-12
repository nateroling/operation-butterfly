// Layer 10: legend. The page's name and years, in the strip of city directly
// below the centre (bx 3–6, by 8, plus the old street above it): dead city
// ground (drawn below the smog by legendGround), the source's flagstone path
// running down the middle, NATE ROLING to its left and 2026 - to its right
// in the 3 × 5 font at 3×, and one figure, the same size as every other,
// walking up the path into the source.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash } from '../lib/rng.js';
import { person } from '../districts/figures.js';
import { blockFrame, bigText } from '../districts/frame.js';
import { CITY, PLAZA, GAP } from '../geometry.js';
import { stones, deadGround } from './plaza.js';

export const LEGEND = blockFrame(3, 8, 4, 1);
const { x0: X0, y0: Y0, w: W, h: H } = LEGEND; // 266, 686, 322 × 70
const NAME = 'NATE ROLING';
const YEARS = '2026 -';
const TOP = -CITY.street; // the strip runs up over the old street to meet the source
// The path: as wide as the source's own paths (GAP), on the page's centre
// line, running the whole height of the strip from the source to the street.
const PATH = { x0: PLAZA.x + Math.floor(PLAZA.size / 2) - GAP / 2 - X0, x1: PLAZA.x + Math.floor(PLAZA.size / 2) + GAP / 2 - 1 - X0 };

/**
 * The strip's ground: the same dead city ground as the corners outside the
 * source's curve. Its own layer below the smog, so the smog lies over it as
 * it does over the rest of the city.
 */
export const legendGround = {
  id: 'legend-ground',
  name: 'Legend ground',
  draw(d) {
    const { P } = d.at(X0, Y0);
    for (let y = TOP; y < H; y++) for (let x = 0; x < W; x++) P(x, y, deadGround(X0 + x, Y0 + y));
  },
};

export default {
  id: 'legend',
  name: 'Legend',
  draw(d) {
    const { P, R, SS } = d.at(X0, Y0);
    // The source's flagstone path, clean of smog, the whole way down.
    for (let y = TOP; y < H; y++) for (let x = PATH.x0; x <= PATH.x1; x++) {
      const { id, edge } = stones(X0 + x, Y0 + y);
      P(x, y, edge < 0.9 ? 'pavingJoint' : ['paving', 'paving', 'paving2', 'paving3'][Math.floor(hash(id, 3, 62) * 4)]);
    }

    // The name hugs the path from the left, the years from the right, with
    // the space to the right of the years left open for the end year.
    const width = (str) => str.length * 12 - 3;
    const ty = 24, gap = 9;
    bigText(SS, PATH.x0 - gap - width(NAME), ty, NAME, 'paper', 3, 'ink');
    bigText(SS, PATH.x1 + 1 + gap, ty, YEARS, 'paper', 3, 'ink');

    // The one walking in, the same size as everyone else in the source.
    const mid = Math.floor((PATH.x0 + PATH.x1) / 2);
    const fx = mid - 4, fy = 10;
    person(P, fx, fy, 'up', {
      S: 'shirtBlue', s: shade(palette.shirtBlue, 0.78), h: 'hairBrown', H: shade(palette.hairBrown, 1.25),
      f: 'skin1', k: 'skin1', E: 'ink', M: '#5A2A20', O: 'ink', B: 'courierTeal',
    }, 'stand');
    R(fx + 2, fy + 3, 4, 2, 'courierTeal'); R(fx + 2, fy + 3, 4, 1, shade(palette.courierTeal, 0.7)); // backpack
  },
};
