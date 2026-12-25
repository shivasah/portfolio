# Management Reports — audited reflection family

25 revised illustrations calibrated against the original three reflection illustrations. The benchmark files are unchanged.

All 26 instances of the previously copied hand have been removed. The revised set has 12 distinct gestures in 11 scenes, and 14 object-led scenes. Each composition has its own lime shape. Main outlines, secondary marks, grain and apparent scale have been reconciled across the collection. Hand contours are built after resizing their anatomy, preserving the same ink weight as the objects. Grain uses irregular two-dimensional patches, with varied flakes and solid stretches rather than a regular chain of voids.

The latest anatomy revision redraws all 12 poses with clearer fingers, palm proportions and thumb placement, and checks the grips against their objects. The 14 scenes without hands are unchanged.

See `visual-audit.md` for the findings and a change list for every illustration. `validation.json` records the completed checks.

## Files

- Root SVGs: native layered masters with named semantic parts and self-contained hover/focus animation.
- `static/`: matching resolved-color SVGs without animation styles, suitable for slide applications and vector editors.
- `preview.html`: all 25 illustrations alongside the benchmark trio, with equal-size controls at 160, 224 and 256 px. Includes replay, held hover, reduced-motion and accent controls.
- `contact-sheet.png`: the complete revised set at 256 px.
- `family-comparison.png`: original trio and first three revised drawings at the same scale.
- `browser-comparison.png` and `page-preview.png`: actual Chrome captures of the revised assets.
- `manifest.json`: titles, descriptions and animated part names.

## Animation and editing

Inline the animated SVG or embed it with an interactive SVG object. Set `data-active="true"` on its root to trigger the authored action. An HTML image element does not expose the SVG's internal hover interaction. On the Management Reports page, the existing controller supplies pointer, keyboard, tap replay and scroll-triggered activation.

Theme tokens: `--ink: #252620`, `--accent: #d2ff4a`, `--paper: #eef0e9`. Set the paper token to the surrounding surface where objects overlap. All accents are in named accent layers and use the single accent token. Parts, outlines, fills and pigment masks move together.

The outer canvas is transparent. There are no embedded bitmaps or noise filters. Reduced-motion preferences show complete resting artwork. Slide applications can use the static SVGs; web hover behavior requires an interactive web embedding.
