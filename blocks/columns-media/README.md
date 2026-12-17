# columns-media

Custom **columns** block. Purpose: pair text and calls to action with photos in a fixed column layout.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Each row is a set of columns; each cell holds any of heading, image, text and a link (rendered as a button). An image-only cell becomes a media column. With captioned-image, the paragraph right after an image is its caption.

## Supported variations

| Variation | Option class |
| --- | --- |
| Dark | `dark` |
| Captioned Image | `captioned-image` |
| Image Left Narrow | `image-left-narrow` |
| Text Panel | `text-panel` |
| Media Split | `media-split` (added automatically by the block JS to a one-row image + heading/CTA text block in a section styled `grey`) |

Links that wrap only an image (social icons) are laid out as one evenly spaced row.

## Universal Editor fields

N/A (Document Authoring project)
