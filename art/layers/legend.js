// Layer 10: legend. The page's name and years, in the strip of city directly
// below the centre (bx 3–6, by 8): NATE ROLING 2026 -, set in the 3 × 5 font
// at 3×, on a bright lawn with flowerbeds and big trees, like the source. A path runs north from it to the centre's
// south entrance (page x ~410–443), and one figure, just arriving, walks up
// it into the centre, the same size as every other figure. Footprints behind.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash } from '../lib/rng.js';
import { person } from '../districts/figures.js';
import { blockFrame, bigText } from '../districts/frame.js';
import { CITY } from '../geometry.js';
import { bigTree } from './source-life.js';

export const LEGEND = blockFrame(3, 8, 4, 1);
const { x0: X0, y0: Y0, w: W, h: H } = LEGEND; // 266, 686, 322 × 70
const PATH = { x0: 145, x1: 176 }; // lines up with the centre's south entrance
const TITLE = 'NATE ROLING 2026 -';

export default {
  id: 'legend',
  name: 'Legend',
  draw(d) {
    const { P, R, SS } = d.at(X0, Y0);
    // Bright and cheery, like the source above it: lawn with flowerbeds
    // along the edges, and a paved path up the middle.
    const FLOWERS = ['heart', 'duck', 'chalkPink', 'paper', 'flowerBlue2', 'templeRedLight'];
    // The lawn runs up over the street (y −14..−1) to meet the source: no road between them.
    for (let y = -CITY.street; y < H; y++) for (let x = 0; x < W; x++) {
      const onPath = x >= PATH.x0 && x <= PATH.x1 && y < 36;
      const X = X0 + x, Y = Y0 + y;
      if (onPath) { P(x, y, y % 6 === 0 || (x - PATH.x0) % 8 === 0 ? 'pavingJoint' : 'paving3'); continue; }
      const edge = x < 4 || x >= W - 4 || y >= H - 4;
      if (edge && hash(X >> 1, Y >> 1, 3502) < 0.6) P(x, y, hash(X, Y, 3503) < 0.45 ? FLOWERS[Math.floor(hash(X, Y, 3504) * FLOWERS.length)] : 'flowerLeaf');
      else P(x, y, hash(X, Y, 3505) < 0.03 ? 'treeLight' : ['grass', 'grass2', 'grass3'][Math.floor(hash(X, Y, 43) * 3)]);
    }

    // The title.
    const tw = TITLE.length * 12 - 3;
    const tx = Math.floor((W - tw) / 2);
    bigText(SS, tx, 45, TITLE, 'ink', 3, 'flowerLeaf');

    // Footprints from the title up the path, and the one walking in.
    const mid = Math.floor((PATH.x0 + PATH.x1) / 2);
    for (let y = 40; y > 20; y -= 4) P(mid - 2 + ((y >> 2) % 2) * 3, y, 'pavingJoint');
    // Same size as everyone else in the source: just one more person arriving.
    const fx = mid - 4, fy = 10;
    person(P, fx, fy, 'up', {
      S: 'shirtBlue', s: shade(palette.shirtBlue, 0.78), h: 'hairBrown', H: shade(palette.hairBrown, 1.25),
      f: 'skin1', k: 'skin1', E: 'ink', M: '#5A2A20', O: 'ink', B: 'courierTeal',
    }, 'stand');
    // A backpack.
    R(fx + 2, fy + 3, 4, 2, 'courierTeal'); R(fx + 2, fy + 3, 4, 1, shade(palette.courierTeal, 0.7));

    // The big trees: one either side of the path, and big ones at both ends.
    const t = d.at(X0, Y0);
    bigTree(t, PATH.x0 - 20, 18, 11, 501, true);
    bigTree(t, PATH.x1 + 20, 18, 11, 502);
    bigTree(t, 24, 30, 15, 503);
    bigTree(t, W - 25, 30, 15, 504, true);
    bigTree(t, 70, 16, 9, 505);
    bigTree(t, W - 71, 16, 9, 506, true);
  },
};
