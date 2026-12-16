import {
  el, rowsOf, parseNewsRow, newsCard, optimizeImages,
} from './cards-shared.js';

/**
 * featured: one large article card beside a 2x2 grid of smaller cards (static, no carousel).
 * Rows: image | date | read time | title link (same model as news). The first row is the featured
 * card; every further row goes into the grid.
 */
export default function decorate(block) {
  const items = rowsOf(block)
    .map(parseNewsRow)
    .filter((d) => d.media || d.title || d.date);
  if (!items.length) {
    block.replaceChildren();
    return;
  }
  const [first, ...rest] = items;
  const main = el('div', { class: 'cards-featured-main' }, newsCard(first));
  const children = [main];
  if (rest.length) {
    children.push(el('ul', { class: 'cards-featured-grid' }, ...rest.map((d) => el('li', {}, newsCard(d)))));
  }
  const wrapper = el('div', { class: 'cards-featured-layout' }, ...children);
  optimizeImages(wrapper);
  block.replaceChildren(wrapper);
}
