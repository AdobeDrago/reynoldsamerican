/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-videos  ->  "Cards (Videos)"
 * Source: our-history  div.video-carousel .video-stories-slideshow (slick carousel)
 *   .video-carousel-slide[data-video="https://player.vimeo.com/video/<id>?..."]
 *     > img.video-stories-thumbnail + h3 (title) + p.description (empty, dropped)
 *   .slick-cloned slides duplicate the real ones and are skipped.
 * Row per video (source DOM order): thumbnail | H3 title + paragraph link to the Vimeo URL.
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

export default function parse(element, { document }) {
  const cells = [];
  const seen = new Set();

  element.querySelectorAll('.video-carousel-slide').forEach((slide) => {
    if (slide.matches('.slick-cloned')) return;
    const img = slide.querySelector('img');
    const titleEl = slide.querySelector('h1, h2, h3, h4');
    const title = clean(titleEl ? titleEl.textContent : '');
    const video = (slide.getAttribute('data-video')
      || slide.getAttribute('data-src')
      || slide.getAttribute('data-vimeo')
      || (slide.querySelector('[data-video]') || { getAttribute: () => '' }).getAttribute('data-video')
      || (slide.querySelector('a[href*="vimeo"], a[href*="youtu"]') || { getAttribute: () => '' }).getAttribute('href')
      || '').trim();

    const key = `${title}|${video}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (!img && !title && !video) return;

    const text = [];
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title;
      text.push(h3);
    }
    const desc = slide.querySelector('p.description');
    if (desc && clean(desc.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(desc.textContent);
      text.push(p);
    }
    if (video) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = video;
      a.textContent = video;
      p.append(a);
      text.push(p);
    }
    if (img) img.removeAttribute('class');
    cells.push([img || '', text]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Videos)', cells });
  element.replaceWith(block);
}
