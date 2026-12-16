# accordion

Custom **accordion** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

| Variation | Option class |
| --- | --- |
| FAQ | `faq` |

## Universal Editor fields

N/A (Document Authoring project)

## Authoring details

One row per item.

| Cell | Content |
| --- | --- |
| 1 | Question / label (plain text. A single paragraph or heading is unwrapped into the `<summary>`) |
| 2 | Answer / body (rich text) |

Each row becomes a native `<details>`/`<summary>`. Extra cells are merged into the body, empty rows are dropped, and a row with no body cell still renders, with an empty body.

`Accordion (FAQ)`: borderless tinted rows (#f2f6fa, 2px gaps) in a `min(1550px, 90%)` band. The JS wraps the question in `.accordion-item-question` and adds an `.accordion-item-icon` plus/minus circle; the bars spin and the answer slides open only when reduced motion is not requested. It also adds `FAQPage` JSON-LD to the page head from the question and answer text.
