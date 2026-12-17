/* eslint-disable */
/* global WebImporter */
/**
 * cards-foundation parser.
 * Source: div.row > a.column (whole card is a link) > .top-row img + .bottom-row text.
 * Row per card: logo image (linked to the foundation page) | description.
 */
export default function parse(element, { document }) {
  const columns = [...element.querySelectorAll(':scope > .column, :scope > a.column')]
    .filter((c, i, arr) => arr.indexOf(c) === i);
  const items = columns.length ? columns : [...element.children];

  const cells = [];
  items.forEach((col) => {
    const href = col.tagName === 'A' ? col.getAttribute('href') : (col.querySelector('a[href]') || {}).href;
    const img = col.querySelector('.top-row img, img');

    let logoCell = '';
    if (img) {
      if (href) {
        const a = document.createElement('a');
        a.href = href;
        a.append(img);
        logoCell = a;
      } else {
        logoCell = img;
      }
    }

    const bottom = col.querySelector('.bottom-row');
    const body = [];
    if (bottom) {
      [...bottom.children].forEach((child) => {
        if (child.textContent.trim()) body.push(child);
      });
      if (!body.length && bottom.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = bottom.textContent.trim();
        body.push(p);
      }
    }

    if (logoCell || body.length) cells.push([logoCell, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-foundation', cells });
  element.replaceWith(block);
}
