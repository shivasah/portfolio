# One report, four connected capabilities

Original horizontal illustration for Management Reports, integrated into the existing “What the work changed” section.

- `preview.html`: self-contained offline preview, including local GSAP/ScrollTrigger and the website's Inter font. Scroll through the sequence or choose Pages, Web, Patterns, or Review. “Show still illustration” reveals every explanation without scroll choreography.
- `report-capabilities.svg`: editable native vector master. Four named scene groups, smaller gesture assemblies, local pigment masks, and a single continuous ink connection. No embedded bitmap or SVG noise filters.
- `report-capabilities.css` and `.js`: application styles and scroll choreography. The production page uses its existing GSAP/Lenis setup; no extra scrolling engine.

## Color

The wrapper controls `--accent` (very pale sage, `#e3eee7`), `--ink` (`#24372f`), and `--paper` (`#f6f7f1`). Accent geometry lives in named `data-layer="accent"` groups. Paper fills occlude overlaps; the surrounding SVG canvas is transparent.

## Motion

Scroll progresses through pages separating, a chart inspection tooltip, controls aligning on a shared rail, and a review panel opening. Only the current scene enlarges. Reverse scrolling restores earlier states. The connecting line stays in place.

On narrow screens, the same horizontal artwork pans to the active scene. Captions sit below it. Step controls support keyboard and touch. System reduced-motion preference shows the complete static content. Very short viewports also use the static layout.

The site integration replaces only the four items in `#influence`, preserving their copy. Reflections below remain unchanged. A small `PortfolioMotion.scrollToPosition` method connects the step controls to the existing Lenis owner.
