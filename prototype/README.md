# Prototype

`plan-concept.html` is the concept sketch that settled the direction: the
plan view of the walled farm in its chaotic city. Open it in a browser. It
needs no build and no server.

It's a single script that draws everything into one 408 × 528 buffer, so
treat it as a **reference to mine, not a base to extend**. The real piece is
being rebuilt as separate layers (see the main README). Useful parts to carry
over:

- **Drawing primitives:** `P` (pixel), `R` (rect), `Ci` (circle), `El`
  (ellipse), `S`/`SS` (sprite, sprite scaled), `line`, `inRR` (rounded-rect
  test with per-corner radii)
- **`hash(a, b, salt)`:** deterministic integer hash used for all randomness
- **`emit`-style thinking:** a flat buffer of hex colors, painted at the end
- **Sprites:** `PERSON`, `FARMER`, `ROBOT`, plus the palettes for skins, hair,
  suits and shirts
- **City block types:** offices, glass meeting rooms, robot yards, crowds,
  server rooms with fire, giant cup, giant phone, parking
- **Farm:** moat, wall and inner ring sized from one farm box; the nine field
  textures (`tex`) and decorations (`deco`) in logo order

Known differences from the spec in the main README: it uses the old
408 × 528 grid (the spec proposes 425 × 550), and the city is generated
before the farm and simply painted over, rather than kept out of the farm
area.
