/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-subnav  ->  "Cards (Subnav)"
 * Source: our-history  .anniversary__subnav .anniversary__period-list > a[href^="#"]
 *   (classes text-green/inactive etc. are runtime state, ids are scroll targets)
 * Row per link: one paragraph with the in-page anchor link (#growing-america, ...).
 * The target sections get the matching Section Metadata anchor (sections transformer).
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];

  element.querySelectorAll('a[href]').forEach((link) => {
    const text = clean(link.textContent);
    if (!text) return;
    const href = link.getAttribute('href');
    const p = document.createElement('p');
    const a = document.createElement('a');
    // keep in-page anchors as bare fragments
    a.setAttribute('href', href.includes('#') && /^(#|https?:\/\/[^#]*reynoldsamerican\.com\/our-history\/?#)/i.test(href)
      ? `#${href.split('#').pop()}`
      : href);
    a.textContent = text;
    p.append(a);
    cells.push([p]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Subnav)', cells });
  element.replaceWith(block);
}
