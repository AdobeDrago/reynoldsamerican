/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-circles  ->  "Cards (Circles)"
 * Source (esg-reports, leadership, media-center, our-history, reducing-harm, who-we-are):
 *   .wp-block-columns > .wp-block-column
 *     first column: p > strong "Discover More About Reynolds American"  (section default content)
 *     tile columns: .wp-block-cover.clickable-cover > img.wp-block-cover__image-background
 *                   + .wp-block-cover__inner-container > p > a > strong (label)
 * Row per tile: image | link paragraph.
 * Columns without a clickable cover (the label) are kept in place, before the block.
 */
export default function parse(element, { document }) {
  const cells = [];
  const tiles = [...element.querySelectorAll('.wp-block-cover.clickable-cover')];

  tiles.forEach((tile) => {
    const img = tile.querySelector('img.wp-block-cover__image-background, picture, img');
    const inner = tile.querySelector('.wp-block-cover__inner-container') || tile;
    const link = inner.querySelector('a[href]');
    let linkCell = '';
    if (link) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      const strong = link.querySelector('strong, b');
      if (strong) {
        const s = document.createElement('strong');
        s.textContent = strong.textContent.trim();
        a.append(s);
      } else {
        a.textContent = link.textContent.trim();
      }
      p.append(a);
      linkCell = p;
    } else if (inner.textContent.trim()) {
      linkCell = [...inner.children];
    }
    if (!img && !linkCell) return;
    cells.push([img || '', linkCell]);
  });

  // Keep the non-tile content (the "Discover More ..." label) as default content before the block.
  const columns = [...element.children];
  const kept = [];
  columns.forEach((col) => {
    if (col.querySelector('.wp-block-cover.clickable-cover') || col.matches('.wp-block-cover.clickable-cover')) return;
    [...col.childNodes].forEach((n) => {
      if (n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) kept.push(n);
    });
  });
  kept.forEach((n) => element.before(n));

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Circles)', cells });
  element.replaceWith(block);
}
