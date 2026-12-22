/* eslint-disable */
/* global WebImporter */
/**
 * columns-media parser (content-page + landing-page shapes). One row of columns per source layout:
 *  - div.wp-block-media-text: figure.__media | .__content          => image-left-narrow
 *  - section.media-text: .media-text__column--media | --text (order from media-align-*);
 *    a video-modal-trigger keeps its thumbnail + a link to data-video
 *  - .content-row: .content-column-one | .content-column-two (wp-caption figure => captioned-image)
 *  - div.wp-block-columns: one cell per non-empty .wp-block-column
 *  - div.video-stories-slideshow (slick): one cell per non-cloned slide
 *    (thumbnail + title + link to the video)                         => dark
 *  - #grant-category-columns / .row > .column: one cell per column => dark
 *  - .uap-marketing-principles .card-five: img | .text-area
 *  - section.image-with-general-content: .content-side .inner | .image-side img
 *    (image first when the section carries the `left` attribute)
 *  - section.columns > .flex > .column-item (icon + heading + text): one cell each => dark
 *  - table rows: one row per <tr>, one cell per <td>
 *  - fallback: element's meaningful children as one cell
 * Buttons (.wp-block-button a) become plain links in a paragraph; &nbsp; spacer
 * paragraphs and spacer blocks are dropped.
 */
const isBlank = (el) => !el.textContent.replace(/ /g, ' ').trim()
  && !(el.matches('img, picture, video, iframe') || el.querySelector('img, picture, video, iframe'));

function cleanCell(root, document) {
  const out = [];
  if (!root) return out;
  const visit = (node) => {
    [...node.children].forEach((c) => {
      if (c.matches('script, style, noscript, .wp-block-spacer, hr')) return;
      if (isBlank(c)) return;
      if (c.matches('.wp-block-buttons, .wp-block-button')) {
        c.querySelectorAll('a[href]').forEach((a) => {
          const p = document.createElement('p');
          p.append(a);
          out.push(p);
        });
        return;
      }
      if (c.matches('figure')) {
        const img = c.querySelector('img, picture');
        const cap = c.querySelector('figcaption, .wp-caption-text');
        if (img) out.push(img.closest('a') && c.contains(img.closest('a')) ? img.closest('a') : img);
        if (cap && cap.textContent.trim()) {
          const p = document.createElement('p');
          p.append(...cap.childNodes);
          out.push(p);
        }
        return;
      }
      // layout wrappers: descend
      if (c.matches('div, section') && !c.matches('.wp-block-cover')) {
        visit(c);
        return;
      }
      out.push(c);
    });
  };
  if (root.matches && root.matches('img, picture')) return [root];
  visit(root);
  return out;
}

