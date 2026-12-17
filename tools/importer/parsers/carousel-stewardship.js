/* eslint-disable */
/* global WebImporter */
/**
 * carousel-stewardship parser.
 * Source: div.ei-footer-slideshow-container (slick) > .slick-track > .slide
 * (img.slide-image + div.content). Slick clones (.slick-cloned) are skipped.
 * Row per slide: image | text.
 * Note: the catalog labels this instance "text-panel", but the block defines no
 * option classes, so the plain block name is used.
 */
export default function parse(element, { document }) {
  let slides = [...element.querySelectorAll('.slide, .slick-slide')]
    .filter((s, i, arr) => arr.indexOf(s) === i)
    .filter((s) => !s.classList.contains('slick-cloned'));
  if (!slides.length) slides = [...element.children].filter((c) => c.textContent.trim() || c.querySelector('img'));

  const cells = [];
  slides.forEach((slide) => {
    const img = slide.querySelector('img.slide-image, img');
    const content = slide.querySelector('.content');
    const text = [];
    if (content) {
      [...content.children].forEach((c) => { if (c.textContent.trim()) text.push(c); });
      if (!text.length && content.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = content.textContent.trim();
        text.push(p);
      }
    } else {
      [...slide.children].forEach((c) => {
        if (c === img || c.contains(img)) return;
        if (c.textContent.trim()) text.push(c);
      });
    }
    if (img || text.length) cells.push([img || '', text]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-stewardship', cells });
  element.replaceWith(block);
}
