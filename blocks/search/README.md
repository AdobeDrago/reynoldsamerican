# search

Custom **search** block. Purpose: site search results page. Searches `/query-index.json` client-side across `title`, `description` and `path`, ranked by title, then description, then path matches (ties by `lastModified`, newest first).

## Authoring (Document Authoring)

Model: `standalone`

Single block table. Content: Row 1: link whose URL is the query index (default `/query-index.json`). Row 2: search input placeholder text. Row 3: submit button label. The block reads the term from `?s=` (header search) or `?q=` (news filter) and pages results with `?page=` (10 per page). Descriptions over 55 words are truncated with a linked "Continued".

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
