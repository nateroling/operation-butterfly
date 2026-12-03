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

## 2026-12-03: smaller farm, on the block grid

- **The moat fills a 4 × 4 square of city blocks** (blocks 3–6 across, 4–7
  down), so three whole blocks of city show left and right, four above and
  five below. The streets around it stay visible.
- Fields shrink to **37 px** with **6 px** paths (grid 123 px). Moat, wall and
  inner grass are 19, 13 and 8 px out from the grid.
- Field textures that used fixed pixel numbers now scale with `CELL`.
- The wall's shadow is clipped to the water.
- `city-blocks` can skip the farm by skipping blocks in `FARM_AREA`.

## Open questions

- Where does the legend sit (corner cartouche vs. along the moat)?
