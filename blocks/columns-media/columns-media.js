import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * columns-media: columns of text, images and CTAs.
 *
 * Authored: each row is a set of columns; each cell holds any of heading, image,
 * text and link. A cell holding only an image becomes a media column.
 *
 * Options (block classes):
 *   dark              - dark-scheme columns (centred text columns / tiles)
 *   captioned-image   - the paragraph right after an image becomes its caption overlay
 *   image-left-narrow - media column narrower than the text column
 *   text-panel        - edge-to-edge 50/50 image + text panel, no gutter
 *   media-split       - full-bleed half image / half text split on a grey band; added
 *                       automatically to a one-row image + heading/CTA text block placed
 *                       in a section styled "grey"
 * Links that hold nothing but an image (social icons) are laid out as one spaced row.
 * @param {Element} block
 */

function getPictureParagraph(pic) {
  const parent = pic.parentElement;
  return parent && parent.tagName === 'P' && parent.children.length === 1 ? parent : pic;
}

function buildCaptions(cell) {
  cell.querySelectorAll('picture').forEach((pic) => {
    const holder = getPictureParagraph(pic);
    const next = holder.nextElementSibling;
    if (!next || next.tagName !== 'P' || next.querySelector('picture, img, a') || !next.textContent.trim()) return;
    const figure = document.createElement('figure');
    figure.className = 'columns-media-figure';
    const caption = document.createElement('figcaption');
    caption.className = 'columns-media-caption';
    caption.append(...next.childNodes);
    holder.replaceWith(figure);
    figure.append(pic, caption);
    next.remove();
  });
}

/* a paragraph holding nothing but one text link is a call to action */
function markCtas(cell) {
  cell.querySelectorAll('p').forEach((p) => {
    const link = p.querySelector('a');
    if (!link || p.children.length !== 1 || p.firstElementChild !== link) return;
    if (link.querySelector('picture, img')) return;
    if (p.textContent.trim() !== link.textContent.trim()) return;
    p.classList.add('columns-media-cta-wrapper');
    link.classList.add('columns-media-cta');
  });
}

/* several sibling links that each wrap only an image form a spaced icon row */
function markIconRows(block) {
  const holders = new Set();
  block.querySelectorAll('a').forEach((a) => {
    if (a.querySelector('picture, img') && !a.textContent.trim()) holders.add(a.parentElement);
  });
  holders.forEach((holder) => {
    const kids = [...holder.children];
    const iconLinks = kids.filter((k) => k.tagName === 'A' && k.querySelector('picture, img') && !k.textContent.trim());
    if (iconLinks.length > 1 && iconLinks.length === kids.length) holder.classList.add('columns-media-icon-row');
  });
}

/* true when the block's section is styled "grey": either applied as a section class or
   still held in the section's section-metadata table */
function inGreySection(block) {
  const section = block.closest('.section');
  if (!section) return false;
  if (section.classList.contains('grey')) return true;
  return [...section.querySelectorAll('.section-metadata > div')].some((row) => {
    const [key, value] = [...row.children].map((c) => c.textContent.trim().toLowerCase());
    return key === 'style' && value && value.split(',').map((v) => v.trim()).includes('grey');
  });
}

/* one image column beside one text column with a heading and a call to action */
function isMediaSplit(block) {
  if (block.classList.contains('media-split')) return true;
  if (block.children.length !== 1 || !inGreySection(block)) return false;
  const cols = [...block.firstElementChild.children];
  if (cols.length !== 2) return false;
  const img = cols.filter((c) => c.classList.contains('columns-media-img-col'));
  const text = cols.filter((c) => c.classList.contains('columns-media-text-col')
    && c.querySelector('h2, h3') && c.querySelector('.columns-media-cta'));
  return img.length === 1 && text.length === 1;
}

const VIDEO_LINK = /(^|\.)(vimeo\.com|youtube\.com|youtu\.be)$/;

/* a cell holding an image and one Vimeo/YouTube link becomes a poster that plays the video in
   a modal; returns true when the cell was converted */
function buildVideoPoster(col) {
  const pic = col.querySelector('picture');
  const links = [...col.querySelectorAll('a[href]')];
  if (!pic || links.length !== 1) return false;
  const [link] = links;
  let host;
  try {
    host = new URL(link.href).hostname;
  } catch {
    return false;
  }
  if (!VIDEO_LINK.test(host)) return false;
  const linkText = link.textContent.trim();
  if (col.textContent.replace(linkText, '').trim()) return false;
  const title = linkText && linkText !== link.getAttribute('href') ? linkText : (pic.querySelector('img')?.alt || '');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'columns-media-video';
  button.setAttribute('aria-label', title ? `Play video: ${title}` : 'Play video');
  const icon = document.createElement('span');
  icon.className = 'columns-media-play';
  icon.setAttribute('aria-hidden', 'true');
  button.append(pic, icon);
  button.addEventListener('click', async () => {
    const { openMediaModal } = await import('../../scripts/media-modal.js');
    openMediaModal({ video: link.href, title });
  });
  col.replaceChildren(button);
  col.classList.add('columns-media-img-col', 'columns-media-video-col');
  return true;
}

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const colCount = firstRow ? firstRow.children.length : 0;
  if (colCount) block.classList.add(`columns-media-${colCount}-cols`);
  const captioned = block.classList.contains('captioned-image');

  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    [...row.children].forEach((col) => {
      col.classList.add('columns-media-col');
      if (buildVideoPoster(col)) return;
      const pics = col.querySelectorAll('picture, img');
      const hasText = [...col.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li')]
        .some((n) => n.textContent.trim());
      if (pics.length && !hasText) {
        col.classList.add('columns-media-img-col');
      } else if (pics.length) {
        col.classList.add('columns-media-mixed-col');
      } else {
        col.classList.add('columns-media-text-col');
      }
      if (captioned) buildCaptions(col);
      markCtas(col);
    });
  });

  markIconRows(block);
  if (isMediaSplit(block)) block.classList.add('media-split');

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}
