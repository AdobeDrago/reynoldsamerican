/* eslint-disable */
/* global WebImporter */

/**
 * Parser: accordion-faq  ->  "Accordion (Faq)"
 * Source: media-center  div.accordion > .container > .accordion-row
 *   .accordion-title > h4 (question) + .animated-circle (decorative toggle)
 *   .accordion-content (answer, rich text)
 * Rows: question (plain paragraph) | answer (rich text).
 */
export default function parse(element, { document }) {
  const cells = [];

  element.querySelectorAll('.accordion-row').forEach((row) => {
    const titleEl = row.querySelector('.accordion-title h1, .accordion-title h2, .accordion-title h3, .accordion-title h4, .accordion-title h5, .accordion-title h6')
      || row.querySelector('.accordion-title');
    const question = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : '';
    if (!question) return;
    const q = document.createElement('p');
    q.textContent = question;

    const body = row.querySelector('.accordion-content');
    const answer = body ? [...body.childNodes].filter((n) => n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) : [];

    cells.push([q, answer.length ? answer : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Accordion (Faq)', cells });
  element.replaceWith(block);
}
