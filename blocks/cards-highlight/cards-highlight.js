import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-highlight: short highlight tiles (icon badge + title, contact boxes, quotes,
 * coloured pillar panels, icon-left lists).
 * Row: [icon image] | body (heading, text, links). The icon cell is optional; any order.
 * Options (block classes): contact, contact-2, no-box, quote, quote-2, icon-left,
 * cyan-orange-yellow. Unknown classes are ignored.
 * @param {Element} block
 */
export default function decorate(block) {
  const isContact = block.classList.contains('contact') || block.classList.contains('contact-2');
  const ul = document.createElement('ul');

  [...block.children].forEach((row, i) => {
    const li = document.createElement('li');
    li.className = `cards-highlight-card cards-highlight-card-${i + 1}`;
    const cells = [...row.children];
    const iconCell = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
    const bodyCells = cells.filter((c) => c !== iconCell);

    if (iconCell) {
      const icon = document.createElement('div');
      icon.className = 'cards-highlight-card-icon';
      icon.append(...iconCell.childNodes);
      li.append(icon);
    }
    const body = document.createElement('div');
    body.className = 'cards-highlight-card-body';
    bodyCells.forEach((c) => body.append(...c.childNodes));
    if (body.childNodes.length) li.append(body);

    if (isContact) {
      body.querySelectorAll('a').forEach((a) => a.classList.add('cards-highlight-cta'));
    }

    // a single link wrapping only the title makes the whole tile clickable
    const links = body.querySelectorAll('a');
    const linkOnly = links.length === 1
      && body.textContent.trim() === links[0].textContent.trim();
    if (!isContact && iconCell && linkOnly) {
      li.classList.add('cards-highlight-card-linked');
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '240' }]));
  });
  block.replaceChildren(ul);
}
