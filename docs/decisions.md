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

## 2026-12-03: first district, the open-plan office

- **Districts live in `art/districts/`**, one module per district, each
  exporting a floor half (called from `city-blocks`) and a life half (called
  from `city-life`). Several districts can then be worked on in parallel
  without fighting over one layer file.
- **The open-plan office fills the bottom-right 3 × 3 blocks** (blocks 7–9
  across, 10–12 down) as one building: the streets between those blocks are
  built over.
- People are 4 × 2 px from above (shoulders and a 2 × 2 head); faces that
  show are red 30% of the time. Noise is drawn as yellow rays, speech bubbles
  ('!', '!!', grawlix) and small storm clouds.

## 2026-12-04: trying the office at 2× density

- Nate felt too much detail was lost at page density. `art/districts/open-office-hd.js`
  redraws the office on its own 238 × 238 grid in the same footprint (each of
  its pixels is 3 × 3 at 300 dpi instead of 6 × 6). People get faces (eyes,
  frowns, shouting mouths), and there's room for monitors, keyboards, mugs,
  anger marks and readable speech bubbles.
- It is **not on the page yet**. `node scripts/export-district.js` renders it
  on its own and side by side with the current version. Putting it on the
  page means the compositor has to support a district at a finer grid than
  the page (or the whole page moves to 850 × 1100).

## Open questions

- Where does the legend sit (corner cartouche vs. along the moat)?
