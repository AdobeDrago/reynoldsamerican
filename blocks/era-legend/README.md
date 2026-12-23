# era-legend

Custom block. Purpose: sticky bar of jump links to sections of a long page (Our History eras), with the current one highlighted while scrolling.

## Authoring (Document Authoring)

Model: `standalone`

Put the block in its own section, right under the page title band. One row per link, each holding one link to an id on the page:

| Era Legend |
| --- |
| [Growing America](#growing-america) |
| [Establishing the Foundation](#establishing-the-foundation) |

Targets:

- timeline eras get an id from their name (`#establishing-the-foundation`)
- any section can get one with Section Metadata `id` (e.g. `id | growing-america` on the intro section)

Links are coloured green, pink, orange, navy in order. The bar draws its own colour strip, so give the title band above it the Section Metadata style `dark, no-rainbow`.

## Supported variations

None.

## Universal Editor fields

N/A (Document Authoring project)
