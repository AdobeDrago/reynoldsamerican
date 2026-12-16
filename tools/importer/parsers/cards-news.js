/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-news  ->  "Cards (News)"
 * Source (esg-reports, leadership, media-center x9, reducing-harm, who-we-are):
 *   section.news-category-block .news-slider-wrapper > .news-slider .swiper-wrapper
 *     .swiper-slide > article.news-item
 *        a.news-thumbnail > img, .news-meta > span.news-date + span.news-read-time,
 *        h3.news-title > a, p.news-excerpt (hidden on the source, not authored)
 *     .swiper-slide.view-all-slide > .view-all-container > a.view-all-link ("View All")
 * Rows (same model as the home page cards (news)):
 *   image | date | read time | title link   (one row per article)
 *   View All link                           (final one-cell row)
 * Swiper arrows, pagination bullets and duplicate slides are runtime and ignored.
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function relHref(href) {
  if (!href) return href;
  try {
    const u = new URL(href, 'https://www.reynoldsamerican.com/');
    if (/(^|\.)reynoldsamerican\.com$/i.test(u.hostname)) return `${u.pathname}${u.search}${u.hash}`;
  } catch (e) { /* keep */ }
  return href;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function linkPara(document, href, text) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = relHref(href);
  a.textContent = text;
  p.append(a);
  return p;
}

export default function parse(element, { document }) {
  const cells = [];
  const seen = new Set();

  element.querySelectorAll('article.news-item').forEach((item) => {
    if (item.closest('.swiper-slide-duplicate, .slick-cloned')) return;
    const titleLink = item.querySelector('.news-title a[href]') || item.querySelector('h2 a[href], h3 a[href], h4 a[href]');
    const key = titleLink ? titleLink.getAttribute('href') : null;
    if (key && seen.has(key)) return;
    if (key) seen.add(key);

    const img = item.querySelector('.news-thumbnail img, img');
    if (img && img.getAttribute('alt') != null) img.setAttribute('alt', clean(img.getAttribute('alt')));
    const date = clean((item.querySelector('.news-date') || {}).textContent);
    const read = clean((item.querySelector('.news-read-time') || {}).textContent);

    cells.push([
      img || '',
      date ? para(document, date) : '',
      read ? para(document, read) : '',
      titleLink ? linkPara(document, titleLink.getAttribute('href'), clean(titleLink.textContent)) : '',
    ]);
  });

  const viewAll = element.querySelector('.view-all-slide a[href], a.view-all-link');
  if (viewAll) {
    cells.push([linkPara(document, viewAll.getAttribute('href'), clean(viewAll.textContent) || 'View All')]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (News)', cells });
  element.replaceWith(block);
}
