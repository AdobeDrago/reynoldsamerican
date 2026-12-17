import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-foundation: logo panel above a coloured description panel, one card per row.
 * Row: logo image (optionally wrapped in / followed by a link) | description text.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row, i) => {
    const li = document.createElement('li');
    li.className = `cards-foundation-card cards-foundation-card-${i + 1}`;
    const cells = [...row.children];
    const imageCell = cells.find((c) => c.querySelector('picture, img'));
    const bodyCells = cells.filter((c) => c !== imageCell);

    const logo = document.createElement('div');
    logo.className = 'cards-foundation-card-logo';
    if (imageCell) logo.append(...imageCell.childNodes);
    const body = document.createElement('div');
    body.className = 'cards-foundation-card-body';
    bodyCells.forEach((c) => body.append(...c.childNodes));

    // a logo-only link (no text) wraps the image; otherwise links stay where authored
    const link = logo.querySelector('a');
    const pic = logo.querySelector('picture, img');
    if (link && pic && !link.contains(pic)) {
      link.textContent = '';
      link.append(pic);
      logo.replaceChildren(link);
    }

    const parts = [];
    if (imageCell) parts.push(logo);
    if (body.childNodes.length) parts.push(body);

    // the source card is one link (logo + text panel): when the logo is linked and the
    // text has no links of its own, the logo link wraps the whole card
    const logoLink = logo.querySelector('a');
    if (logoLink && !body.querySelector('a')) {
      const card = document.createElement('a');
      [...logoLink.attributes].forEach(({ name, value }) => {
        if (!(name === 'title' && !value)) card.setAttribute(name, value);
      });
      card.className = 'cards-foundation-card-link';
      logoLink.replaceWith(...logoLink.childNodes);
      logo.querySelectorAll('p').forEach((p) => {
        if (!p.textContent.trim()) p.replaceWith(...p.childNodes);
      });
      card.append(...parts);
      li.append(card);
    } else {
      li.append(...parts);
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
  block.replaceChildren(ul);
}
