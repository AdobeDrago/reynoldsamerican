/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-panels  ->  "Columns (Panels)"
 * Source: media-center  section.two-column-cta > .cta-columns > .cta-column
 *   .cta-content (copy paragraphs) + a.cta-button (mailto link)
 * The "Media Inquiries" H2 sits outside the instance (section default content).
 * One row, one cell per panel: copy paragraphs + a paragraph holding the link.
 * A non-breaking space inside copy ("Reynolds&nbsp;American") is kept as a regular space.
 */
const NBSP_ONLY = /^[\s ]*$/;

export default function parse(element, { document }) {
  const row = [];

  element.querySelectorAll(':scope > .cta-column').forEach((col) => {
    const cell = [];
    const content = col.querySelector('.cta-content') || col;
    [...content.children].forEach((n) => {
      if (n.matches('a.cta-button')) return;
      if (NBSP_ONLY.test(n.textContent) && !n.querySelector('img, picture')) return;
      if (n.tagName === 'P') {
        n.innerHTML = n.innerHTML.replace(/&nbsp;(?=\S)/g, ' ');
      }
      cell.push(n);
    });
    col.querySelectorAll('a.cta-button, :scope > a[href]').forEach((btn) => {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = btn.getAttribute('href');
      a.textContent = btn.textContent.replace(/\s+/g, ' ').trim();
      p.append(a);
      cell.push(p);
    });
    row.push(cell);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns (Panels)', cells: [row] });
  element.replaceWith(block);
}
