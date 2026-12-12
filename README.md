# Operation Butterfly

One page in a book for Matt's 25th anniversary at Source Allies, drawn as a
top-down pixel-art map and built up layer by layer in code.

## The ask

Operation Butterfly is a company-wide gift: each person makes one page of a
professionally bound book for Matt, marking 25 years of Source Allies. Pages
can be anything (handwritten, typed, art), as long as they:

- are a regular **8.5 × 11 in** sheet (they'll be scanned or placed digitally,
  and resized if needed)
- include **your name** and **the years you've spent at Source**
- ideally say something about what Source has meant to you, or how it's
  helped you grow

**Due by the end of 2026**, sent to the organizer by email or Slack.

## The idea

Source as a port in the AI storm: a collection of smart people weathering it
together.

The page is a **plan view, a pixel-art map seen from straight above**:

- **The center is an open plaza, the source**, where people code, teach and
  learn together outdoors. Its nine zones are laid out exactly like the Source
  Allies logo: a 3 × 3 grid of squares whose outer silhouette has big rounded
  corners top-left, top-right and bottom-left and a square bottom-right; the
  other silhouette corners are square, and every corner facing a gap has a
  small radius (the red centre is rounded on all four). The zones carry
  the logo's colors:

  | | left | middle | right |
  |---|---|---|---|
  | **top** | cyan: whiteboard class | blue: pair-programming tables | deep blue: architecture chalked on the ground |
  | **middle** | teal: hackathon table | **red temple** (the logo's red center: a two-tier red roof from above) | light green with the darker swoosh: mob programming, a giant rubber duck |
  | **bottom** | green: reading circle | green-to-yellow-green: lightning talks on terraces | olive with a darker diagonal: mentor garden |

  The whole bright region has the logo's outline too (big rounded corners
  top-left, top-right, bottom-left), and the corners outside the curve are
  the grim city. Cool grey flagstones fill everything between and around the zones,
  including the corners their curves leave open, with trees, benches and a
  border of flowerbeds. There is no wall and no moat: the source is open to the city,
  and people walk in from every side.
- **Outside is chaos**: a city grid in the spirit of Bosch's *Garden
  of Earthly Delights*, drawn as dense pixel art. Open-plan offices with the
  roofs taken off, glass meeting rooms packed with red-faced suits, robot
  yards, crowds of business guys, server rooms on fire, a giant coffee cup, a
  giant phone with a notification dot, parking lots, traffic and drones.

The logo should read instantly from the plan view. Everything else rewards a
long look.

### Influences

- Hieronymus Bosch, *The Garden of Earthly Delights*: density, many small stories
- eBoy's Pixorama city posters and Floor796: dense, detailed pixel art
- Röyksopp, "Remind Me" (H5) and Isotype (Neurath and Arntz): the city as an information diagram
- Lego and IKEA instructions: wordless, clean, friendly objects
- Woodblock prints, letterpress and M. C. Escher: limited palettes, a visible process

### Approach: AI as a tool, not an image generator

This should not look like an AI-generated imitation of a style. Every pixel is
placed by code: procedural generation with a seeded random number generator,
plus hand-authored sprites and pixel data. Claude works as the design and
engineering team, writing and refining that code. Nothing is produced by an
image model.

## Page spec

