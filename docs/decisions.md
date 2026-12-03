# Decisions

## 2026-12-02: scaffold

- **Grid is 425 × 550.** ×6 is exactly Letter at 300 dpi.
- **Farm geometry kept from the prototype:** 50 px fields, 8 px paths, so the
  field grid is 166 px square, centred at (212, 275). Moat, wall and inner
  grass are rings 30, 22 and 15 px out from the grid.
- **One buffer per layer**, packed RGBA in a `Uint32Array`, 0 = unpainted.
  Compositing is "later painted pixel wins"; there is no alpha blending yet.
- **The ground layer paints the whole page**, so city blocks and the farm
  simply cover it. The prototype's issue of the city being drawn under the
  farm goes away once `city-blocks` skips the farm area (use `MOAT` from
  geometry for that).
- **Stub layers** (`todo: true`) keep the full stack visible in the viewer
  before they're written.
- **`shade(c, k)`** matches the prototype: k > 1 extrapolates away from black.

## Open questions

- Does the farm stay at prototype size on the slightly larger page, or grow?
- Where does the legend sit (corner cartouche vs. along the moat)?
