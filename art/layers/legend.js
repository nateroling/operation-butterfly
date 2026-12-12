// Layer 10: legend. The page's name and years, in the strip of city directly
// below the centre (bx 3–6, by 8): NATE ROLING 2026 -, set in the 3 × 5 font
// at 3×, on a bright lawn with flowerbeds and big trees, like the source.
// A flagstone path, the source's own width and texture, runs the whole height
// of the lawn on the page's centre line, and one figure, the same size as
// every other, walks up it into the source.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash } from '../lib/rng.js';
import { person } from '../districts/figures.js';
import { blockFrame, bigText } from '../districts/frame.js';
import { CITY, PLAZA, GAP } from '../geometry.js';
import { stones } from './plaza.js';
import { bigTree } from './source-life.js';

export const LEGEND = blockFrame(3, 8, 4, 1);
const { x0: X0, y0: Y0, w: W, h: H } = LEGEND; // 266, 686, 322 × 70
// The path: as wide as the source's own paths (GAP), on the page's centre
// line, running the whole height of the lawn from the source to the street.
const PATH = { x0: PLAZA.x + Math.floor(PLAZA.size / 2) - GAP / 2 - X0, x1: PLAZA.x + Math.floor(PLAZA.size / 2) + GAP / 2 - 1 - X0 };
const TITLE = 'NATE ROLING 2026 -';

/** Canopy colors per kind of tree: darker and less saturated than the source's. */
const TONES = {
  oak: { shade: '#2C4A2C', dark: '#3A5E38', base: '#4A7044', mid: '#58804F', light: '#6A8F5E' },
  beech: { shade: '#3A2E2C', dark: '#5A3F3C', base: '#6E4E48', mid: '#7E5E55', light: '#8F7064' }, // copper beech
  maple: { shade: '#3A4528', dark: '#5C6A34', base: '#6E7C3E', mid: '#7F8C4A', light: '#94A05C' },
  birch: { shade: '#3E4A36', dark: '#6A7C55', base: '#7F9065', mid: '#90A076', light: '#A6B48C' },
  cherry: { shade: '#2E4430', dark: '#44603F', base: '#527049', mid: '#618055', light: '#738F66', bloom: '#D9A6B4' },
};

/** A conifer from above: a many-pointed star of needles, darker toward the edge. */
function pine({ P, Ci }, x, y, r) {
  Ci(x + 3, y + 4, r - 1, '#263D2C');
  for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
    const a = Math.atan2(j, i), d = Math.hypot(i, j);
    const reach = r * (0.72 + 0.28 * Math.abs(Math.cos(a * 4.5)));
    if (d > reach) continue;
    const band = Math.floor((d / r) * 4);
    const lit = i + j < 0;
    P(x + i, y + j, band >= 3 ? '#2F5238' : band === 2 ? (lit ? '#46704F' : '#3A6244') : lit ? '#527C59' : '#46704F');
  }
  P(x, y, '#5E4A36');
}

/** [x, y, radius, kind, salt], local to the park. Clear of the title (y 45..59, x 54..267) and the path. */
const PARK_TREES = [
  [22, 30, 15, 'oak', 601], [12, -2, 9, 'pine', 0], [46, 6, 10, 'birch', 602], [38, 58, 7, 'pine', 0],
  [74, 16, 11, 'beech', 603], [102, 2, 8, 'pine', 0], [124, 24, 10, 'cherry', 604], [98, 32, 6, 'birch', 605],
  [136, -4, 7, 'maple', 606], [186, -2, 8, 'pine', 0], [200, 22, 11, 'maple', 607], [228, 6, 9, 'birch', 608],
  [224, 34, 6, 'pine', 0], [254, 26, 10, 'oak', 609], [278, 2, 8, 'cherry', 610], [300, 32, 15, 'beech', 611],
  [312, -4, 7, 'pine', 0], [286, 58, 7, 'pine', 0], [166 + 20, 36, 5, 'cherry', 612],
];

export default {
  id: 'legend',
  name: 'Legend',
  draw(d) {
    const { P, R, SS } = d.at(X0, Y0);
    // A park, a little darker and quieter than the source above it: lawn
    // with flowerbeds all the way round, and the source's path up the middle.
    const FLOWERS = ['heart', 'duck', 'chalkPink', 'paper', 'flowerBlue2', 'templeRedLight'];
    // The lawn runs up over the street (y −14..−1) to meet the source: no road between them.
    for (let y = -CITY.street; y < H; y++) for (let x = 0; x < W; x++) {
      const onPath = x >= PATH.x0 && x <= PATH.x1;
      const X = X0 + x, Y = Y0 + y;
      if (onPath) { // the same flagstones as the source
        const { id, edge } = stones(X, Y);
        P(x, y, edge < 0.9 ? 'pavingJoint' : ['paving', 'paving', 'paving2', 'paving3'][Math.floor(hash(id, 3, 62) * 4)]);
        continue;
      }
      const edge = x < 4 || x >= W - 4 || y >= H - 4 || y < -CITY.street + 4;
      if (edge && hash(X >> 1, Y >> 1, 3502) < 0.6) P(x, y, hash(X, Y, 3503) < 0.45 ? FLOWERS[Math.floor(hash(X, Y, 3504) * FLOWERS.length)] : 'parkFlowerLeaf');
      else P(x, y, hash(X, Y, 3505) < 0.03 ? 'parkGrassSpeck' : ['parkGrass', 'parkGrass2', 'parkGrass3'][Math.floor(hash(X, Y, 43) * 3)]);
    }

    // The title.
    const tw = TITLE.length * 12 - 3;
    const tx = Math.floor((W - tw) / 2);
    bigText(SS, tx, 45, TITLE, 'ink', 3, 'parkFlowerLeaf');

    // The one walking in.
    const mid = Math.floor((PATH.x0 + PATH.x1) / 2);
    // Same size as everyone else in the source: just one more person arriving.
    const fx = mid - 4, fy = 10;
    person(P, fx, fy, 'up', {
      S: 'shirtBlue', s: shade(palette.shirtBlue, 0.78), h: 'hairBrown', H: shade(palette.hairBrown, 1.25),
      f: 'skin1', k: 'skin1', E: 'ink', M: '#5A2A20', O: 'ink', B: 'courierTeal',
    }, 'stand');
    // A backpack.
    R(fx + 2, fy + 3, 4, 2, 'courierTeal'); R(fx + 2, fy + 3, 4, 1, shade(palette.courierTeal, 0.7));

    // Trees: many, and of many kinds, in muted park colors.
    const t = d.at(X0, Y0);
    for (const [x, y, r, kind, salt] of PARK_TREES) {
      if (kind === 'pine') pine(t, x, y, r);
      else bigTree(t, x, y, r, salt, kind === 'cherry', TONES[kind]);
    }
  },
};
