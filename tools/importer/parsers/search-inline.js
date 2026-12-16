/* eslint-disable */
/* global WebImporter */

/**
 * Parser: search-inline  ->  "Search (Inline)"
 * Source: media-center, news-listing  div.news-filter-form > form.news-search-form
 *   live: <form action="https://www.reynoldsamerican.com/" method="get">
 *           <input type="hidden" name="post_type" value="news">
 *           <input type="text" name="s" class="search-input" placeholder="Search Media Center...">
 *           <button class="search-button"> (icon)
 * Row 1: the placeholder text.
 * The block's default action is /search?q=<term>&type=news, which matches the source
 * (post_type=news). Only a different post_type adds a link row (/search?type=<value>).
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  const input = element.querySelector('input.search-input, input[type="text"], input[type="search"], input[name="s"]');
  const placeholder = clean(input ? input.getAttribute('placeholder') : '');
  if (placeholder) {
    const p = document.createElement('p');
    p.textContent = placeholder;
    cells.push([p]);
  }

  const postType = element.querySelector('input[type="hidden"][name="post_type"]');
  const type = postType ? (postType.getAttribute('value') || '').trim() : '';
  if (type && type !== 'news') {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = `/search?type=${encodeURIComponent(type)}`;
    a.textContent = a.getAttribute('href');
    p.append(a);
    cells.push([p]);
  }

  if (!cells.length) cells.push(['']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'Search (Inline)', cells });
  element.replaceWith(block);
}
