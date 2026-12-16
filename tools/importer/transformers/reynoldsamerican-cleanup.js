/* eslint-disable */
/* global WebImporter */

/**
 * Reynolds American (WordPress, theme reynolds-2026) cleanup transformer.
 *
 * beforeTransform: removes non-authorable chrome and runtime shells that would
 * otherwise leak into the first/last section or interfere with block matching,
 * resolves lazy images, and re-orders the article author aside ahead of the
 * press-release boilerplate break.
 * afterTransform: final cleanup of leftover non-content nodes and attributes.
 *
 * Selectors are taken from migration-work/analysis/<page>/cleaned.html.
 */

const isDataUri = (v) => !v || /^data:/i.test(v.trim());

function remove(element, selectors) {
  WebImporter.DOMUtils.remove(element, selectors);
}

/** Lazy images: img[data-src] / data-lazy-src / data-srcset -> real src/srcset. */
function resolveLazyImages(element) {
  element.querySelectorAll('img, source').forEach((el) => {
    const lazySrc = el.getAttribute('data-src')
      || el.getAttribute('data-lazy-src')
      || el.getAttribute('data-original');
    if (lazySrc && !isDataUri(lazySrc) && el.tagName === 'IMG') {
      el.setAttribute('src', lazySrc.trim());
    }
    const lazySrcset = el.getAttribute('data-srcset') || el.getAttribute('data-lazy-srcset');
    if (lazySrcset && !isDataUri(lazySrcset)) {
      el.setAttribute('srcset', lazySrcset.trim());
    }
    ['data-src', 'data-lazy-src', 'data-original', 'data-srcset', 'data-lazy-srcset']
      .forEach((a) => el.removeAttribute(a));
    el.removeAttribute('loading');
    el.classList.remove('lazyload', 'lazyloaded', 'lazyloading');
  });
}

/** Empty WordPress spacer blocks (no text, no media). */
function removeEmptySpacers(element) {
  element.querySelectorAll('.wp-block-spacer').forEach((el) => {
    const hasMedia = el.querySelector('img, picture, video, iframe, svg');
    if (!hasMedia && !el.textContent.replace(/ /g, ' ').trim()) el.remove();
  });
}

/**
 * Article template: the author card (aside.news-author) sits after the main
 * content in source order, i.e. after the boilerplate <hr>. Move it in front of
 * that <hr> so it stays in the "split" article-body section (rc1-b) instead of
 * landing in the "boilerplate" section (rc1-c).
 */
/**
 * &nbsp; spacer paragraphs (<p>&nbsp;</p>, <p><b>&nbsp;</b></p>) and the empty
 * carousel headline (h2.esg-page-headline) / empty p.description on our-history:
 * the analyses drop them; spacing belongs in CSS.
 */
function removeEmptyText(element) {
  const empty = (el) => !el.textContent.replace(/[\s ]/g, '')
    && !el.querySelector('img, picture, svg, video, iframe, input, button, a[href]');
  element.querySelectorAll('main p, main h2.esg-page-headline').forEach((el) => {
    if (empty(el)) el.remove();
  });
}

function moveArticleAuthor(element) {
  const article = element.querySelector('article.news-article');
  if (!article) return;
  const aside = article.querySelector('div.news-content-wrapper > aside.news-author');
  // The importer strips <hr> before transform; the article import marks the element after it.
  const hr = article.querySelector('div.news-entry-content > hr.wp-block-separator')
    || article.querySelector('div.news-entry-content > [data-excat-after-hr]');
  if (aside && hr) hr.before(aside);
}

export default function transform(hookName, element, payload) {
  if (hookName === 'beforeTransform') {
    // Global chrome: header/nav, footer, OneTrust cookie consent, video modal shell.
    remove(element, [
      'header.main-header',
      'footer.footer',
      '#onetrust-consent-sdk',
      '#onetrust-banner-sdk',
      '#onetrust-pc-sdk',
      '#ot-sdk-btn-floating',
      '.onetrust-pc-dark-filter',
      'iframe.ot-text-resize',
      'div.video-modal',
    ]);

    // our-history: empty runtime modal shells ("Image" / "Read More" titles only);
    // the read-more copy itself lives in the timeline slides.
    remove(element, [
      'div.anniversary > #image-modal.anniversary__modal',
      'div.anniversary > #text-modal.anniversary__modal',
    ]);

    // Decorative rainbow divider bars (drawn by the 'rainbow-bottom' section style).
    remove(element, [
      '.anniversary__color-break',
      '.rainbow-divider-dynamic',
    ]);

    // Article: empty trailing <footer> inside the article.
    element.querySelectorAll('article.news-article > footer').forEach((f) => {
      if (!f.textContent.trim() && !f.querySelector('img, a')) f.remove();
    });

    // Carousel clones (slick / tiny-slider / swiper) duplicate real slides;
    // only the source slides are authored (our-history video carousel: 5 tiles).
    remove(element, ['.slick-cloned', '.tns-slide-cloned', '.swiper-slide-duplicate']);
    // Carousel controls (arrows, dot lists) are rebuilt by the block JS.
    remove(element, ['.slick-arrow', 'ul.slick-dots', '.tns-nav', '.tns-controls']);

    // Hidden (display:none) news excerpts + "Continued" links on news cards;
    // the analyses leave them out of every news card variant.
    remove(element, ['article.news-item p.news-excerpt']);

    // Screen-reader-only pagination heading ("Posts pagination"), not authored.
    remove(element, ['nav.navigation.pagination > h2.screen-reader-text']);

    removeEmptySpacers(element);
    removeEmptyText(element);
    resolveLazyImages(element);
    moveArticleAuthor(element);

    remove(element, ['script', 'style', 'noscript', 'link']);
  }

  if (hookName === 'afterTransform') {
    remove(element, [
      'header.main-header',
      'footer.footer',
      '#onetrust-consent-sdk',
      'script',
      'style',
      'noscript',
      'link',
      'iframe.ot-text-resize',
    ]);
    removeEmptySpacers(element);
    // Same-site page links become site-relative so they stay on the migrated site.
    // Files under /wp-content/ (PDF reports, uploads) keep their source URL.
    element.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      let url;
      try { url = new URL(href, 'https://www.reynoldsamerican.com/'); } catch (e) { return; }
      if (!/^https?:$/.test(url.protocol)) return;
      if (!/^(www\.)?reynoldsamerican\.com$/i.test(url.hostname)) return;
      if (url.pathname.startsWith('/wp-content/')) return;
      a.setAttribute('href', `${url.pathname}${url.search}${url.hash}`);
    });
    element.querySelectorAll('[onclick], [onchange], [onload]').forEach((el) => {
      el.removeAttribute('onclick');
      el.removeAttribute('onchange');
      el.removeAttribute('onload');
    });
  }
}
