import {
  el, rowsOf, parseNewsRow, newsCard, optimizeImages,
} from './cards-shared.js';

/**
 * news-grid: static grid of article cards (no carousel).
 * Rows: image | date | read time | title link (same model as news). A row holding only a link
 * (no image, no date) becomes a "more" link under the grid.
 */
export default function decorate(block) {
  const list = el('ul', { class: 'cards-news-grid-list' });
  const extras = [];
  rowsOf(block).forEach((cells) => {
    const data = parseNewsRow(cells);
    if (!data.media && !data.date && !data.time && data.href) {
      extras.push(el('p', { class: 'cards-news-grid-more' }, el('a', { href: data.href }, data.title)));
      return;
    }
    if (!data.media && !data.title && !data.date) return;
    list.append(el('li', {}, newsCard(data)));
  });
  optimizeImages(list);
  block.replaceChildren(el('div', { class: 'cards-news-grid' }, list, ...extras));
}
