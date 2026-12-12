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

/** Zone corner radii: the logo's big outer corners, and the small inner ones. */
export const ZONE_RADIUS = { outer: 24, inner: 7 };

/**
 * The nine zones in logo order (row-major, top-left first), each an outdoor
 * place for coding, teaching or learning, in the logo's colors.
 * Corner radii follow the logo: the three outer rounded corners are large,
 * the bottom-right corner of the bottom-right zone is square.
 */
export const ZONE_NAMES = [
  'whiteboard-class', 'pair-tables', 'chalk-diagrams',
  'hackathon', 'temple', 'mob-and-duck',
  'reading-circle', 'lightning-talks', 'mentor-garden',
];

export const ZONES = ZONE_NAMES.map((name, k) => {
  const i = k % 3, j = Math.floor(k / 3);
  const { outer, inner } = ZONE_RADIUS;
  const r = [inner, inner, inner, inner];
  if (k === 0) r[0] = outer;
  if (k === 2) r[1] = outer;
  if (k === 6) r[2] = outer;
  if (k === 8) r[3] = 0;
  return { k, name, x: LOGO.x + i * PITCH, y: LOGO.y + j * PITCH, size: CELL, radii: r };
});
