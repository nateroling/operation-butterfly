// Layer 10: legend. The page's name and years, in the strip of city directly
// below the centre (bx 3–6, by 8): NATE ROLING 2026 -, set in the 3 × 5 font
// at 3×, on a quiet paved plaza. A path runs north from it to the centre's
// south entrance (page x ~410–443), and one figure, just arriving, walks up
// it into the centre. Footprints behind.
import { palette } from '../palette.js';
import { shade } from '../lib/color.js';
import { hash } from '../lib/rng.js';
import { person } from '../districts/figures.js';
import { blockFrame, bigText } from '../districts/frame.js';

export const LEGEND = blockFrame(3, 8, 4, 1);
const { x0: X0, y0: Y0, w: W, h: H } = LEGEND; // 266, 686, 322 × 70
const PATH = { x0: 145, x1: 176 }; // lines up with the centre's south entrance
const TITLE = 'NATE ROLING 2026 -';

export default {
  id: 'legend',
  name: 'Legend',
  draw(d) {
    const { P, R, SS } = d.at(X0, Y0);
    // Plaza paving, with a lighter path up the middle.
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const onPath = x >= PATH.x0 && x <= PATH.x1 && y < 36;
      const joint = onPath ? (y % 6 === 0 || (x - PATH.x0) % 8 === 0) : (x % 10 === 0 || y % 10 === 0);
      const base = onPath ? 'stone3' : 'plaza';
      P(x, y, joint ? (onPath ? 'stone2' : 'plaza2') : hash(x, y, 3501) < 0.06 ? shade(palette[base], 0.95) : base);
    }
    // Curbs.
    for (let x = 0; x < W; x++) { P(x, 0, 'concrete'); P(x, H - 1, 'concrete'); }
    for (let y = 0; y < H; y++) { P(0, y, 'concrete'); P(W - 1, y, 'concrete'); }
    R(PATH.x0, 0, PATH.x1 - PATH.x0 + 1, 1, 'stone3'); // no curb where the path meets the street

    // A tree either side of the path.
    for (const cx of [PATH.x0 - 14, PATH.x1 + 14]) {
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
        if (x * x + y * y > 38) continue;
        P(cx + x, 16 + y, hash(x, y, cx) < 0.3 ? 'treeLight' : (x + y) > 3 ? 'treeDark' : 'tree');
      }
    }

    // The title.
    const tw = TITLE.length * 12 - 3;
    const tx = Math.floor((W - tw) / 2);
    bigText(SS, tx, 45, TITLE, 'ink', 3, 'plaza2');

    // Footprints from the title up the path, and the one walking in.
    const mid = Math.floor((PATH.x0 + PATH.x1) / 2);
    for (let y = 40; y > 20; y -= 4) P(mid - 2 + ((y >> 2) % 2) * 3, y, 'stone2');
    // Drawn at 2×, so the one arriving reads as the page's protagonist.
    const fx = mid - 8, fy = 4;
    const P2 = (x, y, c) => R(fx + x * 2, fy + y * 2, 2, 2, c);
    person(P2, 0, 0, 'up', {
      S: 'shirtBlue', s: shade(palette.shirtBlue, 0.78), h: 'hairBrown', H: shade(palette.hairBrown, 1.25),
      f: 'skin1', k: 'skin1', E: 'ink', M: '#5A2A20', O: 'ink', B: 'courierTeal',
    }, 'stand');
    // A backpack.
    R(fx + 4, fy + 6, 8, 5, 'courierTeal'); R(fx + 5, fy + 6, 6, 1, shade(palette.courierTeal, 0.7));
  },
};
