/* eslint-disable */
/* global WebImporter */
/**
 * cards-leadership parser.
 * Source: section.leadership-section > .grid > (.quote-item | .people-item).
 *  - .people-item: img + .people-item-inner (h2 name, p title, optional bio)
 *  - .quote-item:  decorative quote-mark img + p quote (no heading => quote tile)
 * Row per item: image | body.
 */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll('.quote-item, .people-item')];

  const cells = [];
  items.forEach((item) => {
    const img = item.querySelector(':scope > img, :scope > picture, img');
    const body = [];

    if (item.classList.contains('quote-item')) {
      [...item.children].forEach((c) => {
        if (c === img || c.contains(img)) return;
        if (c.textContent.trim()) body.push(c);
      });
    } else {
      const inner = item.querySelector('.people-item-inner') || item;
      [...inner.children].forEach((c) => {
        if (c === img || (img && c.contains(img))) return;
        if (!c.textContent.trim()) return;
        body.push(c);
      });
      // ensure the name is a heading so the block treats it as a portrait card
      if (body.length && !/^H[1-6]$/.test(body[0].tagName)) {
        const h = document.createElement('h2');
        h.textContent = body[0].textContent.trim();
        body[0] = h;
      }
      // profile link (if the tile links somewhere) goes on the name
      const link = item.closest('a[href]') || item.querySelector('a[href]');
      const heading = body.find((b) => /^H[1-6]$/.test(b.tagName));
      if (link && heading && !heading.querySelector('a')) {
        const a = document.createElement('a');
        a.href = link.getAttribute('href');
        a.append(...heading.childNodes);
        heading.append(a);
      }
    }

    if (img || body.length) cells.push([img || '', body]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-leadership', cells });
  element.replaceWith(block);
}
