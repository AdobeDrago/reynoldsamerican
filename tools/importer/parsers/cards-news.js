/* eslint-disable */
/* global WebImporter */
/**
 * cards-news parser.
 * Source: .featured-articles-container > .featured-article + .additional-articles > .article-item
 * (thumbnail link + .news-meta date/read-time + h3.news-title link).
 * Row per article: image | date | read time | linked headline.
 * Variants: featured-first (source has a .featured-article), text-list (no thumbnails).
 */
export default function parse(element, { document }) {
  const itemSel = '.featured-article, .article-item, .news-item, article';
  let items = [...element.querySelectorAll(itemSel)];
  // drop nested matches (e.g. an <article> inside .article-item)
  items = items.filter((it) => !items.some((o) => o !== it && o.contains(it)));

  const text = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  const cells = [];
  let withImages = 0;
  items.forEach((item) => {
    const img = item.querySelector('img');
    if (img) withImages += 1;

    const dateEl = item.querySelector('.news-date, time, .date');
    const readEl = item.querySelector('.news-read-time, .read-time');
    const date = text(dateEl);
    const read = text(readEl);

    let heading = item.querySelector('h1, h2, h3, h4, h5, h6');
    const thumbLink = item.querySelector('a.featured-thumbnail, a.article-thumbnail, a[href]');
    if (!heading) {
      heading = document.createElement('h3');
      const t = item.querySelector('.news-title, .title');
      heading.textContent = text(t) || (img && img.alt) || '';
    }
    if (!heading.querySelector('a') && thumbLink) {
      const a = document.createElement('a');
      a.href = thumbLink.getAttribute('href');
      a.append(...heading.childNodes);
      heading.append(a);
    }

    cells.push([img || '', date, read, heading]);
  });

  let variant = null;
  if (element.querySelector('.featured-article')) variant = 'featured-first';
  else if (items.length && withImages === 0) variant = 'text-list';

  const name = variant ? `cards-news (${variant})` : 'cards-news';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
