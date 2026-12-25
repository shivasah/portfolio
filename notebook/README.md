# Shiva Sah portfolio

A static, four-page portfolio with GSAP/ScrollTrigger storytelling, Lenis scrolling,
native case-study dialogs, and React islands for text highlights and the string-tie envelope footer. The
checked-in browser bundles run on any static server.

## Local preview

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/. No package installation is needed just to preview.
Keep all HTML, CSS, scripts, assets and vendor files together when deploying.
External article, contact, mentoring and resume links need internet access.

## Editing and building React components

```sh
npm ci
npm run build
```

The build runs TypeScript validation, then Vite writes
`assets/enhancements/site.js` and `site.css`. Commit these generated
files with component changes so the static preview continues to work.
`npm run typecheck` validates TypeScript separately.

The project supports React, TypeScript, Tailwind CSS 4 and shadcn's alias and
directory conventions. No shadcn initialization wizard is needed again.
`components.json` points to:

- Shared UI components: `components/ui/`
- Highlight component: `components/ui/highlight-text.tsx`
- Highlight example: `components/ui/demo.tsx`
- Shared CTA: `components/ui/meadow-cta.tsx`
- CTA styles: `src/cta.css`
- Envelope footer: `components/ui/string-tie-footer.tsx`
- Footer example: `components/ui/string-tie-footer-demo.tsx`
- Class utility: `lib/utils.ts`
- Tailwind theme and utilities: `src/index.css`
- React mounting entry: `src/enhancements.tsx`

The `@/` alias resolves to the repository root. Keeping reusable components in
`components/ui/` makes supplied shadcn imports and future CLI-generated components
resolve consistently. To add a future shadcn component, run
`npx shadcn@latest add <component-name>`, then import it from an application entry.
The current site does not require shadcn's full application scaffold.

Tailwind's theme and utilities are imported separately to avoid applying Preflight
to existing case-study demonstrations. `tw-animate-css` is included.
`--accent-green: #c5f83a` supplies the default lime highlight.

`HighlightText` accepts `children` and `className`. Every highlight uses the same
`--accent-green` lime token. Its background sweeps left to right once on entering
the viewport, using the shared GSAP/ScrollTrigger runtime. The text stays visible.
Reduced motion shows the full highlight immediately; component cleanup removes
its animation and trigger. It needs no provider, icon, or image.
Keep highlighted phrases short so the inline-block fits on mobile. In existing
HTML, use a span such as:

```html
<span data-highlight="lime">visible to the author</span>
```

The entry upgrades this readable text to the React component. If JavaScript is
unavailable, the original text remains visible.

The owner-supplied Meadow Rise footer provided the shared CTA treatment.
`MeadowCta` accepts native anchor props; `MeadowCtaContents` enhances existing
anchors marked `data-cta`. Destinations, downloads, target attributes and case
sheet delegation stay on the original anchor. The arrow swaps on hover/focus,
with a pointer-centered green fill and a small pointer lean. Reduced motion
removes animated movement. No additional package or context provider is needed.

## Pages and interaction

- `index.html`: introduction, selected work, writing, experiments, talks, footer.
- `agent-management.html`: full Agent Management case study.
- `management-reports.html`: full Management Reports case study.
- `resume.html`: experience and the owner's hosted PDF resume.

Homepage case links open a large native dialog with an independently scrolling
same-origin iframe, persistent chapter controls, progress, close and full-page
controls. Shared links use `#case/management-reports` or
`#case/agent-management`. Original standalone URLs still work.

`case-sheet-bridge.js` exchanges validated same-origin messages for section
navigation and progress. Native dialogs contain keyboard focus; closing restores
focus and the home-page scroll position. Embedded cases use native scrolling.

## Motion and visual system

- `studio.css`: shared layouts, forest green/paper/charcoal palette and case-sheet chrome.
- `reference-scenes.css`: bold Inter typography, editorial hero, photo cards,
  lifecycle fan and the layered case-study stack.
- `visitor-cursor.js` / `visitor-cursor.css`: reference-style green visitor cursor
  labelled “You”; fine-pointer devices only, with native text-editing cursors.
- `reference-scenes.js`: hero selection, scroll-driven floating photos and
  lifecycle fan reveals; pointer, touch and keyboard flips.
- `studio-motion.js`: one Lenis instance per top-level page, GSAP reveals,
  desktop stacking project sequence, modal behavior and progressive enhancements.
