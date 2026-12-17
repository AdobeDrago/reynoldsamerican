import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-topic: "Discover more" round image links to topic pages.
 * Rows:
 *   - optional intro row: one cell with heading/text and no image
 *   - item rows: image | title (linked)
 * Options: light, blue-image-orange (styling hooks only).
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]));
  });
}

export default function decorate(block) {
  const intro = document.createElement('div');
  intro.className = 'cards-topic-intro';
  const ul = document.createElement('ul');
  ul.className = 'cards-topic-list';

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    const pic = row.querySelector('picture, img');
    if (!pic) {
      // heading / intro row
      cells.forEach((cell) => intro.append(...cell.childNodes));
      return;
    }
    const li = document.createElement('li');
    li.className = 'cards-topic-card';
    const imgCell = cells.find((c) => c.querySelector('picture, img'));
    const bodyCells = cells.filter((c) => c !== imgCell);
    const link = row.querySelector('a[href]');

    const media = document.createElement('div');
    media.className = 'cards-topic-image';
    media.append(imgCell.querySelector('picture') || imgCell.querySelector('img'));

    const body = document.createElement('div');
    body.className = 'cards-topic-body';
    bodyCells.forEach((c) => body.append(...c.childNodes));
    if (!body.textContent.trim() && link) body.textContent = link.textContent.trim();

    const circle = document.createElement(link ? 'a' : 'div');
    circle.className = 'cards-topic-circle';
    if (link) {
      circle.href = link.getAttribute('href');
      // the card becomes one link; flatten inner link markup
      body.querySelectorAll('a').forEach((inner) => inner.replaceWith(...inner.childNodes));
    }
    circle.append(media, body);
    li.append(circle);
    ul.append(li);
  });

  optimizeImages(ul);
  block.replaceChildren();
  if (intro.childNodes.length && intro.textContent.trim()) block.append(intro);
  block.append(ul);
}
