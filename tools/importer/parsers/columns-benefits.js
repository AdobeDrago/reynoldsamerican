/* eslint-disable */
/* global WebImporter */
/**
 * columns-benefits parser.
 * Source: div.wp-block-columns >
 *   column 1: h3 + ul.wp-block-list (benefits list)
 *   column 2 (spacer, empty) - skipped
 *   column 3: .wp-block-group > .wp-block-group items (svg icon + h4 title + p text)
 * Rows:
 *   Row 1: benefits rich text | (empty)
 *   Rows 2..n: icon | title + text  (one highlight item per row; the source icons are
 *   inline SVGs which cannot be carried as images, so the icon cell stays empty)
 */
export default function parse(element, { document }) {
  const meaningful = (el) => el.textContent.trim() || el.querySelector('img, picture');

  let columns = [...element.querySelectorAll(':scope > .wp-block-column')];
  if (!columns.length) {
    const inner = element.querySelector('.wp-block-columns');
    if (inner) columns = [...inner.querySelectorAll(':scope > .wp-block-column')];
  }
  columns = columns.filter(meaningful);

  const listCol = columns.find((c) => c.querySelector('ul, ol')) || columns[0];
  const panelCol = columns.find((c) => c !== listCol);

  const left = [];
  if (listCol) {
    [...listCol.children].forEach((c) => {
      if (c.classList.contains('wp-block-spacer')) return;
      if (meaningful(c)) left.push(c);
    });
  }

  const cells = [[left, '']];

  if (panelCol) {
    // highlight items: innermost groups that hold a heading
    let items = [...panelCol.querySelectorAll('.wp-block-group')]
      .filter((g) => g.querySelector('h1, h2, h3, h4, h5, h6, strong'))
      .filter((g, _, all) => !all.some((o) => o !== g && g.contains(o)));
    if (!items.length) items = [panelCol];
    items.forEach((item) => {
      const img = item.querySelector('img');
      const body = [];
      [...item.children].forEach((c) => {
        if (c.classList.contains('wp-block-icon') || c.classList.contains('wp-block-spacer')) return;
        if (img && (c === img || c.contains(img))) return;
        if (c.textContent.trim()) body.push(c);
      });
      if (body.length || img) cells.push([img || '', body]);
    });
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-benefits', cells });
  element.replaceWith(block);
}
