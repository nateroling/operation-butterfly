// Shared geometry: page size, the city grid, and the source plaza with its
// logo grid. Every layer that needs to line up with the logo reads from here.

/** Logical pixel grid. ×3 = 2550 × 3300 (Letter at 300 dpi), ×1 for screen. */
export const PAGE = { w: 850, h: 1100, printScale: 3, screenScale: 1 };

/** City street grid: blocks repeat every BLOCK px; the first STREET px of each repeat are road. */
export const CITY = { block: 84, street: 14 };

/**
 * The source sits on the city grid: an open plaza filling a 4 × 4 square of
 * city blocks (the streets around it stay visible), with whole blocks of city
 * on every side. No wall, no moat: it is open to the city.
 */
export const SOURCE_AREA = { bx: 3, by: 4, blocks: 4 };
/** The plaza on the page: [x0, y0, size]. */
export const PLAZA = {
  x: SOURCE_AREA.bx * CITY.block + CITY.street, // 266
  y: SOURCE_AREA.by * CITY.block + CITY.street, // 350
  size: SOURCE_AREA.blocks * CITY.block - CITY.street, // 322
};

/** The logo grid: 3 × 3 zones of CELL px with GAP px of plaza between, MARGIN px in from the plaza edge. */
export const MARGIN = 12;
export const GAP = 14;
export const LOGO_SIZE = PLAZA.size - 2 * MARGIN; // 298
export const CELL = (LOGO_SIZE - 2 * GAP) / 3; // 90
if (!Number.isInteger(CELL)) throw new Error(`Zone size must be whole pixels, got ${CELL}`);
export const PITCH = CELL + GAP;

/** Top-left of the logo grid. */
export const LOGO = { x: PLAZA.x + MARGIN, y: PLAZA.y + MARGIN, size: LOGO_SIZE };

/** Centre of the logo. */
export const CENTER = { x: LOGO.x + Math.floor(LOGO_SIZE / 2), y: LOGO.y + Math.floor(LOGO_SIZE / 2) };

/**
 * Zone corner radii, matched to the real logo. The logo's outer silhouette
 * has three big rounded corners (top-left, top-right, bottom-left) and a
 * square bottom-right; every other corner on the silhouette is square, and
 * every corner facing a gap between zones has a small radius.
 */
export const ZONE_RADIUS = { outer: 50, inner: 13 };

/**
 * The nine zones in logo order (row-major, top-left first), each an outdoor
 * place for coding, teaching or learning, in the logo's colors.
 */
export const ZONE_NAMES = [
  'whiteboard-class', 'pair-tables', 'chalk-diagrams',
  'hackathon', 'temple', 'mob-and-duck',
  'reading-circle', 'lightning-talks', 'mentor-garden',
];

export const ZONES = ZONE_NAMES.map((name, k) => {
  const i = k % 3, j = Math.floor(k / 3);
  const { outer, inner } = ZONE_RADIUS;
  // Corners in inRR order: top-left, top-right, bottom-left, bottom-right.
  const radii = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([right, bottom]) => {
    const onX = right ? i === 2 : i === 0, onY = bottom ? j === 2 : j === 0;
    if (onX && onY) return right && bottom ? 0 : outer; // a silhouette corner
    if (onX || onY) return 0; // along the silhouette's straight edge
    return inner; // facing a gap
  });
  return { k, name, x: LOGO.x + i * PITCH, y: LOGO.y + j * PITCH, size: CELL, radii };
});

/**
 * The bright source region's outline: the plaza box with the logo's corners
 * (big radius top-left, top-right, bottom-left; square bottom-right), so the
 * whole happy part reads as the logo from a distance. Everything in the
 * plaza box outside it belongs to the grim city.
 */
export const SOURCE_RADIUS = ZONE_RADIUS.outer + MARGIN; // 62, concentric with the logo's curves

/**
 * Signed distance to the source outline: > 0 outside (px), < 0 inside
 * (px to the nearest edge), so callers can fade or band along it.
 */
export function sourceDist(x, y) {
  const x0 = PLAZA.x, y0 = PLAZA.y, x1 = PLAZA.x + PLAZA.size - 1, y1 = PLAZA.y + PLAZA.size - 1;
  const r = SOURCE_RADIUS;
  const corner = (cx, cy) => Math.hypot(x - cx, y - cy) - r;
  if (x < x0 + r && y < y0 + r) return corner(x0 + r, y0 + r);
  if (x > x1 - r && y < y0 + r) return corner(x1 - r, y0 + r);
  if (x < x0 + r && y > y1 - r) return corner(x0 + r, y1 - r);
  const out = Math.max(x0 - x, x - x1, y0 - y, y - y1);
  return out;
}
