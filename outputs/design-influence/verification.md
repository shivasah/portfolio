# Design influence update — 25 December 2026

- Applied build-awwwards-quality-sites with agency-grid-layout-minimal for grid discipline and illustration/copy alignment.
- Original user artwork preserved byte-for-byte: a → Visible state, b → Fleet operations, c → One workflow, d → Guided configuration. Source mapping is in assets/agent-design-influence/SOURCES.md.
- Retained existing copy, Manrope / League Gothic typography and the site’s yellow, green, orange and blue palette.
- Four separate cards, illustrations above text; two desktop columns, one mobile column.
- Existing reveal classes retained with the existing GSAP/Lenis system; no new animation engine or Three.js added.
- Visual checks: 1440×1000 desktop, 390×844 mobile, and the live homepage case-study drawer. All four images loaded and revealed. Mobile grid width and scroll width both 354px; no card-grid horizontal overflow.
- Static artwork and text remain semantic HTML, with explicit image dimensions and lazy loading; decorative images have empty alt text. No new controls or hover-only content.
- Reduced-motion and no-JavaScript modes were not separately emulated; this change adds no script or motion dependency.
- npm run build passed (TypeScript and Vite); git diff --check passed.

Proof: desktop.png, mobile.png, mobile-guided.png.