export default function parse(element, { document }) {
  const has = (sel) => element.matches(sel) || !!element.querySelector(sel);
  const cells = [];
  let variant = null;

  const mediaText = element.matches('.wp-block-media-text') ? element : element.querySelector('.wp-block-media-text');
  const contentRows = [...element.querySelectorAll('.content-row')];
  const slideshow = element.matches('.video-stories-slideshow') ? element : element.querySelector('.video-stories-slideshow');
  const wpColumns = element.matches('.wp-block-columns') ? element : element.querySelector('.wp-block-columns');
  const imageWithContent = element.matches('.image-with-general-content') ? element : null;
  const columnItems = [...element.querySelectorAll('.flex > .column-item')];
  // bare CTA links (a.rounded-button) become their own paragraph
  const wrapLinks = (parts) => parts.map((n) => {
    if (!n.matches || !n.matches('a')) return n;
    const p = document.createElement('p');
    p.append(n);
    return p;
  });

  const wpMediaText = element.matches('section.media-text') ? element : null;
  if (wpMediaText) {
    variant = 'media-text';
    // section.media-text (Our History): media column | text column, in the source's order
    // (media-align-right puts the text first). A video-modal-trigger media column keeps its
    // thumbnail plus a link to the video, which the block turns into a play-in-modal poster.
    const columns = wpMediaText.querySelector('.media-text__columns');
    const mediaCol = wpMediaText.querySelector('.media-text__column--media');
    const textCol = wpMediaText.querySelector('.media-text__column--text');
    const mediaCell = [];
    const img = mediaCol && mediaCol.querySelector('figure img, figure picture');
    if (img) mediaCell.push(img);
    const video = mediaCol && mediaCol.getAttribute('data-video');
    if (video) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = video;
      a.textContent = video;
      p.append(a);
      mediaCell.push(p);
    }
    const textCell = cleanCell(textCol, document);
    if (columns && columns.classList.contains('media-align-right')) cells.push([textCell, mediaCell]);
    else cells.push([mediaCell, textCell]);
  } else if (imageWithContent) {
    const text = wrapLinks(cleanCell(element.querySelector('.content-side .inner') || element.querySelector('.content-side'), document));
    const imgs = [...element.querySelectorAll('.image-side img, .image-side picture')]
      .filter((n) => !(n.matches('img') && n.closest('picture')));
    const mediaCell = imgs.length ? imgs : '';
    // image on the left when the section carries a `left` attribute or class
    const imageLeft = element.hasAttribute('left') || element.classList.contains('left');
    if (imageLeft) cells.push([mediaCell, text]);
    else cells.push([text, mediaCell]);
  } else if (columnItems.length) {
    variant = 'dark';
    const rowCells = columnItems.map((c) => wrapLinks(cleanCell(c, document))).filter((c) => c.length);
    if (rowCells.length) cells.push(rowCells);
  } else if (mediaText) {
    variant = 'image-left-narrow';
    const media = mediaText.querySelector(':scope > .wp-block-media-text__media');
    const content = mediaText.querySelector(':scope > .wp-block-media-text__content');
    const mediaCell = cleanCell(media, document);
    const textCell = cleanCell(content, document);
    // keep the authored order (media on the right when the source says so)
    if (mediaText.classList.contains('has-media-on-the-right')) cells.push([textCell, mediaCell]);
    else cells.push([mediaCell, textCell]);
  } else if (contentRows.length) {
    contentRows.forEach((row) => {
      const cols = [...row.querySelectorAll(':scope > [class*="content-column"]')];
      const rowCells = (cols.length ? cols : [...row.children]).map((c) => cleanCell(c, document))
        .filter((c) => c.length);
      if (rowCells.length) cells.push(rowCells);
    });
    if (has('.wp-caption, figcaption')) variant = 'captioned-image';
  } else if (slideshow) {
    variant = 'dark';
    const slides = [...slideshow.querySelectorAll('.slick-slide, .video-carousel-slide')]
      .filter((s, i, arr) => arr.indexOf(s) === i)
      .filter((s) => !s.classList.contains('slick-cloned'));
    const rowCells = slides.map((s) => {
      const parts = cleanCell(s, document);
      const video = s.getAttribute('data-video');
      if (video) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = video;
        const t = s.querySelector('h1, h2, h3, h4, h5, h6');
        a.textContent = t ? t.textContent.trim() : video;
        p.append(a);
        parts.push(p);
      }
      return parts;
    }).filter((c) => c.length);
    if (rowCells.length) cells.push(rowCells);
  } else if (wpColumns) {
    const cols = [...wpColumns.querySelectorAll(':scope > .wp-block-column')];
    const rowCells = cols.map((c) => cleanCell(c, document)).filter((c) => c.length);
    if (rowCells.length) cells.push(rowCells);
    // empty .wp-block-column elements are layout gutters in the source and are dropped
    // dark: GASA image+button tiles (8f4f1671 layout) or CTA columns on the grey band
    if (wpColumns.classList.contains('wp-container-core-columns-is-layout-8f4f1671')
      || wpColumns.closest('.ra-section--bg-gray-100')) variant = 'dark';
  } else if (element.matches('.card-five, [class^="card-"]')) {
    const img = element.querySelector('img');
    const text = element.querySelector('.text-area');
    cells.push([img ? [img] : '', cleanCell(text || element, document).filter((n) => n !== img)]);
  } else if (element.matches('tr') || element.querySelector('tr')) {
    const trs = element.matches('tr') ? [element] : [...element.querySelectorAll('tr')];
    trs.forEach((tr) => {
      const rowCells = [...tr.querySelectorAll(':scope > td, :scope > th')].map((td) => {
        const parts = cleanCell(td, document);
        if (!parts.length && td.textContent.trim()) {
          const p = document.createElement('p');
          p.append(...td.childNodes);
          parts.push(p);
        }
        return parts;
      });
      if (rowCells.some((c) => c.length)) cells.push(rowCells);
    });
  } else {
    const cols = [...element.querySelectorAll('.row > .column, .inner > .column')];
    if (cols.length) {
      variant = 'dark';
      cells.push(cols.map((c) => cleanCell(c, document)));
    } else {
      const parts = cleanCell(element, document);
      // a general-content strip of linked social icons only
      if (parts.length && parts.every((p) => p.matches('a') || (p.querySelector('a img') && !p.textContent.trim()))) {
        variant = 'dark';
      }
      cells.push([parts]);
    }
  }

  // pad uneven rows to the widest row
  const width = Math.max(1, ...cells.map((r) => r.length));
  cells.forEach((r) => { while (r.length < width) r.push(''); });

  const name = variant ? `columns-media (${variant})` : 'columns-media';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
