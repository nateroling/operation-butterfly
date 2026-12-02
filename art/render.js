// Render every layer in the manifest into its own buffer.
// Shared by the viewer (browser) and scripts/export.js (Node).
import { PAGE } from './geometry.js';
import { layers } from './manifest.js';
import { createBuffer, composite } from './lib/buffer.js';
import { painter } from './lib/draw.js';

/** Returns [{ layer, buffer, ms }] in stack order. */
export function renderLayers(list = layers) {
  return list.map((layer) => {
    const buffer = createBuffer(PAGE.w, PAGE.h);
    const t0 = performance.now();
    layer.draw(painter(buffer));
    return { layer, buffer, ms: performance.now() - t0 };
  });
}

/** Render and stack all layers (or a subset) into one buffer. */
export function renderPage(list = layers) {
  return composite(renderLayers(list).map((r) => r.buffer), PAGE.w, PAGE.h);
}