- `studio-glass.js`: one decorative Liquid Glass surface behind the native hero
  link, with a plain CSS fallback. It runs only on larger fine-pointer displays.
- `vendor/`: pinned GSAP 3.13.0, ScrollTrigger 3.13.0, Lenis 1.3.17,
  html2canvas 1.4.1, and the Liquid Glass sources and licenses.

Reduced motion removes the pinned sequences, smooth scrolling and decorative
glass. Mobile uses vertical project sections, a photo grid and a horizontally
scrollable lifecycle deck. Existing product demos remain intact. Their animated cursors use the same
arrow-and-label shape: blue “Adnan” in Agent Management and violet “Emily” in
Management Reports, sized to remain readable when the demos scale.

Inter is locally hosted, with bold headings matching the owner’s final type
reference. The envelope also uses Inter, with the owner’s signature retained as artwork.
Primary accents use a subtle forest gradient from #185f4c to #0f4738.

Lifecycle cards fan out as the section enters view. Hover reveals details; click
or tap holds the back open. Enter toggles the focused card, arrow keys move
between cards, and Escape returns it to the front without closing the case sheet.

The supplied StringTieFooter renders the owner’s contact links and signature. Its
cord winds with scroll, unwinds on either seal button, and responds to dragging.
Opening moves focus to the note’s contact link. The canvas loop rests when settled,
pauses offscreen or when the document is hidden, and cleans up on unmount.
The footer needs no context provider or external animation dependency. Readable
contact links remain available when JavaScript is disabled.

The hero, lifecycle, photo gallery and envelope use progressive enhancement.
Without JavaScript their content remains available in ordinary document flow.

The Unicorn Studio skill was reviewed, but no published project ID or scene JSON
was supplied. No placeholder embed or unnecessary SDK request is shipped. A real
scene can be integrated later if one is provided.

## Content and maintenance

- Owner-supplied destinations are in `site-config.js` and the page links.
- The verified Agent Management improvement is **2 weeks to 2 days**.
- Preserve real screenshots, photos, citations and project details.
- Older versioned styles/scripts may still support the detailed case studies.
  Check references in HTML, CSS and JavaScript before removing them.
- Report frame images are loaded dynamically by `management-report-flow.js`.
- Earlier cleanup removed obsolete audits, release notes, demos and unused files;
  Git history retains them. New package manifests are intentional build inputs.
- See `THIRD-PARTY-NOTICES.txt` for asset, library and design-reference provenance.

The work is local and has not been committed, pushed or deployed.


## Latest layout and interaction refinements

- The home hero responds to viewport height. Work, Resume, and the 7+ years line fit the first screen at 1280×600, 1280×720, 1440×900 and mobile widths down to 320×568. Mobile places those details before the portrait.
- Visitor cursor: 18×24 arrow and 12 px name. Walkthrough labels target 11 screen pixels as their demos scale.
- `case-sheet.css` separates the compact outside glass toolbar from the white reading panel. The white panel contains the case study; chapter navigation is in the outside toolbar. `case-sheet-glass.js` uses the actual Liquid Glass shader and an isolated viewport snapshot, with a CSS glass fallback. Chapter controls wait for the embedded page to finish its initial layout.
- `reports-gravity.js` / `.css` turn Customer, Business, and Platform into three readable circular notes. Matter.js provides collisions and a central attraction. Drag or use arrow keys on desktop. Narrow screens and reduced motion use normal document flow.
- `agent-bubbles.js` / `.css` replace the old 95-dot field with a compact Three.js illustration: 95 pearl, mint, and green bubbles, each representing 1,000 agents. The locally hosted Three.js modules load when the section approaches the viewport. The counted static fallback remains available without WebGL.
- Physics scenes stop after settling or a bounded interaction window, and pause offscreen or when hidden. Geometry, materials, textures, renderers, and observers are disposed when the page unloads.

The new vendor libraries are Matter.js 0.20.0 and Three.js 0.180.0. Their MIT licenses are retained under `vendor/`.

## Small-tool viewers and hover cursors

