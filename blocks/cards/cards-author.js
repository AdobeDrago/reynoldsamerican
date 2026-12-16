import {
  el, rowsOf, isImageCell, mediaOf, optimizeImages,
} from './cards-shared.js';

/**
 * author: author box. Row: icon | name (heading) + title paragraph(s). No link, no modal.
 * Several rows render several author boxes.
 */
export default function decorate(block) {
  const cards = rowsOf(block).map((cells) => {
    const card = el('div', { class: 'cards-author-card' });
    cells.forEach((cell) => {
      if (isImageCell(cell)) {
        const media = mediaOf(cell);
        if (media) card.append(el('div', { class: 'cards-author-media' }, media));
      } else if (cell.textContent.trim()) {
        const body = el('div', { class: 'cards-author-body' });
        body.append(...cell.childNodes);
        card.append(body);
      }
    });
    return card;
  }).filter((card) => card.children.length);
  cards.forEach((c) => optimizeImages(c, '200'));
  block.replaceChildren(...cards);
}
