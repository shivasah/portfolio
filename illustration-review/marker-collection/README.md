# Management Reports illustrations

25 native, layered SVG illustrations for the Management Reports page. Each retains the existing editorial metaphor and uses the approved marker/charcoal treatment.

- Smooth, variable-width ink contours; visible, irregular vector cutouts rather than zigzag edges or a raster noise filter.
- One organic lime accent, balanced across the collection. The outside canvas is transparent; internal paper silhouettes preserve object overlaps.
- Named semantic parts plus ink, accent and paper layers. Texture and color are attached to the part they belong to.
- Self-contained hover/focus animation in each master SVG; `data-active="true"` also activates it. Reduced-motion support is built in.
- `static/` contains resolved-color copies for applications that do not support CSS custom properties. These keep the same editable vector geometry.

Open `preview.html` for a 256 px gallery with touch replay, a held active pose, reduced-motion control and accent tests. Embed animated files inline or through an interactive SVG object; an HTML `<img>` does not expose internal hover/focus interaction to the host page. Match the `--paper` token to the page surface for internal overlapping silhouettes. Default tokens: `--ink: #252620`, `--accent: #d2ff4a`, `--paper: #eef0e9`.

On the local Management Reports page, the existing animation controller handles scroll entrance, hover, keyboard focus and tap/click replay. The three previously approved lesson illustrations are unchanged. The two large persona scenes and other page diagrams are outside this spot-illustration set.
