import {
  el, rowsOf, mediaOf, optimizeImages,
} from './cards-shared.js';

/**
 * circles: round photo tiles; the whole tile is one link.
 * Row: image | link (the link text is the tile label).
 * A row without a link renders an unlinked tile.
 */
export default function decorate(block) {
  const list = el('ul', { class: 'cards-circles-list' });
  rowsOf(block).forEach((cells) => {
    const all = el('div', {}, ...cells);
    const media = mediaOf(all);
    const link = all.querySelector('a');
    const text = (link ? link.textContent : all.textContent).trim();
    if (!media && !text) return;
    const tile = link
      ? el('a', { href: link.getAttribute('href'), class: 'cards-circle' })
      : el('div', { class: 'cards-circle' });
    if (link && link.title) tile.title = link.title;
    if (media) tile.append(el('span', { class: 'cards-circle-media' }, media));
    if (text) tile.append(el('span', { class: 'cards-circle-label' }, text));
    list.append(el('li', {}, tile));
  });
  optimizeImages(list, '400');
  block.replaceChildren(el('div', { class: 'cards-circles' }, list));
}
