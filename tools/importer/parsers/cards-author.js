/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-author  ->  "Cards (Author)"
 * Source: article  aside.news-author > .author-info > img + h4.author-name + p.author-title
 * Row: icon image | H4 name + paragraph title (no link, no modal).
 */
export default function parse(element, { document }) {
  const cells = [];
  const infos = element.querySelectorAll('.author-info');
  const items = infos.length ? [...infos] : [element];

  items.forEach((info) => {
    const img = info.querySelector('picture, img');
    const nameEl = info.querySelector('.author-name, h1, h2, h3, h4, h5, h6');
    const titleEls = [...info.querySelectorAll('.author-title, p')].filter((p, i, all) => all.indexOf(p) === i && p !== nameEl);

    const text = [];
    if (nameEl && nameEl.textContent.trim()) {
      const h4 = document.createElement('h4');
      h4.textContent = nameEl.textContent.trim();
      text.push(h4);
    }
    titleEls.forEach((t) => {
      if (!t.textContent.trim()) return;
      const p = document.createElement('p');
      p.textContent = t.textContent.trim();
      text.push(p);
    });
    if (!img && !text.length) return;
    cells.push([img || '', text]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Author)', cells });
  element.replaceWith(block);
}
