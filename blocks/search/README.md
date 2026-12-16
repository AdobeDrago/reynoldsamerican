# search

Custom **search** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: one row, one cell of content.

## Supported variations

| Variation | Option class |
| --- | --- |
| Inline | `inline` |
| Results | `results` |

## Universal Editor fields

N/A (Document Authoring project)

## Authoring details

### `Search (Inline)`

A compact search box that submits to the results page.

| Row | Content | Required |
| --- | --- | --- |
| 1 | Placeholder text, e.g. `Search Media Center...` | No (defaults to `Search...`) |
| any | A link to use as the form action, e.g. `/search?type=news` | No |

With no link, the form submits `GET /search?q=<term>&type=news`, because the source searched `post_type=news`. With a link, the form submits to that path, and the link's query parameters (except `q`) become hidden fields.

### `Search (Results)`

The search results page.

| Row | Content | Required |
| --- | --- | --- |
| 1 | Link to the query index, e.g. `/query-index.json` | No (defaults to `/query-index.json`) |
| 2 | Input placeholder, e.g. `Search …` | No |
| 3 | Button label, e.g. `Search` | No |

Behaviour:
- Reads the term from `?q=` (or legacy `?s=`) and the page from `?page=N`.
- Reads a content filter from `?type=` (or legacy `?post_type=`). It matches paths that start with `/<type>/`, so `type=news` keeps `/news/...`.
- Results match when every term appears in the title, description or last path segment. Title matches rank first.
- An empty query lists every indexed page.
- Shows 10 results per page. Each result has an `h2` title link and a description excerpt (up to 55 words) ending in `… Continued`, and results are separated by rules.
- Pagination: `Previous`, the first page, the current page ±1, the last page, `…` for gaps, and `Next`. The current page is not a link.
- The page the block is on, plus `/nav` and `/footer`, are left out of results.
- No matches: `Sorry, no results were found.`
- Pagination items are plain inline links separated by spaces (`1 2 … 16 Next`).
- Inline: the magnifier is a CSS-masked `icons/search.svg` drawn in `currentcolor`, so it turns red (#af232f) on hover like the source.

The query index must include `path`, `title` and `description`, and the block follows the sheet's `offset`/`total` paging.
