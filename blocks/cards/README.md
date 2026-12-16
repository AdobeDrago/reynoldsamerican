# cards

Custom **cards** block: repeating look-alike items. The option class picks the layout and behaviour. Authors write it as e.g. `Cards (Leadership)`, which gives the class `cards leadership`. Use one option per block.

## Authoring (Document Authoring)

Model: `standalone`

A block table with **one row per item**. Cells are read defensively: missing cells are skipped and extra cells are tolerated.

| Option | Rows |
| --- | --- |
| _(default)_ | image \| text (bordered cards in a wrapping grid) |
| `pillars` | icon image \| H3 + short paragraph (centred icon tiles) |
| `news` | image \| date \| read time \| title link. A one-cell row holding only a link is the closing "View All" slide (carousel) |
| `news-grid` | Same rows as `news`, shown as a static grid (4 columns on desktop, 1 on mobile). A row with only a link becomes a "more" link under the grid |
| `featured` | Same rows as `news`. Row 1 is the large featured card; the next rows fill a 2x2 grid |
| `author` | icon image \| heading (name) + paragraph (title). No link and no modal |
| `circles` | image \| link. The link text is the label and the whole round tile is the link |
| `social` | One link around an icon image per row. The image alt text names the network; external links open in a new tab |
| `subnav` | One link per row to an in-page anchor (`#growing-america`). The target is the element with that id or the section whose Section Metadata `anchor` matches it (that section is given the id). The bar stays fixed under the header once you scroll to it and marks the section in view |
| `jump-menu` | Row 1: label text with no link (the dropdown placeholder, e.g. "Jump to Category"). Following rows: one link each (an option). Choosing an option goes to its page; the option that matches the current path is preselected |
| `leadership` | Person row: photo \| H2 name, first paragraph = job title, further paragraphs = bio. The tile shows the photo, name and title; clicking it (or Enter/Space) opens a modal with the photo, name, title and bio. A row with **no heading** is a non-clickable quote tile (e.g. quote-mark image \| blockquote) |
| `videos` | thumbnail \| H3 title + a paragraph link to the Vimeo/YouTube URL. The link is hidden and feeds the player. Tiles sit in a carousel (3 visible on desktop, 1 on mobile, arrows and dots); each opens the video in a modal |
| `timeline` | One slide per row, in order: image \| caption (image slide; a zoom button opens a larger view); one text cell with an H4 date + paragraphs (text slide); one cell that starts with a blockquote (highlight slide). In text and highlight slides, a paragraph reading `Read more…` becomes a button, and everything after it opens in a modal |
| `risk-continuum` | Row 1: desktop chart image \| mobile chart image (the switch is at 900px). Rows 2-5: icon \| H2 + paragraph, the four pop-ups in hotspot order (Smokeless, Heating, e-cigarettes, Nicotine Pouches). Buttons sit over the chart at the recorded hotspot positions (`HOTSPOTS` in `cards-risk-continuum.js`). Any extra rows are listed as buttons under the chart |

All modals are `<dialog>` elements. They close with the X button, Esc, or a click on the backdrop, and focus goes back to the control that opened them.

## Supported variations

| Variation | Option class |
| --- | --- |
| Pillars | `pillars` |
| News | `news` |
| News Grid | `news-grid` |
| Featured | `featured` |
| Author | `author` |
| Circles | `circles` |
| Social | `social` |
| Subnav | `subnav` |
| Jump Menu | `jump-menu` |
| Leadership | `leadership` |
| Videos | `videos` |
| Timeline | `timeline` |
| Risk Continuum | `risk-continuum` |

## Code layout

- `cards.js`: the default, `pillars` and `news` variants (pixel-gated against the home page). Every other option is loaded on demand from `cards-<option>.js`.
- `cards-shared.js`: DOM helpers, the image optimisation guard (same-origin, non-SVG only) and the article card markup shared by `news-grid` and `featured`.
- `cards-modal.js`: the shared accessible dialog.
- `cards-slider.js`: the shared scroll-snap slider used by `videos` and `timeline`.
- CSS for the new options in `cards.css` is structural only; source styling comes later.

## Universal Editor fields

N/A (Document Authoring project)
