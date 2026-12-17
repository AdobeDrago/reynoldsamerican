/* eslint-disable */
/* global WebImporter */
/**
 * cards-highlight parser (content-page + landing-page shapes).
 * Handles several source layouts (one card per repeating item):
 *  - wp-block-columns with wp-block-icon (inline SVG) + text   => no-box
 *  - wp-block-columns with wp-block-pullquote                   => quote
 *  - div.cta-columns > div.cta-column (text + mailto button)    => contact
 *  - div.esg-3-columns > .column-row > .column (office address boxes) => contact-2
 *  - div.uap-two-column-grid > .grid-item (icon + text)         => icon-left
 *  - div.circle-image-columns.has-custom-css (heading + text)   => quote-2
 *  - #tc-giving-columns / general-content .row > .column (h4)   => cyan-orange-yellow
 *  - div.circle-image-columns (linked icon + text), uap top-row => default
 * Row: icon image (or empty) | body.
 */
export default function parse(element, { document }) {
  const has = (sel) => element.matches(sel) || !!element.querySelector(sel);

  // ---- variant detection
  let variant = null;
  if (has('.wp-block-pullquote')) variant = 'quote';
  else if (has('.wp-block-icon')) variant = 'no-box';
  else if (has('.cta-column')) variant = 'contact';
  else if (has('.esg-3-columns')) variant = 'contact-2';
  else if (has('.uap-two-column-grid, .grid-item')) variant = 'icon-left';
  else if (element.id === 'tc-giving-columns' || element.querySelector('#tc-giving-columns')) variant = 'cyan-orange-yellow';
  else if (has('.circle-image-columns') && !element.querySelector('.column img')) variant = 'quote-2';

  // ---- repeating items (first selector that matches wins)
  const itemSelectors = [
    '.wp-block-column',
    '.cta-column',
    '.column-row > .column',
    '.grid-item',
    '.circle-image-columns .row > .column',
    '.row > .column',
    '.top-row > div',
    ':scope > div[class^="card-"]',
  ];
  let items = [];
  if (element.classList.contains('top-row')) {
    items = [...element.children];
  } else {
    for (const sel of itemSelectors) {
      const found = [...element.querySelectorAll(sel)];
      if (found.length) { items = found; break; }
    }
  }
  if (!items.length) items = [...element.children];

  const isMeaningful = (el) => el.textContent.replace(/ /g, ' ').trim()
    || el.querySelector('img, picture, blockquote');

  const cells = [];
  items.forEach((item) => {
    if (!isMeaningful(item)) return; // spacer columns

    // icon: a real image (inline SVG icons cannot be carried over)
    const img = item.querySelector('img');
    let iconCell = '';
    let iconHref = null;
    if (img) {
      const linkAround = img.closest('a');
      if (linkAround && item.contains(linkAround)) iconHref = linkAround.getAttribute('href');
      iconCell = img;
    }

    const body = [];
    if (variant === 'quote') {
      const bq = item.querySelector('blockquote');
      if (bq) body.push(bq);
    } else if (variant === 'contact') {
      const content = item.querySelector('.cta-content');
      if (content) [...content.children].forEach((c) => { if (isMeaningful(c)) body.push(c); });
      item.querySelectorAll(':scope > a[href], .cta-button').forEach((a) => {
        if (body.some((b) => b.contains && b.contains(a))) return;
        const p = document.createElement('p');
        p.append(a);
        body.push(p);
      });
    } else {
      const textRoot = item.querySelector('.text-area, .text-content') || item;
      [...textRoot.children].forEach((c) => {
        if (c.classList.contains('wp-block-icon')) return;
        if (c === img || c.contains(img)) return;
        if (!c.textContent.replace(/ /g, ' ').trim()) return;
        body.push(c);
      });
      // a linked icon: carry the link on the visible title text
      if (iconHref && body.length && !body[0].querySelector('a')) {
        const a = document.createElement('a');
        a.href = iconHref;
        a.append(...body[0].childNodes);
        body[0].append(a);
      }
    }

    if (iconCell || body.length) cells.push([iconCell, body]);
  });

  const name = variant ? `cards-highlight (${variant})` : 'cards-highlight';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
