/* eslint-disable */
/* global WebImporter */
/**
 * columns-intro parser.
 * Source: section.general-content.thr-special-second-column .content-row >
 *   .content-column-one (statement) + .content-column-two (summary panel).
 * Row: statement | panel.
 */
function collect(col, document) {
  const out = [];
  if (!col) return out;
  [...col.children].forEach((c) => {
    const hasMedia = c.querySelector('img, picture, video, iframe') || c.matches('img, picture');
    if (!c.textContent.replace(/ /g, ' ').trim() && !hasMedia) return; // empty / &nbsp; spacers
    // inline wrapper (e.g. <strong>) holding block paragraphs: keep the emphasis per paragraph
    if (/^(STRONG|B|EM|I|SPAN)$/.test(c.tagName) && c.querySelector('p, h1, h2, h3, h4, h5, h6, ul, ol')) {
      const isBold = /^(STRONG|B)$/.test(c.tagName);
      [...c.children].forEach((inner) => {
        if (!inner.textContent.replace(/ /g, ' ').trim()) return;
        if (isBold && inner.tagName === 'P') {
          const s = document.createElement('strong');
          s.append(...inner.childNodes);
          inner.append(s);
        }
        out.push(inner);
      });
      return;
    }
    out.push(c);
  });
  return out;
}

export default function parse(element, { document }) {
  const rows = [...element.querySelectorAll('.content-row')];
  const targets = rows.length ? rows : [element];

  const cells = [];
  targets.forEach((row) => {
    const one = row.querySelector('.content-column-one');
    const two = row.querySelector('.content-column-two');
    const left = collect(one, document);
    const right = collect(two, document);
    if (left.length || right.length) cells.push([left, right]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-intro', cells });
  element.replaceWith(block);
}