- **Final size:** US Letter, portrait, 8.5 × 11 in.
- **Logical pixel grid: 850 × 1100.** It scales by whole numbers to print and
  screen:
  - ×3 = **2550 × 3300**, Letter at exactly 300 dpi, for print
  - ×1 = 850 × 1100, for on-screen viewing

  (It started at 425 × 550; that was doubled so small figures could have
  faces. See `docs/decisions.md`.)

  Whole-number scaling keeps every pixel crisp. (The early concept used
  408 × 528, which doesn't divide evenly into 300 dpi.)
- **Required text:** name (Nate Roling) and years at Source (2026–). Keep it
  small and pixel-native, like a map's legend or cartouche, so the page stays
  mostly image.
- **Deliverable:** a print-ready PNG at 2550 × 3300, plus a PDF.

## Architecture: layers

The image is a stack of **layers**, each in its own module, so it can be built
up and refined over many sessions without one giant script. Every layer draws
into a shared logical pixel buffer, in order. Later layers paint over earlier
ones.

Proposed stack, from bottom to top:

| # | Layer | Contents |
|---|---|---|
| 1 | `ground` | Base terrain and asphalt, the city street grid, lane markings |
| 2 | `city-blocks` | District floors and roofs: offices, meeting rooms, robot yards, plazas, server rooms, parking, giant objects |
| 3 | `city-life` | People, suits, robots, cars, drones, fires and smoke |
| 4 | `plaza` | The source's open park: lawn and flowerbeds out to the streets, irregular flagstone paths, benches. No wall, no moat |
| 5 | `logo` | The nine logo zones in the logo's colors, and the red temple roof at the centre |
| 6 | `source-life` | Coding, teaching and learning outdoors: whiteboard class, pair tables, chalk diagrams, hackathon, temple steps, mob programming and a rubber duck, reading circle, lightning talks, mentor garden; big trees over everything |
| 7 | `details` | Hidden references and small stories for the long look |
| 8 | `legend` | Name and years, as a pixel-art cartouche |

Layers may be split, merged or reordered as the work evolves. The layer list
lives in one manifest, so the viewer and the exporter always agree on the
order.

Principles:

- **Deterministic:** each layer uses a seeded random number generator, so the
  same code always produces the same pixels.
- **Shared palette:** one palette file. Layers use named colors, not loose hex
  values.
- **Shared geometry:** the plaza and logo grid dimensions come from one module, so
  layers stay aligned.
- **No build step if possible:** plain ES modules that run directly in the
  browser and in Node, so GitHub Pages can serve the repo as-is.

## The viewer (GitHub Pages)

An interactive, layer-by-layer viewer published with GitHub Pages:

- the composite image at whole-number zoom, with crisp pixels and a pixel grid
  at high zoom
- a layer list with a show/hide toggle for each layer, plus solo (show only
  this layer)
- a build-up scrubber that adds layers one at a time, bottom to top
- highlighting of the pixels a layer contributes
- pan and zoom, to explore the detail
- an export button for the 2550 × 3300 PNG

## Proposed repo layout

```
index.html          viewer (served by GitHub Pages)
viewer/             viewer UI code
art/
  manifest.js       ordered list of layers
  palette.js        named colors
  geometry.js       page size, city grid, plaza and logo grid
  lib/              raster buffer, seeded RNG, drawing primitives, sprites
  layers/           one module per layer (ground.js, fields.js, ...)
scripts/export.js   Node script: render to PNG at ×3
docs/               notes, decisions, changelog
```

## Running it

The art is plain ES modules, so it needs a static server (browsers block
modules from `file://`):

```
python3 -m http.server 8000     # then open http://localhost:8000
node scripts/export.js          # out/operation-butterfly.png, 2550 × 3300 at 300 dpi
node scripts/export.js 1        # out/operation-butterfly@1x.png, 850 × 1100
```

No dependencies and no build step. `out/` is ignored by git.

### Writing a layer

A layer is a module in `art/layers/` that default-exports
`{ id, name, draw(d) }`, and is listed in `art/manifest.js`. `draw` gets a
painter bound to that layer's own 850 × 1100 buffer:

- `P(x, y, c)`, `R(x, y, w, h, c)`, `Ci(cx, cy, r, c)`, `El(cx, cy, rx, ry, c)`,
  `line(x0, y0, x1, y1, c)`, `S(x, y, rows, pal)` and `SS(...)` for sprites,
  `fillRR(box, fn)`, `fillAll(fn)`, `inRR(...)`, plus `W` and `H`
- `c` is a palette name (`'grass'`) or a hex string; falsy draws nothing

Randomness comes from `hash(a, b, salt)` and `rng(seed)` in `art/lib/rng.js`.
Positions come from `art/geometry.js`. Each layer renders separately, so the
viewer can toggle and solo layers without redrawing them.

## Working on it

**This repo is managed by Claude.** Commit directly to `main`. No branches or
pull requests are needed.

Editing happens in a dedicated Claude project, one focused session at a time:

1. Pick a layer, or one new layer, to work on.
2. Change only that layer's module (plus shared palette or geometry if needed).
3. Check it in the viewer, both solo and composited.
4. Commit with a message that names the layer.
5. Note any decisions or open questions in `docs/`.

## Status

- [x] Concept explored: several directions were tried, and the plan view was chosen
- [x] Settle the logical grid: 850 × 1100 (doubled from 425 × 550)
- [x] Scaffold: buffer, RNG, palette, geometry, manifest, Node export
- [x] Bare viewer (show/hide, solo, zoom, export)
- [ ] Turn on GitHub Pages
- [ ] Viewer extras: pan, pixel grid, build-up scrubber, layer highlight
- [x] Layers 1, 4–6 (ground, plaza, logo, source life); the first farm, wall and moat were dropped on 2026-12-12
- [ ] Layers 2, 3, 7, 8 (city blocks, city life, details, legend)
- [ ] Export at 300 dpi and proof print
- [ ] Send to the organizer by Dec 31, 2026

The concept prototype (a single-script plan-view render) lives in a Claude
design canvas:
https://claude.ai/artifact/9nWPu3guw6Skuxqmog5tLi#artboard-round2-Plan
