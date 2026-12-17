import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * columns-intro: a fixed two-column intro — a statement (heading, text or images)
 * on the left and a summary panel on the right.
 *
 * Authored: one row, two cells (statement | panel). Extra rows repeat the pattern.
 * A row with a single cell renders as a full-width statement.
 * @param {Element} block
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-intro-row');
    const cells = [...row.children];
    if (cells[0]) cells[0].classList.add('columns-intro-statement');
    if (cells[1]) cells[1].classList.add('columns-intro-panel');
    if (cells.length < 2) row.classList.add('columns-intro-single');
    // drop empty trailing cells
    cells.slice(1).forEach((cell) => {
      if (!cell.textContent.trim() && !cell.querySelector('picture, img')) cell.remove();
    });
  });

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}
