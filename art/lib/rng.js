// Deterministic randomness. Everything random in the art comes from here,
// so the same code always produces the same pixels.

/**
 * Integer hash of (a, b, salt) to a float in [0, 1).
 * Ported unchanged from the concept prototype.
 */
export function hash(a, b, salt) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(salt | 0, 1013904223)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Pick an element of `arr` using a [0, 1) value. */
export function pick(arr, r) {
  return arr[Math.floor(r * arr.length) % arr.length];
}

/** Sequential seeded generator (mulberry32), for code that wants a stream. */
export function rng(seed) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  next.int = (n) => Math.floor(next() * n);
  next.pick = (arr) => arr[next.int(arr.length)];
  return next;
}
