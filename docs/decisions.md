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
- Nate liked it, and chose to move the whole page to that density (below).

## 2026-12-04: the page grid doubles to 850 × 1100

- **Grid is 850 × 1100; print scale is ×3** (still exactly 2550 × 3300 at
  300 dpi). Every geometry constant doubled: blocks 84 px with 14 px streets,
  fields 74 px with 12 px paths, moat / wall / inner rings 38 / 26 / 16 px.
- Layer textures with fixed pixel periods (row stripes, mortar grid, lane
  dashes, trees, people on the wall) were doubled so the farm looks the same,
  just finer. Per-pixel speckle noise is now at the finer grain.
- The open-plan office's 2× drawing replaced the old one. Districts draw in a
  local frame through `d.at(x, y)`, a painter shifted to the district's
  corner.

## 2026-12-04: second district, the breadlines

- **The breadlines fill the top-left 3 × 3 blocks** (blocks 0–2 across, 0–2
  down), diagonally across the farm from the office, as one fenced concrete
  lot with a brick soup kitchen along its top. The queue's tail runs out the
  south gate and along the street to the east.
- Same density and tone as the office: an 11-lane switchback queue (~230
  people, half still carrying their desk in a box), one serving window open
  out of ten and staffed by robots, "now serving 3" against ticket 4812, an
  empty velvet-rope VIP lane, burning barrels, porta-potties, a dumpster.
- **People and noise marks moved to `art/districts/figures.js`**, shared by
  every district (the office renders pixel-identical). It also holds a 3 × 5
  pixel font and `sign()` for readable text.

## 2026-12-04: third district, the vibe coding keynote

- **The keynote hall fills the top-right 3 × 3 blocks** (blocks 7–9 across,
  0–2 down), `art/districts/vibe-stage.js`. Roof off: a stage with a
  wall-sized LED screen (VIBE CODING, SHIP 1000X - READ 0 LINES, a VIBES
  chart that breaks through the frame), lasers, fog, confetti, a robot DJ and
  an inflatable AI rocket.
- Deliberately the loudest palette on the page (new `neon*` colors), against
  264 hot pink seats that are nearly all empty: a front row of robots
  "RESERVED: AGENTS", a dozen humans asleep or on their phones in the back,
  the fleece-vest guy from the breadlines' VIP lane cheering, a tumbleweed at
  the Q&A mic, untouched swag, LIVE: 3 VIEWERS.
- `robot()` moved from breadlines.js to figures.js so districts share it
  (breadlines renders pixel-identical).

## 2026-12-12: corporate cubes district

- **The cube farm fills the bottom-left 3 × 3 blocks** (blocks 0–2 across,
  10–12 down), `art/districts/cubes.js`. Built to read as the quiet, lonely
  opposite of the open-plan office: a taupe carpet and mauve fabric
  partitions (new `cube*` colors), 60 cubes in three pods, one person and
  one beige CRT per cube.
- Stories: a skeleton still at its desk (BRB), a 20-year party with one
  guest, a row of robot NEW HIRES, emptied cubes and their chairs stacked by
  the door, a hoarder, a sleeper, the one cube that is an actual farm.
  Security walks someone out down the main aisle while the neighbours
  prairie-dog over the partitions; a sweating line outside HR (boxes
  pre-stacked); suits planning REORG 4.0; the fleece-vest guy putting in
  the corner office.

## 2026-12-12: the startup slot machine

- **A casino 2 blocks wide and 3 tall, east of the farm** (blocks 7–8
  across, 4–6 down), `art/districts/slot-machine.js`. Red casino carpet, bulb-lined walls, no windows.
- A MEGA machine (JACKPOT: UNICORN, two rockets and a third reel still
  spinning) with a founder hanging off the lever and cofounders praying; an
  odds board (IPO 0, ACQ 1, PIVOT 9, DEAD 90); the fleece-vest guy selling
  CHIPS 4 EQUITY. A mobbed row of AI machines, a ghost-town row of NFT, DAO,
  VR, IOT ones under cobwebs. Pivot roulette with every chip on AI, a closed
  IPO window, a BRIDGE LOAN ATM, a burn-rate barrel, and NO CLOCKS, NO
  WINDOWS, NO REVENUE by the door.

## 2026-12-12: the rest of the city

- **Every block outside the farm now has a district.** Fourteen new ones,
  built on a shared `art/districts/frame.js` (block frames, walls, 2× text,
  cars, fire, smoke, worded speech bubbles):
  - north: THE CLOUD data center on fire (bx 3–6, by 0–1), a strip of
    packed glass meeting rooms (by 2), the giant-phone shrine (by 3);
  - west: return-to-office parking (bx 0–2, by 3), the café queue under a
    giant coffee cup (bx 2, by 4–6), quiet pods (bx 0–1, by 6), the job fair
    with its ATS shredder (bx 0–2, by 9);
  - east: the gig courier hub (bx 7–9, by 3), the robot factory making NEW
    HIRES (bx 9, by 4–8), the SUNSET ACRES startup graveyard (bx 7–8,
    by 7–8), the thought-leadership rooftop (bx 7–9, by 9);
  - south: the inbox landfill (bx 3–6, by 8), the data mine feeding MODEL 9
    (bx 3–6, by 9–10), and eight work-from-home houses on one all-hands call
    (bx 3–6, by 11–12).
- The meeting rooms and the shrine are two 4 × 1 strips rather than 2 × 2
  squares, so the street at page y 252–265 stays open for the breadlines'
  queue tail.
- The graveyard's headstones reuse the casino's dead slot-machine labels.

## 2026-12-12: streets, legend, landfill moved

- **Ground lost its grid** (Nate: it should look integrated with the city).
  No more dashed centre lines: worn, patched asphalt with cracks and
  manholes, a sidewalk and curb along every block, and zebra crossings at a
  scatter of intersections and at the centre's four entrances (north/south
  x 410–443, west/east y 494–527). Cars and pedestrians live in
  `art/districts/streets.js` (city-life), which keeps a list of every
  district's blocks so nothing drives through a building.
- **Legend:** the strip directly below the centre (bx 3–6, by 8) is a quiet
  plaza with NATE ROLING 2026 - at 3×, and one figure, drawn at 2×, walking
  up a path into the centre's south entrance.
- The **work-from-home houses** were dropped (Nate wasn't sure what they
  were). The **inbox landfill** moved from under the centre to the bottom
  4 × 2 in their place and grew a second band of heaps.

## 2026-12-12: smog, and the arena replaces the data mine

- **Smog layer** (`art/layers/smog.js`, between source-life and details):
  Nate wanted the outside sad and dead, the source alive and bright. It is a
  layer of semi-transparent olive-grey pixels in drifting noise patches,
  thicker toward the page edges, with grime specks; it fades in over 22 px
  outside the source box (grown 6 px for tree canopies) and skips the
  legend strip. To make it work, `composite()` in `art/lib/buffer.js` now
  alpha-blends pixels whose alpha is below 255 (opaque pixels still
  replace, so every other layer renders as before).
- Later the same day (Nate: less uniform, visible clouds, with a flat-
  illustration reference) the base haze was thinned and 14 smog clouds
  added: stacks of flat capsules joined by narrow necks, pale olive-grey,
  each casting a darker shadow down and right onto the city.
- **The data mine is gone** (Nate didn't love it). Its 4 × 2 below the legend
  is now the STACK RANK arena (`art/districts/arena.js`): a colosseum of
  employees, a bell-curve scoreboard (10 PCT MUST GO), duels in the sand,
  a PIP trapdoor, empty EXCEEDS plinth, the fleece-vest guy's thumbs down.

## Open questions

