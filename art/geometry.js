// Shared geometry: page size and the farm / wall / moat boxes.
// Every layer that needs to line up with the farm reads from here.

/** Logical pixel grid. ×6 = 2550 × 3300 (Letter at 300 dpi), ×2 = 850 × 1100 for screen. */
export const PAGE = { w: 425, h: 550, printScale: 6, screenScale: 2 };

/** City street grid: blocks repeat every BLOCK px; the first STREET px of each repeat are road. */
export const CITY = { block: 42, street: 7 };

/** Centre of the farm. */
export const CENTER = { x: 212, y: 275 };

/** The logo grid: 3 × 3 fields of CELL px with GAP px dirt paths between. */
export const CELL = 50;
export const GAP = 8;
export const PITCH = CELL + GAP;
export const FARM_SIZE = CELL * 3 + GAP * 2; // 166

/** Top-left of the field grid. */
export const FARM = {
  x: CENTER.x - Math.floor(FARM_SIZE / 2),
  y: CENTER.y - Math.floor(FARM_SIZE / 2),
  size: FARM_SIZE,
};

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
export const MOAT = logoBox(30, 32);
export const WALL = logoBox(22, 26);
export const INNER = logoBox(15, 20); // grass inside the wall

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
  const r = [4, 4, 4, 4];
  if (k === 0) r[0] = 14;
  if (k === 2) r[1] = 14;
  if (k === 6) r[2] = 14;
  if (k === 8) r[3] = 0;
  return { k, name, x: FARM.x + i * PITCH, y: FARM.y + j * PITCH, size: CELL, radii: r };
});
