/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-callout  ->  "Columns (Callout)"
 * Source (esg-reports, reducing-harm):
 *   section.general-content.thr-special-second-column .inner.content-row
 *     > .content-column-one  (H2 + copy)
 *     > .content-column-two  (the highlighted statement)
 * One row, two cells: heading + copy | statement.
 * The statement is a lead paragraph, not a heading: a source heading there
 * (esg-reports: <h3><b>As a business, we </b><b>are continuously…</b></h3>) becomes
 * <p><strong>…</strong></p> with the bold runs merged, wording unchanged.
 * &nbsp; spacer paragraphs are dropped.
 */
const NBSP_ONLY = /^[\s ]*$/;

function isEmpty(el) {
  return NBSP_ONLY.test(el.textContent) && !el.querySelector('img, picture, video, iframe, svg');
}

function contentOf(col) {
  return [...col.childNodes].filter((n) => (n.nodeType === 1 && !isEmpty(n))
    || (n.nodeType === 3 && !NBSP_ONLY.test(n.textContent)));
}

function statementOf(document, col) {
  return contentOf(col).map((n) => {
    if (n.nodeType !== 1 || !/^H[1-6]$/.test(n.tagName)) return n;
    const p = document.createElement('p');
    const bolds = [...n.querySelectorAll('b, strong')];
    const boldText = bolds.map((b) => b.textContent).join('');
    const allBold = bolds.length && boldText.replace(/\s+/g, '') === n.textContent.replace(/\s+/g, '');
    if (allBold) {
      const s = document.createElement('strong');
      s.textContent = boldText.replace(/\s+/g, ' ').trim();
      p.append(s);
    } else {
      p.innerHTML = n.innerHTML;
    }
    return p;
  });
}

export default function parse(element, { document }) {
  const one = element.querySelector(':scope > .content-column-one');
  const two = element.querySelector(':scope > .content-column-two');
  let cells;
  if (one || two) {
    cells = [[one ? contentOf(one) : '', two ? statementOf(document, two) : '']];
  } else {
    const cols = [...element.children];
    const last = cols.pop();
    cells = [[...cols.map(contentOf), last ? statementOf(document, last) : '']];
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns (Callout)', cells });
  element.replaceWith(block);
}
