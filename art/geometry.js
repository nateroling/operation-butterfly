// Shared geometry: page size and the farm / wall / moat boxes.
// Every layer that needs to line up with the farm reads from here.

/** Logical pixel grid. ×6 = 2550 × 3300 (Letter at 300 dpi), ×2 = 850 × 1100 for screen. */
export const PAGE = { w: 425, h: 550, printScale: 6, screenScale: 2 };

/** City street grid: blocks repeat every BLOCK px; the first STREET px of each repeat are road. */
export const CITY = { block: 42, street: 7 };

/**
 * The farm sits on the city grid: the moat fills the inside of a square of
 * city blocks (the streets around it stay visible), leaving whole blocks of
 * city on every side. With block 3..6 across, there are three full blocks
 * left and right of it.
 */
export const FARM_AREA = { bx: 3, by: 4, blocks: 4 };
const AREA = {
  x: FARM_AREA.bx * CITY.block + CITY.street,
  y: FARM_AREA.by * CITY.block + CITY.street,
  size: FARM_AREA.blocks * CITY.block - CITY.street, // 161
};

/** Ring widths, measured outward from the field grid's edge. */
export const RINGS = { moat: 19, wall: 13, inner: 8 };

/** The logo grid: 3 × 3 fields of CELL px with GAP px dirt paths between. */
export const GAP = 6;
export const FARM_SIZE = AREA.size - 2 * RINGS.moat; // 123
export const CELL = (FARM_SIZE - 2 * GAP) / 3; // 37
if (!Number.isInteger(CELL)) throw new Error(`Field size must be whole pixels, got ${CELL}`);
export const PITCH = CELL + GAP;

/** Top-left of the field grid. */
export const FARM = { x: AREA.x + RINGS.moat, y: AREA.y + RINGS.moat, size: FARM_SIZE };

/** Centre of the farm. */
export const CENTER = { x: FARM.x + Math.floor(FARM_SIZE / 2), y: FARM.y + Math.floor(FARM_SIZE / 2) };

/**
 * A box around the field grid, grown by `margin` px, with the logo's corner
 * shape: rounded top-left, top-right, bottom-left; square bottom-right.
 * Returns [x0, y0, x1, y1, [rTL, rTR, rBL, rBR]] (inclusive bounds).
 */
export function logoBox(margin, radius) {
  return [
    FARM.x - margin,
    FARM.y - margin,
    FARM.x + FARM.size - 1 + margin,
    FARM.y + FARM.size - 1 + margin,
    [radius, radius, radius, 0],
  ];
}

/** Rings, from outside in. Margins are measured from the field grid's edge. */
export const MOAT = logoBox(RINGS.moat, 22);
export const WALL = logoBox(RINGS.wall, 18);
export const INNER = logoBox(RINGS.inner, 14); // grass inside the wall

/** Field corner radii: the logo's big outer corners, and the small inner ones. */
export const FIELD_RADIUS = { outer: 10, inner: 3 };

/**
 * The nine fields in logo order (row-major, top-left first).
 * Corner radii follow the logo: the three outer rounded corners are large,
 * the bottom-right corner of the bottom-right field is square.
 */
export const FIELD_NAMES = [
  'cyan-pond', 'blue-flowers', 'deep-pond',
  'teal-rows', 'barn', 'light-green-swoosh',
  'pasture', 'wheat', 'orchard',
];

export const FIELDS = FIELD_NAMES.map((name, k) => {
  const i = k % 3, j = Math.floor(k / 3);
  const { outer, inner } = FIELD_RADIUS;
  const r = [inner, inner, inner, inner];
  if (k === 0) r[0] = outer;
  if (k === 2) r[1] = outer;
  if (k === 6) r[2] = outer;
  if (k === 8) r[3] = 0;
  return { k, name, x: FARM.x + i * PITCH, y: FARM.y + j * PITCH, size: CELL, radii: r };
});