- `tool-sheet.js` / `.css` open Letterwave, Squarekin, and Keygobblin in a large homepage modal with the same outside glass toolbar as the case studies. The live iframe loads on demand; “About the tool” keeps the existing descriptions. Switching tabs preserves the live tool's state, and closing unloads it.
- Cash Flow Feedback opens its existing internal-tool description in the same viewer; no private app is embedded or publicly linked.
- Tool links retain their external destinations for JavaScript-free browsing and modifier clicks. The toolbar also provides an explicit new-tab link. Viewer URLs use `#tool/letterwave`, `#tool/squarekin`, `#tool/keygobblin`, or `#tool/cashflow`.
- Tabs support arrow keys, Home and End. The close control restores focus and homepage scrolling. Escape works in the viewer controls; cross-origin tools handle their own keyboard events.
- The visitor cursor changes to a matching compact forest-green hand over enabled controls, retaining the “You” label. Native editing cursors remain available, and touch devices have no custom cursor. External embedded apps retain their own cursors.
- The shared glass adapters ignore disposed or lost WebGL contexts during asynchronous image loading, preventing a resize race.

Verified all three public embeds, internal-tool details, tab keyboard navigation, retained input between tabs, close/focus restoration, and the 390×844 mobile viewer without horizontal overflow.

## Interactive tool thumbnails and compact modal headers

The tool cards are ordered Keygobblin, Squarekin, Letterwave, Cash Flow Feedback. `tool-thumbnails.js` uses the existing local Three.js 0.180.0 modules with one lazy shared renderer. The Bun character follows the pointer, the QR sculpture raises its tiles, the envelope unfolds, and feedback cards fan out. GSAP 3.13.0 quickTo tweens respond to hover and keyboard focus. The existing Lenis 1.3.17 controller remains the sole page scroll owner.

The four local JPEG previews are rendered from the actual models. They remain visible when WebGL is unavailable; reduced motion renders still models. Rendering is event driven, with no permanent idle animation loop. Geometry, materials, textures, observers and renderer resources are released on disposal.

Case and tool viewers now put title, type, section navigation and close in one outside glass row. Chapter navigation scrolls horizontally, including mouse-wheel support, while the close button remains visible. Mobile hides the supplementary external-link control to prioritize navigation and dismissal. The content starts about 50 pixels higher.

## City analogy and 95K bubbles

The city analogy uses forest-green roads, mint and warm-white buildings, sage traffic and fluorescent-lime monitoring accents, and chamfered solids. A GSAP ScrollTrigger timeline labels the clouds, city, junction and cameras beats. Its existing canvas projection and traffic simulation remain intact; no second smooth-scroll controller is introduced. The static city fallback was re-rendered from the updated scene.

`agent-bubbles.js` / `.css` replace the previous capped ornaments with 95 plain spheres. Hover expands their target positions to 1.65× the resting spread, with additional local pointer repulsion. Bounds keep the spheres inside the compact viewport. Leaving returns them to their resting arrangement; reduced motion keeps them still. Each bubble represents 1,000 agents.

Validation covered desktop and 390×844 mobile layouts, modal chapter navigation, working hover reactions, no-WebGL poster fallbacks, still reduced-motion previews, and the city’s junction/camera states. JavaScript syntax, CSS parsing and local HTML asset checks pass. Work remains local and undeployed.


## Lifecycle priorities, learnings, and final colour refinements

The lifecycle story opens from a stacked deck into five shadow-separated cards, then brings Installation, Upgradation and Configuration forward. A GSAP ScrollTrigger timeline controls both card positions and the rationale reveal inside a native sticky stage. It uses measured document offsets so jumping to the Lifecycle chapter in the iframe does not skip the animation. The Why accordion opens with the selection; subsequent manual toggling is respected. Existing hover, tap, Enter, arrow-key and Escape card controls remain available. Mobile and reduced motion show the priorities and rationale without a pinned sequence.

`learning-cutouts.css` gives both case studies rounded lesson cards with a concave lower-right cutout and their existing icons in separate circular fields. The original lesson text stays visible. Desktop uses two columns for Agent Management and three for Management Reports; mobile uses one column.

The 95K illustration is now a supporting block inside Context, with no separate chapter tab. The city cameras, scan fields and detection brackets use fluorescent lime #c5f83a; vehicles use sage, mint and warm white. The static fallback has been regenerated from this final palette. Footer metadata labels Product design, Shiva Sah and Systems & stories have been removed; the contact signature remains.

