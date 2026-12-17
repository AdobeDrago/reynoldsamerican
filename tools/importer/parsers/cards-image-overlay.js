/* eslint-disable */
/* global WebImporter */
/**
 * cards-image-overlay parser.
 * Source: #grant-images .row > .image-overlay-container (img + p.overlay-text).
 * Row per tile: image | title (optionally linked).
 */
export default function parse(element, { document }) {
  let items = [...element.querySelectorAll('.image-overlay-container')];
  if (!items.length && element.classList.contains('image-overlay-container')) items = [element];

  const cells = [];
  items.forEach((item) => {
    const img = item.querySelector('img');
    const overlay = item.querySelector('.overlay-text');

    let title = '';
    if (overlay && overlay.textContent.trim()) {
      title = overlay;
    } else {
      const texts = [...item.children].filter((c) => !c.querySelector('img') && c.textContent.trim());
      if (texts.length) title = texts;
    }

    // a link around the image becomes the title link
    const link = img && img.closest('a');
    if (link && item.contains(link) && title && !Array.isArray(title) && !title.querySelector('a')) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.append(...title.childNodes);
      title.append(a);
    }

    if (img || title) cells.push([img || '', title]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-image-overlay', cells });
  element.replaceWith(block);
}
