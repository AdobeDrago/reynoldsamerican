/* eslint-disable */
/* global WebImporter */
/**
 * cards-topic parser ("Discover more" round image links).
 * Source: section.ra-section ... .wp-block-columns >
 *   first .wp-block-column: heading paragraph (no cover)
 *   other .wp-block-column: .wp-block-cover.clickable-cover (bg img + p > a title)
 * Rows: [intro heading] then image | linked title per tile.
 * Variants (the difference lives outside the block markup):
 *   light             - block sits in the light box used on the foundation/trust pages
 *   blue-image-orange - tiles with a custom tint colour on the cover overlay
 */
// Foundation / trust pages (light boxed layout): they carry the grant tabs and stats
// slider; fall back to the page slug in the canonical URL / body class.
function isFoundationPage(document) {
  if (document.querySelector('.tabbed-data, .tc-hero-slider')) return true;
  const canonical = document.querySelector('link[rel="canonical"]');
  const hint = `${canonical ? canonical.getAttribute('href') : ''} ${document.body ? document.body.className : ''}`;
  return /(santa-fe-foundation|reynolds-foundation|american-snuff-trust)/.test(hint);
}

export default function parse(element, { document }) {
  const cells = [];

  const covers = [...element.querySelectorAll('.wp-block-cover')];
  const columns = [...element.querySelectorAll('.wp-block-column')];

  // intro: text in columns that hold no cover
  const intro = [];
  columns.forEach((col) => {
    if (col.querySelector('.wp-block-cover')) return;
    [...col.children].forEach((c) => { if (c.textContent.trim()) intro.push(c); });
  });
  if (!columns.length) {
    const h = element.querySelector('h1, h2, h3, h4, h5, h6');
    if (h && !h.closest('.wp-block-cover')) intro.push(h);
  }
  if (intro.length) cells.push([intro]);

  covers.forEach((cover) => {
    const img = cover.querySelector('img.wp-block-cover__image-background, img');
    const inner = cover.querySelector('.wp-block-cover__inner-container') || cover;
    const title = [...inner.querySelectorAll('p, h1, h2, h3, h4, h5, h6')]
      .filter((t) => t.textContent.trim());
    let titleCell = title.length ? title : '';
    if (!title.length) {
      const a = inner.querySelector('a[href]');
      if (a) titleCell = a;
    }
    if (img || titleCell) cells.push([img || '', titleCell]);
  });

  let variant = null;
  const tinted = [...element.querySelectorAll('.wp-block-cover__background')]
    .some((s) => /background-color/i.test(s.getAttribute('style') || ''));
  if (tinted) {
    variant = 'blue-image-orange';
  } else if (isFoundationPage(document)) {
    variant = 'light';
  }

  const name = variant ? `cards-topic (${variant})` : 'cards-topic';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
