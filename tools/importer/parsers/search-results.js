/* eslint-disable */
/* global WebImporter */

/**
 * Parser: search-results  ->  "Search (Results)"
 * Source: search (WordPress /?s)  main.main > div.container > div.search-page
 *   .search-form-wrapper > form.search-form
 *       input.search-field[placeholder="Search …"] + input.search-submit[value="Search"]
 *   article.hentry ... (result items for the current query)  + nav.navigation.pagination
 * The results are dynamic (they depend on ?s / ?page) and are NOT authored: the block
 * renders them at runtime from the query index. Authored rows (block contract):
 *   1: link to the query index (/query-index.json)
 *   2: input placeholder  (source text, verbatim, e.g. "Search …" with U+2026)
 *   3: button label       (source text, e.g. "Search")
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

export default function parse(element, { document }) {
  const cells = [];

  const idx = document.createElement('p');
  const a = document.createElement('a');
  a.href = '/query-index.json';
  a.textContent = '/query-index.json';
  idx.append(a);
  cells.push([idx]);

  const field = element.querySelector('input.search-field, input[type="search"], input[name="s"]');
  const placeholder = clean(field ? field.getAttribute('placeholder') : '');
  const submit = element.querySelector('input.search-submit, button.search-submit, form [type="submit"]');
  const label = clean(submit ? (submit.getAttribute('value') || submit.textContent) : '');

  // Row 3 is positional, so keep row 2 (empty) when only a label exists.
  if (placeholder || label) cells.push([placeholder ? para(document, placeholder) : '']);
  if (label) cells.push([para(document, label)]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'Search (Results)', cells });
  element.replaceWith(block);
}
