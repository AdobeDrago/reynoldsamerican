import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-image-overlay: photo tiles with the title overlaid at the bottom of the image.
 * Row: image | title (text or heading, optionally linked). If the title is linked the
 * whole tile becomes the link target.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-image-overlay-card';
    const cells = [...row.children];
    const imageCell = cells.find((c) => c.querySelector('picture, img'));
    const textCells = cells.filter((c) => c !== imageCell);

    if (imageCell) {
      const media = document.createElement('div');
      media.className = 'cards-image-overlay-card-image';
      media.append(...imageCell.querySelectorAll('picture, img:not(picture img)'));
      li.append(media);
      // text authored next to the image in the same cell still counts as caption
      if (imageCell.textContent.trim()) textCells.unshift(imageCell);
    }
    const caption = document.createElement('div');
    caption.className = 'cards-image-overlay-card-caption';
    textCells.forEach((c) => caption.append(...c.childNodes));
    if (caption.textContent.trim()) li.append(caption);

    // a single caption link becomes the tile link wrapping image and caption
    const links = caption.querySelectorAll('a');
    if (links.length === 1) {
      const tileLink = document.createElement('a');
      tileLink.className = 'cards-image-overlay-card-link';
      tileLink.href = links[0].href;
      if (links[0].target) tileLink.target = links[0].target;
      links[0].replaceWith(...links[0].childNodes);
      tileLink.append(...li.childNodes);
      li.append(tileLink);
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
