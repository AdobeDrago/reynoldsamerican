/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-media  ->  "Columns (Media)"
 * One row, two cells (copy | image, in visual order). Three source shapes:
 *
 * A) esg-reports  section.general-content .inner.content-row
 *      > .content-column-one + .content-column-two   (DOM order = visual order;
 *        the image sits in <p><img></p>, unwrapped to the bare image)
 * B) our-history  section.media-text .media-text__columns.media-align-(left|right)
 *      > .media-text__column--media (figure > img, .play-icon overlay = decoration)
 *      > .media-text__column--text
 *      media-align-right -> copy | media, media-align-left -> media | copy.
 *      A .video-modal-trigger[data-video] media column gets the poster image followed by a
 *      paragraph link to the Vimeo URL (the columns JS turns it into a click-to-play modal).
 * C) who-we-are   section.general-content.no-padding > .container > .inner
 *      > p > img.alignleft (floated) + copy paragraphs  ->  image | copy
 *
 * &nbsp; spacer paragraphs are dropped, MS-Word <span> wrappers unwrapped.
 */
const NBSP_ONLY = /^[\s ]*$/;

function isEmpty(el) {
  return NBSP_ONLY.test(el.textContent) && !el.querySelector('img, picture, video, iframe, svg');
}

function tidy(node) {
  if (node.nodeType !== 1) return node;
  node.querySelectorAll('span').forEach((s) => s.replaceWith(...s.childNodes));
  return node;
}

/** Meaningful children of a column; a paragraph holding only an image becomes the image. */
function contentOf(col) {
  const out = [];
  [...col.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      if (!NBSP_ONLY.test(n.textContent)) out.push(n);
      return;
    }
    if (n.nodeType !== 1 || isEmpty(n)) return;
    if (n.matches('.play-icon')) return;
    if (n.tagName === 'P' && NBSP_ONLY.test(n.textContent)) {
      const media = n.querySelectorAll('picture, img');
      if (media.length) { out.push(...[...media].filter((m) => !m.closest('picture') || m.tagName === 'PICTURE')); return; }
    }
    if (n.tagName === 'FIGURE') {
      const media = n.querySelector('picture, img');
      if (media) out.push(media);
      const cap = n.querySelector('figcaption');
      if (cap && !isEmpty(cap)) {
        const p = col.ownerDocument.createElement('p');
        p.innerHTML = cap.innerHTML;
        out.push(p);
      }
      return;
    }
    out.push(tidy(n));
  });
  return out;
}

function mediaTextRow(document, element) {
  const media = element.querySelector(':scope > .media-text__column--media');
  const text = element.querySelector(':scope > .media-text__column--text');
  const mediaCell = media ? contentOf(media) : [];
  const video = media && (media.getAttribute('data-video')
    || (media.querySelector('[data-video]') || { getAttribute: () => '' }).getAttribute('data-video'));
  if (video) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = video.trim();
    a.textContent = video.trim();
    p.append(a);
    mediaCell.push(p);
  }
  const textCell = text ? contentOf(text) : [];
  if (element.classList.contains('media-align-right')) return [textCell, mediaCell];
  if (element.classList.contains('media-align-left')) return [mediaCell, textCell];
  // fall back to DOM order
  return media && text && (media.compareDocumentPosition(text) & 2) ? [textCell, mediaCell] : [mediaCell, textCell];
}

function floatRow(element) {
  // who-we-are: one container, the image floated inside the copy
  const items = contentOf(element);
  const media = [];
  const text = [];
  items.forEach((n) => {
    if (n.nodeType === 1 && (n.tagName === 'IMG' || n.tagName === 'PICTURE') && !text.length) media.push(n);
    else text.push(n);
  });
  return media.length ? [media, text] : [text, ''];
}

export default function parse(element, { document }) {
  let row;
  if (element.matches('.media-text__columns') || element.querySelector(':scope > .media-text__column--media')) {
    row = mediaTextRow(document, element);
  } else if (element.querySelector(':scope > .content-column-one, :scope > .content-column-two')) {
    row = [...element.children]
      .filter((c) => c.matches('.content-column-one, .content-column-two, [class*="content-column"]'))
      .map(contentOf);
  } else {
    row = floatRow(element);
  }
  while (row.length < 2) row.push('');

  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns (Media)', cells: [row] });
  element.replaceWith(block);
}
