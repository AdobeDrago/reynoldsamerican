/* eslint-disable */
/* global WebImporter */
/**
 * table-legal parser.
 * Source: a <table> (e.g. table.stack-table) - each <tr> becomes a block row, each
 * <td>/<th> a cell (rich content kept: headings, paragraphs, lists, links).
 * Block-level children (p, ul, ol, h*, ...) are kept as they are; runs of loose
 * text and inline elements (strong, a, br, ...) between them are wrapped in a <p>
 * so sentence text around inline links (e.g. a mailto <a>) is not lost.
 * Variant no-header when the first row holds no <th> header cells.
 */
const BLOCK_SEL = 'p, ul, ol, dl, h1, h2, h3, h4, h5, h6, div, table, blockquote, pre, figure, hr';
const hasContent = (n) => n.textContent.replace(/ /g, ' ').trim()
  || (n.nodeType === 1 && (n.matches('img, picture') || n.querySelector('img, picture')));

function cellContent(td, document) {
  const parts = [];
  let run = [];
  const flush = () => {
    // trim leading/trailing <br> and whitespace-only text from the run
    while (run.length && !hasContent(run[0])) run.shift();
    while (run.length && !hasContent(run[run.length - 1])) run.pop();
    if (run.length) {
      const p = document.createElement('p');
      p.append(...run);
      parts.push(p);
    }
    run = [];
  };
  [...td.childNodes].forEach((n) => {
    if (n.nodeType === 1 && n.matches(BLOCK_SEL)) {
      flush();
      if (hasContent(n)) parts.push(n);
    } else if (n.nodeType === 1 || n.nodeType === 3) {
      run.push(n);
    }
  });
  flush();
  return parts;
}

export default function parse(element, { document }) {
  const table = element.matches('table') ? element : element.querySelector('table');
  const trs = table
    ? [...table.querySelectorAll(':scope > thead > tr, :scope > tbody > tr, :scope > tfoot > tr, :scope > tr')]
    : [];

  const cells = [];
  trs.forEach((tr) => {
    const row = [...tr.querySelectorAll(':scope > td, :scope > th')].map((td) => {
      const parts = cellContent(td, document);
      return parts.length ? parts : '';
    });
    if (row.some((c) => c && (typeof c === 'string' ? c : c.length))) cells.push(row);
  });

  const firstRow = trs[0];
  const hasHeader = !!(firstRow && firstRow.querySelector(':scope > th')) && trs.length > 1;
  const name = hasHeader ? 'table-legal' : 'table-legal (no-header)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
