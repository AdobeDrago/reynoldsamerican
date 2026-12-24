import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * cards-news: news teaser grid linking to article pages.
 * Row: image | date | read time | title (linked). Cells may be omitted: the image cell is
 * found by its picture, the title is the cell holding a heading (or the last cell with a
 * link), remaining text cells are meta (first = date, second = read time).
 * Options: text-list (date + headline list, images hidden), featured-first (first item large).
 * @param {Element} block
 */
function buildCard(row) {
  const cells = [...row.children];
  const imageCell = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
  const rest = cells.filter((c) => c !== imageCell);
  const titleCell = rest.find((c) => c.querySelector('h1, h2, h3, h4, h5, h6'))
    || [...rest].reverse().find((c) => c.querySelector('a'))
    || rest[rest.length - 1];
  const metaCells = rest.filter((c) => c !== titleCell && c.textContent.trim());

  const titleLink = titleCell?.querySelector('a');
  const href = titleLink?.getAttribute('href');
  const article = document.createElement('article');
  article.className = 'cards-news-card';

  if (imageCell) {
    const media = document.createElement(href ? 'a' : 'div');
    media.className = 'cards-news-card-image';
    if (href) {
      media.href = href;
      media.tabIndex = -1;
      media.setAttribute('aria-hidden', 'true');
    }
    media.append(...imageCell.querySelectorAll('picture, img:not(picture img)'));
    article.append(media);
  }

  const body = document.createElement('div');
  body.className = 'cards-news-card-body';
  if (metaCells.length) {
    const meta = document.createElement('p');
    meta.className = 'cards-news-card-meta';
    metaCells.forEach((c, n) => {
      const span = document.createElement('span');
      span.className = n === 0 ? 'cards-news-card-date' : 'cards-news-card-readtime';
      span.textContent = c.textContent.trim();
      meta.append(span);
    });
    body.append(meta);
  }
  if (titleCell) {
    let heading = titleCell.querySelector('h1, h2, h3, h4, h5, h6');
    if (!heading) {
      heading = document.createElement('h3');
      if (titleLink) heading.append(titleLink);
      else heading.textContent = titleCell.textContent.trim();
    }
    heading.classList.add('cards-news-card-title');
    body.append(heading);
  }
  article.append(body);

  const li = document.createElement('li');
  li.append(article);
  return li;
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    if (!row.textContent.trim() && !row.querySelector('picture, img')) return;
    ul.append(buildCard(row));
  });
  if (block.classList.contains('featured-first') && ul.firstElementChild) {
    ul.firstElementChild.classList.add('cards-news-featured');
  }

  const textList = block.classList.contains('text-list');
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (textList || url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const width = img.closest('.cards-news-featured') ? '1200' : '750';
    const picture = createOptimizedPicture(img.src, img.alt, false, [{ width }]);
    // keep the authored dimensions so the browser reserves the space before the image loads
    const { width: authoredWidth, height: authoredHeight } = img.attributes;
    if (authoredWidth && authoredHeight) {
      const optimizedImg = picture.querySelector('img');
      optimizedImg.setAttribute('width', authoredWidth.value);
      optimizedImg.setAttribute('height', authoredHeight.value);
    }
    img.closest('picture').replaceWith(picture);
  });
  block.replaceChildren(ul);
}
