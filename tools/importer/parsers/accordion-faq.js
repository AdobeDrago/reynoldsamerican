/* eslint-disable */
/* global WebImporter */
/**
 * accordion-faq parser.
 * Source: a single div.accordion-row (title + content) per instance, or a container
 * holding several .accordion-row children. Each row => question | answer.
 */
export default function parse(element, { document }) {
  const rows = element.classList.contains('accordion-row')
    ? [element]
    : [...element.querySelectorAll(':scope .accordion-row')];

  const cells = [];
  rows.forEach((row) => {
    const titleEl = row.querySelector(':scope > .accordion-title');
    const contentEl = row.querySelector(':scope > .accordion-content');

    let title = '';
    if (titleEl) {
      const heading = titleEl.querySelector('h1, h2, h3, h4, h5, h6');
      if (heading) {
        title = heading;
      } else {
        const p = document.createElement('p');
        p.textContent = titleEl.textContent.trim();
        title = p;
      }
    }

    const body = [];
    if (contentEl) {
      [...contentEl.children].forEach((child) => {
        if (!child.textContent.trim() && !child.querySelector('img, picture, iframe, video')) return;
        body.push(child);
      });
      if (!body.length && contentEl.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = contentEl.textContent.trim();
        body.push(p);
      }
    }

    if (title || body.length) cells.push([title, body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'accordion-faq', cells });
  element.replaceWith(block);
}
