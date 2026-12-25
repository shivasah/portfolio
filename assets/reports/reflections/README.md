# Management Reports reflections artwork

Original layered SVGs supplied from `tak/outputs/final-layered-svgs` on 18 December 2026.

- `01-rules-before-screens.svg` → Rules before screens.
- `02-listen-after-launch.svg` → Listen after launch.
- `03-finish-the-workflow.svg` → Finish the workflow in each release.

The page inlines these masters to retain their texture masks and internal motion. Only root focus/accessibility attributes are adapted for the existing replay buttons. Geometry, named layers, masks, and embedded animation styles are preserved. The site's ink and lime variables supply the palette.

`management-illustrations.js` activates their native CSS motion on hover, focus, and replay; it does not transform their internal layers with the older GSAP profiles. Reduced-motion preferences keep the artwork still.

The Reflections layout uses open alternating illustration/text rows in `management-reflections.css`. A separate wrapper receives a one-time GSAP fade and 20 px lift on scroll; the artwork layers retain their own CSS motion. No numbering or card surfaces are used.
