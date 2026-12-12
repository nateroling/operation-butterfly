// A layer buffer: a W x H grid of packed RGBA colors, 0 = unpainted.
// Each layer draws into its own buffer; the compositor stacks them.

export function createBuffer(w, h) {
  return { w, h, data: new Uint32Array(w * h) };
}

/**
 * Stack buffers bottom to top. A painted pixel (non-zero) in a later buffer
 * replaces whatever is below it; a partly transparent one (alpha < 255, e.g.
 * the smog layer) is blended over it instead.
 */
export function composite(buffers, w, h, background = 0) {
  const out = createBuffer(w, h);
  out.data.fill(background);
  for (const b of buffers) {
    const src = b.data;
    const dst = out.data;
    for (let i = 0; i < src.length; i++) {
      const v = src[i];
      if (!v) continue;
      const a = v & 255;
      if (a === 255 || !dst[i]) { dst[i] = v | 255; continue; }
      const u = dst[i], t = a / 255;
      const ch = (s) => Math.round(((u >>> s) & 255) * (1 - t) + ((v >>> s) & 255) * t);
      dst[i] = ((ch(24) << 24) | (ch(16) << 16) | (ch(8) << 8) | 255) >>> 0;
    }
  }
  return out;
}

/** Write a buffer into an RGBA byte array (ImageData.data or a PNG row set), scaled by an integer factor. */
export function toRGBA(buf, scale = 1, background = 0x00000000) {
  const W = buf.w * scale, H = buf.h * scale;
  const bytes = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < buf.h; y++) {
    for (let x = 0; x < buf.w; x++) {
      const v = buf.data[y * buf.w + x] || background;
      const r = (v >>> 24) & 255, g = (v >>> 16) & 255, b = (v >>> 8) & 255, a = v & 255;
      for (let sy = 0; sy < scale; sy++) {
        let o = ((y * scale + sy) * W + x * scale) * 4;
        for (let sx = 0; sx < scale; sx++, o += 4) {
          bytes[o] = r; bytes[o + 1] = g; bytes[o + 2] = b; bytes[o + 3] = a;
        }
      }
    }
  }
  return { width: W, height: H, bytes };
}
