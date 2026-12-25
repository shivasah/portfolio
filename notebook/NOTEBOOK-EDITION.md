# Portfolio — notebook edition

A separate local presentation of Shiva Sah’s portfolio, based on the owner-supplied **Superr — Style Reference**. The existing site one directory above is unchanged.

## Preview

From the parent `portfolio` directory:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000/notebook/ . The original remains at http://127.0.0.1:8000/ .

This folder is self-contained: HTML, media, local font files, vendor scripts and built enhancements can be served together without the parent directory. The pages are marked `noindex` while they are an alternate design.

## Direction

- Cream `#fdfbf9`, cocoa `#2b1a07`, warm secondary paper `#f7efe9` and marker orange `#ff6f1e`.
- Fraunces, the reference's suggested display-font substitute; Inter for supporting UI; Caveat for handwritten annotations. Font licenses are in `assets/fonts/`.
- Existing portrait, sketch, event photographs and detailed product UI. No stock imagery or invented project outcomes.
- Outlined cream actions, orange emphasis strokes, name-label treatment, restrained paper motion and a shared orange footer.
- Case studies, writing and tool details retain their native accessible drawers. The paper theme replaces the original glass surfaces and custom cursor in this version.
- One Lenis owner, the existing GSAP runtime, and a static reduced-motion fallback. Original project demonstrations and the lifecycle stack remain functional.

## Implementation

`notebook-theme.css` owns the new visual system. `notebook.js` owns the small opening reveal and photograph lean. HTML changes provide the opening spread, experiment labels and shared footer. React still enhances the CTA and marker components; its unused canvas footer is excluded from this edition's build.

Public product interfaces and article illustrations keep their original brand colours. External tools retain their own designs when opened live.

## Build

From this folder, `npm run build` with the dependencies installed. In this workspace, the existing parent installation can also be used:

```sh
../node_modules/.bin/tsc --noEmit
../node_modules/.bin/vite build
```
