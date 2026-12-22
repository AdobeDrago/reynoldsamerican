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
| Media Text | `media-text` (50/50 image or video + text rows; media stacks above the text on mobile). Top space: 40px (80px desktop) by default; Section Metadata style `space-top-s` gives 64px, `space-top-none` none |
| Media Split | `media-split` (added automatically by the block JS to a one-row image + heading/CTA text block in a section styled `grey`) |

Links that wrap only an image (social icons) are laid out as one evenly spaced row.

A cell holding only an image and one Vimeo/YouTube link becomes a video poster with a play button; a click plays the video in a modal.

## Universal Editor fields

N/A (Document Authoring project)
