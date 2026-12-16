# columns

Custom **columns** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

| Variation | Option class |
| --- | --- |
| Callout | `callout` |
| Media | `media` |
| Panels | `panels` |

## Universal Editor fields

N/A (Document Authoring project)

## Authoring details

One row per layout row; one cell per column. Default `Columns` behaviour is unchanged: cells sit side by side from 900px and stack below, and a cell that holds only an image is shown first on mobile.

| Block name | Use | Content |
| --- | --- | --- |
| `Columns` | Generic side-by-side content | Any cells |
| `Columns (Callout)` | Heading/copy beside a highlighted statement | Cell 1: heading and copy. Last cell: a statement, drawn as a tinted, centred panel |
| `Columns (Media)` | Copy beside an image or video poster | One copy cell and one image cell, in either order |
| `Columns (Panels)` | Info/contact panels | Each cell is a grey, rounded, centred panel. A `mailto:` link shows as a button |

### Video modal (`media`)

In the image cell, put the poster image, then a paragraph with the Vimeo URL (`https://player.vimeo.com/video/<id>?...` or `https://vimeo.com/<id>`). The block hides the link, puts a play icon on the poster, and opens the video in a modal `<dialog>` that autoplays. Closing the modal (close button, Esc, or a click on the backdrop) stops the video. If either the image or the Vimeo link is missing, the cell renders as authored.