Verified in the real case-study modal: stacked → fan → three priorities and automatic rationale; keyboard flips and manual accordion control; desktop and 390×844 lesson layouts with no text/icon overlap; mobile and reduced-motion lifecycle fallbacks; 95 bubbles within Context and their expanded hover state; the cleaned footer. The TypeScript/Vite production build, changed JavaScript syntax, CSS parsing, duplicate-ID and local-resource checks pass. The local server remains at http://127.0.0.1:8000/. Nothing has been deployed.


## Lifecycle layout correction

The fan now reserves space for the complete rotated card outlines and shadows. Card dimensions scale with viewport height; the decision statement and Why accordion form a separate two-column row beneath the deck. The sticky stage is vertically balanced, and its scroll runway is calculated from its actual content height rather than a fixed 700-pixel allowance. Narrow screens retain the horizontal deck and stacked explanation.

Verified in the case-study modal at 1280×720 and 1720×996: 26 px and 31 px clearance respectively between the lowest card edge and the explanation row, with extra padding before its text. The 390×844 layout has no horizontal page overflow and preserves a 24 px gap below the deck. Keyboard flip details fit within the compact cards; Enter and Escape work. Production build, JavaScript syntax, CSS parsing and whitespace checks pass. Existing Inter, palette, supplied icons, GSAP 3.13.0 and Lenis 1.3.17 are retained; no new imagery, library or Three.js scene was added.


## Enlarged experience, accurate learning-card notches, and cursor contrast

The Agent Management final-experience section now uses a left narrative column for the title, Admin Adnan scenario, synchronized step copy, controls and progress. The right column holds the full product viewport. At 1280×720 the product screen increased from 582×381 to 799×524 CSS pixels; at 1720×996 it renders at 1098×720. On mobile the narrative is followed by the full-width screen with a 22 px gap. Next/previous and keyboard End navigation were verified against the matching step description and screen label.

