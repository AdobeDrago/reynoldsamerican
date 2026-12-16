/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-featured  ->  "Cards (Featured)"
 * Source: media-center  section.featured-articles-block > .featured-articles-container
 *   .featured-article  (large card)  +  .additional-articles > .article-item  (2x2 grid)
 *   each: a.*-thumbnail > img, .news-meta > span.news-date + span.news-read-time, h3.news-title > a
 * Row per article (document order): image | date | read time | title link.
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function relHref(href) {
  if (!href) return href;
  try {
    const u = new URL(href, 'https://www.reynoldsamerican.com/');
    if (/(^|\.)reynoldsamerican\.com$/i.test(u.hostname)) return `${u.pathname}${u.search}${u.hash}`;
  } catch (e) { /* keep as is */ }
  return href;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function articleRow(document, item) {
  const img = item.querySelector('img');
  if (img && img.getAttribute('alt') != null) img.setAttribute('alt', clean(img.getAttribute('alt')));
  const date = clean((item.querySelector('.news-date') || {}).textContent);
  const read = clean((item.querySelector('.news-read-time') || {}).textContent);
  const titleLink = item.querySelector('.news-title a[href]') || item.querySelector('h1 a[href], h2 a[href], h3 a[href], h4 a[href]');
  let titleCell = '';
  if (titleLink) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = relHref(titleLink.getAttribute('href'));
    a.textContent = clean(titleLink.textContent);
    p.append(a);
    titleCell = p;
  }
  return [img || '', date ? para(document, date) : '', read ? para(document, read) : '', titleCell];
}

export default function parse(element, { document }) {
  const cells = [];
  element.querySelectorAll('.featured-article, .article-item').forEach((item) => {
    const row = articleRow(document, item);
    if (row.every((c) => !c)) return;
    cells.push(row);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Featured)', cells });
  element.replaceWith(block);
}
