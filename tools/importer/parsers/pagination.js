/* eslint-disable */
/* global WebImporter */
/**
 * pagination parser.
 * Source: div.pagination-container > nav.navigation.pagination > .nav-links
 *   span.page-numbers.current (current page, not a link)
 *   a.page-numbers[href=.../page/N/]   (numbered pages)
 *   a.prev.page-numbers / a.next.page-numbers  (arrow glyphs)
 *   span.page-numbers.dots              (ellipsis)
 * Repeating unit differs between instances (a.page-numbers when there are 2+ numbered
 * links, a bare pair of <a> when only page 2 + next exist), so the parser iterates every
 * <a> plus the current-page span in document order rather than one class signature.
 * Block (links mode): one row per page link, in order (the block collects every <a> in the
 * block, so row layout does not matter to it; one row per item keeps items 1:1 with source).
 * The current page span is rebuilt as a link to its own URL so the block marks it current by URL match
 * (otherwise the block would treat the first numbered link, page 2, as current).
 * Prev/next arrows are kept: the block renders them as prev/next controls in links mode.
 */
export default function parse(element, { document, url, params }) {
  const root = element.querySelector('.nav-links') || element.querySelector('nav') || element;
  // single selector list -> each node matched once, document order
  const nodes = [...root.querySelectorAll('a, span.page-numbers, span.current')];

  // derive the listing's base URL: from any numbered link (.../page/N/), otherwise from the
  // page's own URL (a last page whose only other link is page 1, e.g. ".../page/2/").
  const sample = nodes.find((n) => n.tagName === 'A' && /\/page\/\d+\/?$/.test(n.getAttribute('href') || ''));
  let base = sample ? sample.getAttribute('href').replace(/page\/\d+\/?$/, '') : '';
  if (!base) {
    const pageUrl = (params && params.originalURL) || url || '';
    const m = pageUrl.match(/^(.*\/)page\/\d+\/?$/);
    if (m) base = m[1];
  }
  const hrefFor = (n) => (n === 1 ? base : `${base}page/${n}/`);

  const cells = [];
  // screen-reader heading ("Posts pagination"): kept as a plain-text label row. The block
  // only reads <a> elements in links mode and replaces its children, so this never renders.
  const label = element.querySelector('h2, h3, .screen-reader-text');
  if (label && label.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = label.textContent.replace(/\s+/g, ' ').trim();
    cells.push([p]);
  }
  let links = 0;
  nodes.forEach((n) => {
    const label = n.textContent.replace(/\s+/g, ' ').trim();
    if (!label) return;
    if (n.classList.contains('dots') || /^(…|\.\.\.)$/.test(label)) return;
    let href = n.tagName === 'A' ? n.getAttribute('href') : '';
    if (!href) {
      // current page span (or a link without href)
      if (!/^\d+$/.test(label) || !base) return;
      href = hrefFor(parseInt(label, 10));
    }
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    cells.push([a]);
    links += 1;
  });

  if (!links) {
    element.remove();
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'pagination', cells });
  element.replaceWith(block);
}
