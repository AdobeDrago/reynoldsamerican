import {
  el, rowsOf, isImageCell, mediaOf, headingOf, optimizeImages,
} from './cards-shared.js';
import createModal from './cards-modal.js';

/**
 * leadership: person tiles that open a bio modal, plus optional quote tiles.
 * Person row: photo | heading (name), first paragraph (job title), further paragraphs (bio).
 * The tile shows photo, name and title; the modal shows photo, name, title and bio. Opened by
 * click or Enter/Space on the name button; closed with X, Esc or the backdrop.
 * A row whose text cell has no heading is a non-clickable quote tile.
 */
export default function decorate(block) {
  const list = el('ul', { class: 'cards-leadership-list' });
  const modals = el('div', { class: 'cards-leadership-modals' });

  rowsOf(block).forEach((cells) => {
    const imgCell = cells.find(isImageCell);
    const textCells = cells.filter((c) => c !== imgCell && (c.textContent.trim() || c.querySelector('picture, img')));
    const media = mediaOf(imgCell) || mediaOf(textCells.find((c) => c.querySelector('picture, img')));
    const body = el('div', {});
    textCells.forEach((c) => body.append(...c.childNodes));
    const heading = headingOf(body);
    if (!media && !body.textContent.trim()) return;

    if (!heading) {
      const li = el('li', { class: 'cards-leadership-quote' });
      if (media) li.append(el('div', { class: 'cards-leadership-media' }, media));
      body.className = 'cards-leadership-quote-body';
      li.append(body);
      list.append(li);
      return;
    }

    // split: heading, first paragraph after it = title, everything after that = bio
    const after = [];
    let node = heading.nextElementSibling;
    while (node) {
      after.push(node);
      node = node.nextElementSibling;
    }
    const titleEl = after.find((n) => n.tagName === 'P' && n.textContent.trim());
    const bio = after.filter((n) => n !== titleEl && (n.textContent.trim() || n.querySelector('picture, img')));
    const name = heading.textContent.trim();

    const li = el('li', { class: 'cards-leadership-card' });
    if (media) li.append(el('div', { class: 'cards-leadership-media' }, media));
    const nameHeading = el(heading.tagName.toLowerCase(), { class: 'cards-leadership-name' });
    const caption = el('div', { class: 'cards-leadership-caption' }, nameHeading);
    if (titleEl) caption.append(el('p', { class: 'cards-leadership-title' }, titleEl.textContent.trim()));
    li.append(caption);

    if (!bio.length) {
      nameHeading.textContent = name;
      list.append(li);
      return;
    }

    const modalHead = el('div', { class: 'cards-leadership-modal-head' });
    if (media) modalHead.append(el('div', { class: 'cards-leadership-modal-media' }, media.cloneNode(true)));
    const modalTitle = el('div', { class: 'cards-leadership-modal-title' }, el('h2', {}, name));
    if (titleEl) modalTitle.append(el('p', {}, titleEl.textContent.trim()));
    modalHead.append(modalTitle);
    const modalBio = el('div', { class: 'cards-leadership-bio' }, ...bio);
    const modal = createModal(modals, [modalHead, modalBio], { className: 'cards-leadership-modal' });

    const button = el('button', {
      type: 'button', class: 'cards-leadership-open', 'aria-haspopup': 'dialog',
    }, name);
    button.addEventListener('click', modal.open);
    nameHeading.append(button);
    li.classList.add('has-bio');
    list.append(li);
  });

  optimizeImages(list);
  block.replaceChildren(el('div', { class: 'cards-leadership' }, list), modals);
}
