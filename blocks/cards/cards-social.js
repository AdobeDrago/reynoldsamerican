import { el, rowsOf, mediaOf } from './cards-shared.js';

/**
 * social: a row of linked icons. Each row holds one link wrapping an icon image (the image alt
 * text names the network). Rows without a link are skipped.
 */
export default function decorate(block) {
  const list = el('ul', { class: 'cards-social-list' });
  rowsOf(block).forEach((cells) => {
    const all = el('div', {}, ...cells);
    const link = all.querySelector('a');
    if (!link) return;
    const media = mediaOf(all);
    const img = media && (media.tagName === 'IMG' ? media : media.querySelector('img'));
    const name = link.textContent.trim() || (img ? img.alt : '') || link.hostname;
    const a = el('a', {
      href: link.getAttribute('href'),
      class: 'cards-social-link',
      'aria-label': name,
    });
    if (link.origin && link.origin !== window.location.origin) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    if (media) {
      if (img) img.alt = '';
      a.append(media);
    } else {
      a.append(name);
    }
    list.append(el('li', {}, a));
  });
  block.replaceChildren(el('div', { class: 'cards-social' }, list));
}
