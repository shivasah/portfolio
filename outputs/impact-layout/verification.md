# Impact layout and lifecycle navigation

## Changes
- Large user-supplied animated dancers SVG beside adoption metrics on desktop; above them on mobile.
- Four adoption cards form an asymmetric bento. Two timing comparisons use wider cards below.
- Removed all decorative card icons and notch elements from Impact, including design influence cards. Original metric values, descriptions, scope notes and attribution retained.
- Original SVG artwork and keyframes preserved. Responsive root sizing and a playback variable added; visibility controller pauses it outside the viewport and when hidden. Supplied reduced-motion CSS retained.
- Lifecycle entrance now reconciles ScrollTrigger updates, refreshes and initial state, resolving fully skipped entrances to visible cards. Measurements use layout coordinates, independent of menu transforms.

## Design system
Applied build-awwwards-quality-sites with the split-layout-technical skill for visual/content balance. Existing League Gothic / Manrope and orange, yellow, green, blue palette retained. Existing GSAP and sole Lenis scroll owner reused. No Three.js or new dependencies introduced. Asset provenance: assets/agent-impact/SOURCES.md.

## Verified
- Production build, JavaScript syntax and git diff whitespace checks passed.
- Impact HTML structure is balanced; six outcome cards retained; decorative icon markup absent.
- Original SVG geometry and attributes match the supplied source.
- Desktop at 1440 × 1000 and mobile drawer at 390 × 844. Mobile document width equals 390px; artwork and timing cards remain readable.
- Full-page section menu: Direction jump followed by scroll into Lifecycle shows five cards; continued scroll selects three phases and opens Why.
- Fresh homepage drawer: Direction jump followed by scroll shows five opaque, interactive cards without reloading.
- Fresh homepage drawer: Overview → Impact (skips Lifecycle) → Lifecycle resolves all five cards visible and interactive.
- The supplied SVG animation was observed running. Reduced-motion and JavaScript-disabled modes were reviewed in source rather than emulated in the browser.

## Screenshots
- desktop.png
- mobile.png
- mobile-timing.png
- ../lifecycle-navigation/after-section-jump.png
- ../lifecycle-navigation/drawer-after-jump.png
