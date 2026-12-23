import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-leadership: executive portrait grid with name and title overlaid on the photo.
 * Row: portrait image | body. Body: name (heading, optionally linked to a profile page),
 * job title (first paragraph), optional bio (any further content).
 * A row whose body has no heading is a quote tile (e.g. purpose statement); its image,
 * if any, is treated as a decorative quote mark.
 * When a bio is present and the name is not linked, the tile opens the bio in a dialog.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');

  [...block.children].forEach((row, i) => {
    const li = document.createElement('li');
    li.className = 'cards-leadership-card';
    const cells = [...row.children];
    const imageCell = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
    const body = document.createElement('div');
    cells.filter((c) => c !== imageCell).forEach((c) => body.append(...c.childNodes));
    const picture = imageCell?.querySelector('picture, img');
    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');

    if (!heading) {
      li.classList.add('cards-leadership-quote');
      if (picture) {
        picture.classList.add('cards-leadership-quote-mark');
        li.append(picture);
      }
      body.className = 'cards-leadership-quote-text';
      li.append(body);
      ul.append(li);
      return;
    }

    if (picture) {
      const media = document.createElement('div');
      media.className = 'cards-leadership-card-image';
      media.append(picture);
      li.append(media);
    }

    // split body into overlay (name + title) and bio (the rest)
    const overlay = document.createElement('div');
    overlay.className = 'cards-leadership-card-overlay';
    const title = heading.nextElementSibling?.tagName === 'P' ? heading.nextElementSibling : null;
    const bio = document.createElement('div');
    bio.className = 'cards-leadership-card-bio';
    [...body.childNodes].forEach((n) => {
      if (n === heading || n === title) overlay.append(n);
      else if (n.nodeType === Node.ELEMENT_NODE || n.textContent.trim()) bio.append(n);
    });
    heading.classList.add('cards-leadership-card-name');
    if (title) title.classList.add('cards-leadership-card-title');
    li.append(overlay);

    const nameLink = heading.querySelector('a');
    if (nameLink) {
      li.classList.add('cards-leadership-card-linked');
    } else if (bio.children.length) {
      const dialog = document.createElement('dialog');
      dialog.className = 'cards-leadership-dialog';
      dialog.id = `cards-leadership-bio-${i + 1}`;
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'cards-leadership-dialog-close';
      close.setAttribute('aria-label', 'Close');
      close.addEventListener('click', () => dialog.close());

      const dialogInner = document.createElement('div');
      dialogInner.className = 'cards-leadership-dialog-inner';
      const rainbow = document.createElement('div');
      rainbow.className = 'cards-leadership-dialog-rainbow';
      rainbow.setAttribute('aria-hidden', 'true');

      const dialogHead = document.createElement('div');
      dialogHead.className = 'cards-leadership-dialog-head';
      if (picture) dialogHead.append(picture.cloneNode(true));
      const dialogMeta = overlay.cloneNode(true);
      dialogMeta.className = 'cards-leadership-dialog-meta';
      dialogMeta.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'));
      dialogHead.append(dialogMeta);

      dialogInner.append(rainbow, dialogHead, bio);
      dialog.append(close, dialogInner);
      dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'cards-leadership-card-open';
      open.setAttribute('aria-haspopup', 'dialog');
      open.setAttribute('aria-label', `Read bio: ${heading.textContent.trim()}`);
      open.addEventListener('click', () => dialog.showModal());
      li.append(open, dialog);
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const pic = img.closest('picture');
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    optimized.className = pic.className;
    pic.replaceWith(optimized);
  });
  block.replaceChildren(ul);
}
