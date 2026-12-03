// Layer 7: fields. The nine logo fields and their ground textures.
// Things standing in the fields (barn, sheep, trees, boat) belong in farm-life.
import { FIELDS, CELL } from '../geometry.js';
import { hash, pick } from '../lib/rng.js';
import { mix, shade } from '../lib/color.js';
import { palette as C } from '../palette.js';

// Texture for field k at field-local (x, y) and page (X, Y).
function texture(k, x, y, X, Y) {
  const q = hash(X, Y, 50);
  switch (k) {
    case 0: return q < 0.05 ? 'pondCyanGlint' : pick(['pondCyan', 'pondCyan2', 'pondCyan3'], hash(X, Y, 51));
    case 1: return y % 4 < 2 ? (q < 0.7 ? pick(['flowerBlue', 'flowerBlue2'], hash(X, Y, 52)) : 'flowerLeaf') : 'flowerRowGap';
    case 2: return q < 0.04 ? 'pondDeepGlint' : pick(['pondDeep', 'pondDeep2', 'pondDeep3'], hash(X, Y, 53));
    case 3: return x % 4 < 2 ? pick(['teal', 'teal2'], q) : 'tilledSoil';
    case 4: return pick(['barnYard', 'barnYard2'], q);
    case 5: {
      const dark = x + y > CELL * 1.2; // the logo's darker diagonal swoosh
      return y % 4 < 2 ? (dark ? 'swoosh' : 'lightGreen') : (dark ? 'swooshGap' : 'lightGreenGap');
    }
    case 6: return pick(['pasture', 'pasture2', 'pasture3'], q);
    case 7: {
      const col = mix(C.wheatGreen, C.wheatYellow, Math.floor((x * 6) / CELL) / 5);
      return y % 3 === 0 ? shade(col, 0.8) : y < CELL * 0.24 ? shade(col, 1.1) : col;
    }
    default: return x > y ? pick(['orchardDiag', 'orchardDiag2'], q) : pick(['orchard', 'orchard2'], q);
  }
}

export default {
  id: 'fields',
  name: 'Fields',
  draw({ P, inRR }) {
    for (const f of FIELDS) {
      for (let y = 0; y < CELL; y++) for (let x = 0; x < CELL; x++) {
        if (inRR(x, y, 0, 0, CELL - 1, CELL - 1, f.radii)) P(f.x + x, f.y + y, texture(f.k, x, y, f.x + x, f.y + y));
      }
    }
  },
};
