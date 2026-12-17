/* eslint-disable */
/* global WebImporter */
/**
 * carousel-stats parser.
 * Source: div.tc-hero-slider .hero-slider-container (slick) > .slick-track > .slide
 * (p statistic + p description). Slick clones (.slick-cloned) are skipped; nav arrow
 * images and dots are UI chrome and are dropped.
 * Row per slide: statistic | description.
 */
export default function parse(element, { document }) {
  let slides = [...element.querySelectorAll('.slide, .slick-slide')]
    .filter((s, i, arr) => arr.indexOf(s) === i)
    .filter((s) => !s.classList.contains('slick-cloned'));
  // an un-initialised slider has the slides as direct children of the container
  if (!slides.length) {
    const container = element.querySelector('.hero-slider-container') || element;
    slides = [...container.children].filter((c) => c.textContent.trim());
  }

  const cells = [];
  slides.forEach((slide) => {
    const parts = [...slide.children].filter((c) => c.textContent.trim());
    if (!parts.length) return;
    const stat = parts[0];
    const desc = parts.slice(1);
    cells.push([stat, desc]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-stats', cells });
  element.replaceWith(block);
}
