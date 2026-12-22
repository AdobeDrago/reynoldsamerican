/* eslint-disable */
/* global WebImporter */
/**
 * carousel-news parser.
 * Source: div.news-slider-wrapper > .news-slider (swiper) > .swiper-wrapper > .swiper-slide
 *   - article.news-item: a.news-thumbnail img, .news-meta (.news-date, .news-read-time),
 *     h3.news-title > a, optional .news-excerpt
 *   - .view-all-slide: a.view-all-link
 * Rows: image | date | read time | linked title; last row = View all link only.
 * Cloned/duplicate slides (slick/swiper loop mode) are skipped.
 * Video carousel (.video-carousel-slide[data-video]): rows image | title linked to the video,
 * variant video.
 * Variant white-cards: the slider sits in the light boxed layout of the
 * foundation/trust pages (not visible in the block markup itself).
 */
function isFoundationPage(document) {
  if (document.querySelector('.tabbed-data, .tc-hero-slider')) return true;
  const canonical = document.querySelector('link[rel="canonical"]');
  const hint = `${canonical ? canonical.getAttribute('href') : ''} ${document.body ? document.body.className : ''}`;
  return /(santa-fe-foundation|reynolds-foundation|american-snuff-trust)/.test(hint);
}

export default function parse(element, { document }) {
  const text = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

  // video carousel (div.video-carousel > .video-stories-slideshow, slick): one row per
  // non-cloned slide: thumbnail | title linked to the slide's data-video  => carousel-news (video)
  const videoSlides = [...element.querySelectorAll('.video-carousel-slide[data-video]')]
    .filter((s) => !s.classList.contains('slick-cloned'));
  if (videoSlides.length) {
    const rows = videoSlides.map((slide) => {
      const img = slide.querySelector('img');
      const h3 = document.createElement('h3');
      const a = document.createElement('a');
      a.href = slide.getAttribute('data-video');
      a.textContent = text(slide.querySelector('h1, h2, h3, h4')) || (img && img.alt) || a.href;
      h3.append(a);
      return [img || '', h3];
    });
    element.replaceWith(WebImporter.Blocks.createBlock(document, { name: 'carousel-news (video)', cells: rows }));
    return;
  }

  let slides = [...element.querySelectorAll('.swiper-slide, .slick-slide')]
    .filter((s) => !s.classList.contains('slick-cloned') && !s.classList.contains('swiper-slide-duplicate'));
  if (!slides.length) slides = [...element.querySelectorAll('article.news-item, .news-item')];

  const cells = [];
  slides.forEach((slide) => {
    const item = slide.querySelector('article, .news-item') || (slide.matches('.news-item') ? slide : null);
    if (!item) {
      const more = slide.querySelector('a.view-all-link, a[href]');
      if (more) {
        const a = document.createElement('a');
        a.href = more.getAttribute('href');
        a.textContent = text(more) || 'View All';
        // padded to the 4-column shape; the block treats a link-only row as "View all"
        cells.push([a, '', '', '']);
      }
      return;
    }

    const img = item.querySelector('img');
    const date = text(item.querySelector('.news-date, time'));
    const read = text(item.querySelector('.news-read-time, .read-time'));

    let heading = item.querySelector('h1, h2, h3, h4, h5, h6');
    const link = item.querySelector('a.news-thumbnail, a[href]');
    if (!heading) {
      heading = document.createElement('h3');
      heading.textContent = (img && img.alt) || '';
    }
    if (!heading.querySelector('a') && link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.append(...heading.childNodes);
      heading.append(a);
    }
    const titleCell = [heading];
    const excerpt = item.querySelector('.news-excerpt');
    if (excerpt && text(excerpt)) titleCell.push(excerpt);

    cells.push([img || '', date, read, titleCell]);
  });

  const name = isFoundationPage(document) ? 'carousel-news (white-cards)' : 'carousel-news';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