The learning-card geometry now follows the rounded inset notch shown in the user-supplied Notched Project Card reference (https://21st.dev/@maudbenaddi/components/notched-project-card), including both curved joins and a separate icon circle. The previous radial quarter-circle mask is removed. Existing lesson text and icons are preserved on both case studies, with padding that keeps text above the notch on mobile.

The green visitor hand has a 3.5-unit off-white SVG outline (about one CSS pixel outside the fill at its displayed size), plus a light edge on the You label. It remains legible over green controls without enlarging the cursor.

Verified desktop, widescreen and 390×844 mobile layouts; synchronized step navigation; no mobile horizontal overflow; all lesson text clear of the notch; cursor contrast over an active green chapter button. Production build, changed CSS parsing, duplicate-ID and whitespace checks pass. Work is local and undeployed.


## Persistent navigation and connected case studies

`home-navigation.css` and `home-navigation.js` keep the home header in a compact fixed glass pill, with native links, current-section state, and an accessible mobile menu. The existing vendored dashersw/liquid-glass-js library provides one decorative WebGL surface. Its isolated 120-pixel-high viewport snapshot refreshes after scrolling stops; live CSS backdrop blur handles scrolling. A single GPU surface/texture is reused, cleaned up on pagehide, and replaced by the ordinary glass-styled menu if WebGL/capture is unavailable or reduced motion is requested. This is snapshot refraction, not continuous video/canvas sampling.

Both case studies end with a next-project hook and actual product preview. Native links work standalone; in the homepage modal the same-origin bridge replaces the current case and updates its title, section rail and URL. Close returns directly to the homepage, including after switching cases. Case and tool modals share a full-viewport slide-up entrance and downward dismissal, with instant reduced-motion behavior.

`case-section-stack.js` and `.css` implement the public visual behavior of https://annnimate.com/animations/section-stack using native sticky chapters and GSAP ScrollTrigger. This is an original implementation, not the reference's paid source. Each chapter finishes its natural reading length before the next overlaps it; the outgoing chapter scales to 94%, rounds to 28px and dims slightly. Flow markers preserve chapter navigation and timing. Refreshes temporarily measure normal flow so nested lifecycle and walkthrough timelines remain accurate. Reduced motion retains stacking without scale or dimming.

Verified at 1280×720 and 390×844: persistent navigation, current-section links, mobile Escape/focus behavior, no horizontal overflow, both next-case links within the modal, full-viewport modal motion, lifecycle priorities, synchronized walkthrough controls, and chapter overlap. The shader reached its ready state with a visible canvas. Temporary local fixtures verified no-WebGL navigation and reduced-motion chapters; the fixtures were removed. TypeScript/Vite build, JavaScript syntax, duplicate IDs, linked scripts/styles and whitespace checks pass. Work remains local and undeployed.


## Chapter-only stack correction

The section explorer, iframe bridge and transition system now share `case-config.js`. Stacking happens only when entering the next named explorer chapter: nine handoffs in Agent Management and ten in Management Reports. Intermediate subsections retain normal document flow and their existing internal animations. The outgoing chapter's final subsection holds its last view, avoiding DOM wrappers that would disrupt existing case-study layouts. The final next-case invitation is not stacked. Completed outgoing layers are hidden so they cannot show through subsection spacing.


## Full-height glass drawer

Case studies and small tools now use a right-aligned, full-height reading surface. The title, type, company/category, close control, section explorer and external link sit in a separate left rail. Chapter navigation scrolls vertically. The existing bottom-up entrance and downward dismissal remain intact.

The rail combines fluted CSS highlights and backdrop blur with the vendored Liquid Glass JS renderer. Its shader refracts the captured homepage through vertical ribs. Capture runs on opening and layout changes, and the GPU surface is released on dismissal; this uses a static snapshot of the locked homepage, not continuous sampling. A CSS glass fallback remains when WebGL is unavailable or reduced motion is requested.

On narrow screens a 58-pixel rail keeps the close button and Sections/Views toggle visible. Opening it overlays a wider chapter list without resizing the iframe. The content becomes inert while the explorer is expanded; selection, outside click or Escape collapses it. A subsequent Escape dismisses the modal.

Verified at 1280×720 and 390×844: top-to-bottom reading bounds, all 11 report chapters visible on desktop, chapter jumps, mobile selection and Escape/focus behavior, tool detail layout, shader-ready canvas, canvas cleanup on close and successful reopen. A temporary no-WebGL fixture verified the fallback and close control, then was removed. JavaScript syntax, CSS parsing, unique HTML IDs, linked scripts/styles and whitespace checks pass. Work remains local and undeployed.


## Right-side navigation, reading drawers, and the exploration bento

The full-height drawer now enters from the left and returns to the left on dismissal. Navigation is on the right and fades/slides into view only after the drawer has landed. Case-study Overview fills the entire width, with only Close visible; the rail begins at At a glance. The same-origin bridge preserves the current chapter offset when the iframe width changes. The glass extends behind the rounded reading surface, eliminating the corner gap. Fluted CSS and custom shader distortion are removed; the actual Liquid Glass JS Container remains, with its static viewport snapshot, ordinary blur fallback and GPU cleanup.

Close now uses the shared Meadow CTA with an X glyph. Sidebar chapter labels are 16px. Both pointer shapes have off-white outlines. The retired clay-cursor stylesheet is no longer loaded; the native fallback uses the same new green artwork as the visitor cursor. The 95K block stays inside Context and has a 100dvh minimum height, larger Inter typography and the existing interactive 95-sphere illustration.

Each case study ends with a separate dark exploration bento: an explicit end-of-case marker, the next project, Keygobblin, Squarekin and a writing invitation. Tool and reading invitations open their respective drawers above the case study and return to the same reading position when closed. Each tool sidebar recommends two other tools; each reading sidebar recommends a related piece and, for full articles, includes a section outline.

Four complete articles by Shiva were imported from the author's public Medium RSS feed into assets/writing/articles.json, preserving their body copy and canonical source links. The import sanitizer allows article markup only and strips scripts, frames and unsafe attributes. Article images retain their publisher URLs and require network access. Level Up and the IEEE paper are explicitly labelled publication previews with original links. The Blue in Green is a print-publication entry, with no digital copy invented. Reader links work without JavaScript by opening the original source; bento links fall back to the homepage drawer route.

Verified at 1280×720, 1440×1000 and 390×844: full-width Overview, the scroll-preserving sidebar handoff, leftward dismissal, nested reading/tool drawers, related-item switching, mobile menu and Escape behavior, both bento endings, and the 100dvh agent scene. A temporary no-WebGL fixture verified the readable glass fallback and dismissal, then was removed. The TypeScript/Vite production build, changed JavaScript syntax, CSS parsing, four-page duplicate-ID/local-resource checks, article markup/outline checks and whitespace checks pass. Changes remain local and undeployed.


## Smooth collapsible left navigation and shared ending

Drawers now enter from the right. Their left liquid-glass navigation arrives after the drawer finishes moving, including on Overview. The shared desktop collapse control returns the reading surface to full width; mobile retains its expanding explorer. A measured GSAP transition animates the reserved width, and the same-origin bridge holds the visible reading anchor during resizing. Existing Lenis 1.3.17 now owns case-document scrolling as well as the homepage, with one GSAP ticker callback per document, ScrollTrigger updates, native touch and reduced-motion fallback.

`scrollbars.css` hides scrollbar chrome throughout local pages, nested panels and the report player without disabling wheel, touch, keyboard or programmatic scrolling. External tool applications retain control of their own iframe documents.

At the end of each case study, Reflections scrolls away from a stationary closing surface. The left rail moves upward with this reveal and the ending expands across the viewport. The recommendations use the same Keygobblin and Squarekin Three.js thumbnail renderer, materials, hover/focus behavior and still fallbacks as the homepage. Below the recommendations, the same StringTieFooter component is mounted in the case drawer: identical typography, envelope interaction, contact details and colours. The formerly dark recommendation surface now shares the footer's warm-white paper palette. Tall endings continue in natural reading flow after the reveal.

Verified desktop 1280×720 and mobile 390×844: left-rail alignment, Overview navigation, animated collapse/reopen, chapter links, mobile expansion/selection/Escape, shared tool links, both closing surfaces, and no horizontal page overflow. During the reveal, the rail and Reflections bottom edges matched (468.5px) while the bento remained stationary. The shared envelope opens in the case drawer. A temporary reduced-motion/no-WebGL fixture confirmed instant width changes, no Lenis smoothing and the glass fallback; the fixture was removed. TypeScript/Vite production build, changed JavaScript syntax, four stylesheet parses, five-document ID/resource checks and whitespace checks pass. Work remains local and undeployed.


## Fixed-width drawer and footer reveal (current behaviour)

Opening first covers the viewport with the existing Liquid Glass JS renderer, then slides the reading surface in from the right at its final column width. The left navigation content fades/slides in only after the reading surface settles. The desktop collapse control and its resizing/scroll-compensation code have been removed. The mobile section explorer remains an overlay without changing the reading width. Closing reverses the drawer motion before dismissing the glass.

Case studies now use a full-viewport iframe with a permanent left gutter on their reading sections. A parent SVG mask uncovers the full-width ending beneath Reflections, while the navigation moves upward by the same distance. Neither the iframe nor the case-study column changes width during this handoff. This removes the reflow/contraction that previously occurred before the footer. Tools and readings reserve their left gutter from the start. The shared envelope footer, tool thumbnails and nested drawer return behaviour are preserved.

Verified in the local browser at 1280×720 and 390×844: glass ready before the drawer enters; sidebar hidden until arrival; no desktop collapse control; a constant 998.39px desktop / 326px mobile reading column; matching Reflections/sidebar bottom edges during the reveal; full-width ending; mobile chapter selection; tool and article drawer opening/return; and glass canvas cleanup/reopen. A temporary reduced-motion/no-WebGL fixture confirmed immediate transitions, readable fallback and working dismissal, then was removed. JavaScript syntax, CSS parsing, four-page ID/resource checks and whitespace checks pass. The renderer refracts a viewport snapshot, not continuously sampled video. Changes remain local and undeployed.


## Shared notched cards, lifecycle accordion and Agent walkthrough

The existing learning-card silhouette now also covers 58 text-and-icon cards: two on the homepage, 29 in Agent Management and 27 in Management Reports. `notched-cards.css` reuses the notch geometry and green/lime circular badges in `learning-cutouts.css`. Existing text, approved metrics and local illustration assets remain unchanged. Interactive principles, research insights and ZFI notes retain their native buttons and disclosures; project previews, lifecycle cards and interactive scenes keep their purpose-specific layouts.

The lifecycle's “Why these three phases?” disclosure follows the user-provided `annnimate-morphing-accordion.mp4`: a rounded header, rotating plus, separating rounded body and eased text reveal. `lifecycle-accordion.js` uses the existing vendored GSAP instance and responds to the fan's priority-selection event. Desktop reserves the expanded height to prevent card movement; narrow screens use natural flow. Native details, keyboard interaction, ARIA state, reduced-motion handling and cleanup remain available. No new runtime or asset dependency was added.

Agent Management's final experience now reads vertically: title and Adnan's task above, the large product screen in the middle, and the active explanation, step controls and progress below. Mobile keeps those three rows together. The original eight-step screen sequence, scrolling, keyboard navigation, touch input and named cursor remain. Management Reports retains its existing experience layout.

Verified locally at 1280×720 and 390×844: walkthrough order and bounds, first/last steps, keyboard controls, card copy bounds, native disclosures and accordion opening/closing. All 58 card texts match their previous versions. The TypeScript/Vite build, changed JavaScript syntax, stylesheet parsing, four-page unique-ID/local-asset checks and whitespace checks pass. Changes remain local and undeployed.


## Homepage hierarchy and editorial writing (December 2026)

The opening fold now centres the existing positioning, Work and Resume actions, seven years of experience and current/previous companies. The rotating project-card deck has been removed. Selected case studies follow the introduction immediately, before “How I approach the work.” The approach section has three separate credentials: ADPList mentoring, TEDx speaking and visiting faculty at NID Andhra Pradesh. Its incident-identification KPI was removed.

Both selected-work previews use the existing detailed v120 product images, with the same framing and caption treatment. Agent Management shows the inventory, upgrades and installation UI; Management Reports shows the report editor and live financial data. These are static, non-focusable figures. Only the explicit case-study CTA opens each drawer. The simplified DOM preview, pointer parallax and obsolete hero selector code have been removed. No new image, dependency or Three.js renderer was added.

“Thinking out loud” remains an editorial collection: a featured analogies essay, supporting storytelling/PRES pieces, and four archive cards. All seven existing entries, canonical source links and reading drawers remain. Metadata and reading times come from `assets/writing/articles.json`. Mobile uses a native horizontal snap rail with previous/next controls and a position indicator. Category filters announce the result count and appear only once initialized. Existing local Solar icons are reused.

The design skills are build-awwwards-quality-sites and editorial-portfolio-chapters. GSAP remains the motion system for section entrances and the selected-work stack; the existing single Lenis instance is unchanged. Changes remain local and undeployed.

Validation: the TypeScript/Vite build, changed JavaScript syntax, stylesheet parsing, homepage local-resource and unique-ID checks, and whitespace checks pass. Browser checks covered 1280×720, 1280×800 and 390×844: first-fold actions and tenure fit; chapter order is correct; both thumbnail clicks leave drawers closed with no hover transform/shadow; keyboard CTA activation opens the correct drawer; and the three credentials fit without horizontal overflow. Temporary script-free and simulated reduced-motion pages confirmed visible content, loaded preview assets, disabled smoothing/pinning and immediately visible headings, then were removed.

## Detailed animated product previews and lifecycle entrance (December 2026)

The homepage previews now recreate the supplied v120 images as proportional HTML/CSS product UI. `case-thumbnails.css` preserves the full inventory table, purple tabs and installation progress, and the report editor, financial metrics, blue smart chips and teal chart. The two floating panels in each preview have independent scroll and pointer depth layers. GSAP plays finite installation/chart/confirmation sequences on entry, pauses them offscreen or behind a drawer, and allows a replay when the pointer returns after eight seconds. The screenshots remain the no-JavaScript and reduced-motion fallback. Preview contents remain non-focusable illustrations; only the case-study CTA opens a drawer.

The Agent Management lifecycle uses the supplied card-stack recipe with five real phases. A five-second GSAP entrance brings cards upward at accelerating intervals, adds a brief landing compression, opens the entire fan at 6.5-degree increments, pulls the camera back and lifts the centre card. Card order remains fixed during the entrance. Scroll then selects Installation, Upgradation and Configuration while revealing the existing explanation and morphing accordion. Hover/tap details are available after the entrance. Narrow screens retain the swipeable card rail, and reduced motion presents the phases without the entrance.

Verified at desktop 1280×720 and mobile 390×844: detailed UI rendering, three distinct parallax depths, installation ending at 75% / 18 hosts, CTA drawer opening, lifecycle fan spacing, hover flip, three-priority handoff, accordion closing and no horizontal page overflow. The centre card clears its instruction by 43px in the desktop drawer, and the priority explanation begins below every card. TypeScript/Vite build and changed JavaScript syntax checks pass. No new dependency or Lenis instance was added. Changes remain local.
