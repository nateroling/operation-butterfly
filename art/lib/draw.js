// Drawing primitives, bound to one layer buffer.
// Ported from the concept prototype (P, R, Ci, El, S, SS, line, inRR).
// Colors are palette names ('grass') or hex strings ('#6DBE5A').

import { pack } from './color.js';
import { palette } from '../palette.js';

/** Rounded-rect hit test with per-corner radii [topLeft, topRight, bottomLeft, bottomRight]. */
export function inRR(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const k = (cx, cy, rad) => { const a = x - cx, b = y - cy; return a * a + b * b <= (rad + 0.3) * (rad + 0.3); };
  if (r[0] && x < x0 + r[0] && y < y0 + r[0]) return k(x0 + r[0], y0 + r[0], r[0]);
  if (r[1] && x > x1 - r[1] && y < y0 + r[1]) return k(x1 - r[1], y0 + r[1], r[1]);
  if (r[2] && x < x0 + r[2] && y > y1 - r[2]) return k(x0 + r[2], y1 - r[2], r[2]);
  if (r[3] && x > x1 - r[3] && y > y1 - r[3]) return k(x1 - r[3], y1 - r[3], r[3]);
  return true;
}

/** Resolve a palette name or hex string to a packed color (null/undefined → 0, nothing drawn). */
export function color(c) {
  if (!c) return 0;
  if (c[0] === '#') return pack(c);
  const hex = palette[c];
  if (!hex) throw new Error(`Unknown palette color: ${c}`);
  return pack(hex);
}

/** A painter bound to one buffer. (ox, oy) shifts every draw call, for modules drawn in a local frame. */
export function painter(buf, ox = 0, oy = 0) {
  const { w: W, h: H, data } = buf;

  const P = (x, y, c) => {
    x = Math.floor(x) + ox; y = Math.floor(y) + oy;
    if (x < 0 || y < 0 || x >= W || y >= H) return;
    const v = color(c);
    if (v) data[y * W + x] = v;
  };
  const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c); };
  const Ci = (cx, cy, r, c) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * 0.8) P(cx + x, cy + y, c); };
  const El = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx + 0.5) + (y * y) / (ry * ry + 0.5) <= 1) P(cx + x, cy + y, c); };
  /** Sprite: rows of characters, each mapped through `pal`; '.' is transparent. */
  const S = (x, y, rows, pal) => { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const k = rows[j][i]; if (k !== '.' && pal[k]) P(x + i, y + j, pal[k]); } };
  /** Sprite scaled by integer s. */
  const SS = (x, y, rows, pal, s) => { for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) { const k = rows[j][i]; if (k !== '.' && pal[k]) R(x + i * s, y + j * s, s, s, pal[k]); } };
  /** Bresenham line. */
  const line = (x0, y0, x1, y1, c) => {
    x0 |= 0; y0 |= 0; x1 |= 0; y1 |= 0;
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      P(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  };
  /** Fill a rounded rect box [x0, y0, x1, y1, radii] with fn(x, y) → color. */
  const fillRR = (b, fn) => {
    for (let y = b[1]; y <= b[3]; y++) for (let x = b[0]; x <= b[2]; x++) if (inRR(x, y, b[0], b[1], b[2], b[3], b[4])) P(x, y, fn(x, y));
  };
  /** Fill every pixel of the page with fn(x, y) → color. */
  const fillAll = (fn) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) P(x, y, fn(x, y)); };

  /** The same painter, with its origin moved to (x, y) of this one. */
  const at = (x, y) => painter(buf, ox + x, oy + y);

  return { W, H, P, R, Ci, El, S, SS, line, fillRR, fillAll, inRR, at };
}
