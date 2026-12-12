// Layer 5: logo. The nine zones of the plaza, laid out and colored exactly
// like the Source Allies logo, so the logo reads at a glance from above.
// They are outdoor surfaces (turf, rubber, painted courts) rather than
// fields, and the red centre is the temple: a two-tier red roof seen from
// straight above. What happens on each zone is in source-life.
import { ZONES, CELL } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';
import { mix, shade } from '../lib/color.js';
import { palette as C } from '../palette.js';

// Surface for zone k at zone-local (x, y) and page (X, Y).
function surface(k, x, y, X, Y) {
  const q = hash(X, Y, 50);
  const band = (v, a, b) => (Math.floor(v / 10) % 2 ? a : b); // wide mown / painted bands
  switch (k) {
    case 0: return q < 0.04 ? 'pondCyanGlint' : pick(['pondCyan', 'pondCyan2', 'pondCyan3'], hash(X, Y, 51));
    case 1: return q < 0.08 ? 'flowerBlue2' : band(y, 'flowerBlue', shade(C.flowerBlue, 0.94));
    case 2: return q < 0.04 ? 'pondDeepGlint' : pick(['pondDeep', 'pondDeep2', 'pondDeep3'], hash(X, Y, 53));
    case 3: return q < 0.06 ? 'teal2' : band(x, 'teal', shade(C.teal, 0.93));
    case 4: return pick(['barnRedShade', 'templeShadow'], q); // under the eaves
    case 5: {
      const dark = x + y > CELL * 1.2; // the logo's darker diagonal swoosh
      return band(y, dark ? 'swoosh' : 'lightGreen', dark ? 'swooshGap' : 'lightGreenGap');
    }
    case 6: return pick(['pasture', 'pasture2', 'pasture3'], q);
    case 7: return mix(C.wheatGreen, C.wheatYellow, Math.floor((x * 6) / CELL) / 5);
    default: return x > y ? pick(['orchardDiag', 'orchardDiag2'], q) : pick(['orchard', 'orchard2'], q);
  }
}

/**
 * The logo's red centre: a two-tier hipped roof from above, filling the
 * zone. Light falls from the top left, so the north and west slopes are lit
 * and the south and east ones are in shade. Gold eave tips and finial.
 */
function temple({ P, inRR, Ci }, ox, oy, radii) {
  const lo = 0, hi = CELL - 1;
  const c = (lo + hi) / 2, outer = c, upper = Math.round(c * 0.48);
  const FACET = {
    n: ['templeRedLight', 'barnRed'],
    w: ['barnRed', 'templeRedDark'],
    e: ['templeRedDark', 'barnRedShade'],
    s: ['barnRedShade', 'templeShadow'],
  };
  for (let y = lo; y <= hi; y++) for (let x = lo; x <= hi; x++) {
    if (!inRR(x, y, lo, lo, hi, hi, radii)) continue;
    const dx = x - c, dy = y - c, ax = Math.abs(dx), ay = Math.abs(dy);
    const dd = Math.max(ax, ay);
    const facet = ay >= ax ? (dy < 0 ? 'n' : 's') : (dx < 0 ? 'w' : 'e');
    const [base, course] = FACET[facet];
    const along = ay >= ax ? x : y;
    let col;
    if (dd > outer - 1) col = 'barnRidge'; // eave edge
    else if (dd > outer - 2) col = facet === 'n' || facet === 'w' ? 'templeRedLight' : 'templeShadow';
    else if (dd > upper - 0.4 && dd < upper + 0.6) col = 'barnRidge'; // the upper roof's eave
    else if (dd >= upper + 0.6 && dd < upper + 3.5 && (facet === 's' || facet === 'e')) col = 'templeShadow';
    else if (Math.abs(ax - ay) < 0.8) col = 'barnRidge'; // hips
    else {
      const ring = Math.floor(dd);
      col = ring % 3 === 0 ? course : base;
      if (ring % 3 !== 0 && (along + (Math.floor(ring / 3) % 2) * 2) % 4 === 0) col = course;
    }
    P(ox + x, oy + y, col);
  }
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    if (sx > 0 && sy > 0) { // the one square corner gets an upturned gold eave tip
      const ex = Math.round(c + sx * (outer - 3)), ey = Math.round(c + sy * (outer - 3));
      P(ox + ex, oy + ey, 'gold'); P(ox + ex + sx, oy + ey + sy, 'goldDark'); P(ox + ex - sx, oy + ey - sy, 'gold');
    }
    const ux = Math.round(c + sx * upper), uy = Math.round(c + sy * upper);
    P(ox + ux, oy + uy, 'gold'); P(ox + ux + sx, oy + uy + sy, 'goldDark');
  }
  const m = Math.floor(c);
  Ci(ox + m, oy + m, 3, 'goldDark'); Ci(ox + m, oy + m, 2, 'gold'); P(ox + m - 1, oy + m - 1, 'paper');
}

export default {
  id: 'logo',
  name: 'Logo',
  draw(d) {
    const { P, inRR } = d;
    for (const f of ZONES) {
      if (f.k === 4) { temple(d, f.x, f.y, f.radii); continue; }
      for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
        if (inRR(x, y, 0, 0, CELL - 1, CELL - 1, f.radii)) P(f.x + x, f.y + y, surface(f.k, x, y, f.x + x, f.y + y));
      }
    }
  },
};
