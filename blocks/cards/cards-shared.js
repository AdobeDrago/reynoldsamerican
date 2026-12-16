import { createOptimizedPicture } from '../../scripts/aem.js';

/** Small element factory shared by the cards variant modules. */
export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== false) e.setAttribute(k, v);
  });
  e.append(...children.filter((c) => c !== undefined && c !== null));
  return e;
}

/** Rows of the block as arrays of their non-empty cells. */
export function rowsOf(block) {
  return [...block.children].map((row) => [...row.children]);
}

/** Whether a cell holds only media (picture/img) and no text. */
export function isImageCell(cell) {
  return !!cell && !!cell.querySelector('picture, img') && !cell.textContent.trim();
}

/** The picture (or bare img) inside an element, if any. */
export function mediaOf(root) {
  if (!root) return null;
  return root.querySelector('picture') || root.querySelector('img');
}

/** The first heading inside an element, if any. */
export function headingOf(root) {
  return root ? root.querySelector('h1, h2, h3, h4, h5, h6') : null;
}

let uid = 0;
/** A document-unique id with the given prefix. */
export function uniqueId(prefix) {
  uid += 1;
  return `${prefix}-${uid}`;
}

/**
 * Optimize same-origin, non-SVG images only; external and SVG image URLs are kept as authored.
 */
export function optimizeImages(root, width = '750') {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.getAttribute('src') || '', window.location.href);
    if (url.origin !== window.location.origin) return;
    if (url.pathname.toLowerCase().endsWith('.svg')) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width }]));
  });
}

/** Normalised path for comparing links with the current page (drops /index and trailing /). */
export function normalisePath(href) {
  try {
    const { pathname } = new URL(href, window.location.href);
    return pathname.replace(/\/index(\.html)?$/, '/').replace(/\/+$/, '').toLowerCase() || '/';
  } catch (e) {
    return '';
  }
}

/** True when the user prefers reduced motion. */
export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Parse a news-style row (image | date | read time | title link), tolerating missing or extra
 * cells: the image is the first cell with media, the title is the last other cell with a link,
 * and the remaining text cells are date then read time.
 */
export function parseNewsRow(cells) {
  const imgCell = cells.find((c) => c.querySelector('picture, img'));
  const linkCell = [...cells].reverse().find((c) => c !== imgCell && c.querySelector('a'));
  const texts = cells
    .filter((c) => c !== imgCell && c !== linkCell && c.textContent.trim())
    .map((c) => c.textContent.trim());
  const link = linkCell ? linkCell.querySelector('a') : null;
  let title = link ? link.textContent.trim() : '';
  if (!link && texts.length > 2) title = texts.pop();
  return {
    media: mediaOf(imgCell),
    href: link ? link.getAttribute('href') : '',
    title,
    date: texts[0] || '',
    time: texts[1] || '',
  };
}

/** Article card markup shared by news-grid and featured. */
export function newsCard(data, headingLevel = 'h3') {
  const {
    media, href, title, date, time,
  } = data;
  const article = el('article', { class: 'cards-news-card' });
  if (media) {
    article.append(href
      ? el('a', {
        href, class: 'cards-news-media', tabindex: '-1', 'aria-hidden': 'true',
      }, media)
      : el('div', { class: 'cards-news-media' }, media));
  }
  if (date || time) {
    const meta = el('div', { class: 'cards-news-meta' });
    if (date) meta.append(el('span', { class: 'cards-news-date' }, el('i', { class: 'cards-news-icon-date', 'aria-hidden': 'true' }), ` ${date}`));
    if (time) meta.append(el('span', { class: 'cards-news-time' }, el('i', { class: 'cards-news-icon-time', 'aria-hidden': 'true' }), ` ${time}`));
    article.append(meta);
  }
  if (title) article.append(el(headingLevel, {}, href ? el('a', { href }, title) : title));
  return article;
}
