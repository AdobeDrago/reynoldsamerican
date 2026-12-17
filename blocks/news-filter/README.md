# news-filter

Custom **custom** block. Purpose: Category dropdown plus search field filtering a news listing. Navigation-only: no backend query.

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Row 1 (categories): a list of links, label -> category listing URL. The link matching the current page is preselected; selecting another navigates to it. A plain-text paragraph in the cell becomes the prompt option when no link matches. Row 2 (optional, search): placeholder text, optionally a link whose URL is the search results page (default /search). Submits ?q=<term>.

## Supported variations

| Variation | Option class |
| --- | --- |
| No Search | `no-search` |

## Universal Editor fields

N/A (Document Authoring project)
