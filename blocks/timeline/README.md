# timeline

Custom **custom** block. Purpose: Interactive history timeline grouped into eras with dated entries, images and pull quotes.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Era row: one cell starting with a heading (h2/h3) such as "1850 – 1918", optionally followed by a paragraph with the era name ("Growing America"). Starts a new era. Image row: image | caption. Entry row: one cell with a date heading (h4) and body paragraphs, optionally followed by a second cell with the entry's full text; this adds a "Read more…" button that opens the full text in a dialog. Quote row: one cell holding a blockquote, optionally followed by a second cell with the full text (same "Read more…" behaviour). Image, entry and quote rows can end with an extra cell `small`, `medium` or `large` to set the item width. A last cell reading only `small`, `medium` or `large` is always taken as the size, never as a caption. Each era gets an id from its name ("Growth, Expansion & Progression" → `#growth-expansion-progression`) for the era-legend block to link to. Images get a zoom button that opens them in a modal.

## Supported variations

| Variation | Option class |
| --- | --- |
| Pager | `pager` (per-era slider with prev/next arrows) |

For the sticky era jump bar, use the separate `era-legend` block in its own section.

## Universal Editor fields

N/A (Document Authoring project)
