// Colors are stored in buffers as packed 32-bit RGBA (0xRRGGBBAA).
// 0 means "transparent / not painted by this layer".

const cache = new Map();

/** Parse '#RRGGBB' (or '#RRGGBBAA') into a packed RGBA integer. */
export function pack(hex) {
  let v = cache.get(hex);
  if (v !== undefined) return v;
  if (typeof hex !== 'string' || hex[0] !== '#' || (hex.length !== 7 && hex.length !== 9)) {
    throw new Error(`Bad color: ${hex}`);
  }
  const rgb = parseInt(hex.slice(1, 7), 16);
  const a = hex.length === 9 ? parseInt(hex.slice(7, 9), 16) : 255;
  v = ((rgb << 8) | a) >>> 0;
  cache.set(hex, v);
  return v;
}

export function unpack(v) {
  return [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
}

const toHex = (a) =>
  '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Linear mix of two '#RRGGBB' colors; t = 0 gives a, t = 1 gives b. */
export function mix(a, b, t) {
  const A = unpack(pack(a)), B = unpack(pack(b));
  return toHex([0, 1, 2].map((i) => A[i] + (B[i] - A[i]) * t));
}

/** Scale a color's brightness: k < 1 darkens toward black, k > 1 brightens (clamped). */
export function shade(hex, k) {
  return mix(hex, '#000000', 1 - k);
}
