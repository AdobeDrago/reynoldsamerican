# timeline

Custom **custom** block. Purpose: Interactive history timeline grouped into eras with dated entries, images and pull quotes.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Era row: one cell starting with a heading (h2/h3) such as "1850 – 1918", optionally followed by a paragraph with the era name ("Growing America"). Starts a new era. Image row: image | caption. Entry row: one cell with a date heading (h4) and body paragraphs. Quote row: one cell holding a blockquote. Image, entry and quote rows can end with an extra cell `small`, `medium` or `large` to set the item width. A row with only a `#anchor` link (e.g. "Growing America" → `#growing-america`) adds an intro jump link to the era legend. Images get a zoom button that opens them in a modal.

## Supported variations

| Variation | Option class |
| --- | --- |
| Pager | `pager` (per-era slider with prev/next arrows) |
| Era Legend | `era-legend` (sticky era jump bar; placed under the page title band when the first section has an h1) |

## Universal Editor fields

N/A (Document Authoring project)
