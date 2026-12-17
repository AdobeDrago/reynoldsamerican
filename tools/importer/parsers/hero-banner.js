/* eslint-disable */
/* global WebImporter */
/**
 * hero-banner parser (content-page + landing-page shapes).
 * Sources:
 *  - section.hero.gradient-with-image > .container > img (foundation logo on a CSS
 *    gradient)                                                     => logo
 *  - div.wp-block-cover(.has-parallax): background image (img or div[role=img] with a
 *    CSS background-image) + .wp-block-cover__inner-container content
 *      paragraphs only, last one an attribution (em / starts with a dash) => quote
 *      heading only (short banner)                                 => short-centred
 *      .largeheadline heading (home page covers)                   => centred
 *  - section.hero (no gradient-with-image, e.g. .padding-bottom / .growing-tomorrow):
 *    CSS background-image on the section + .headline-text (h1, .gt-hero-content) => base
 *  - section.grid / .grid-item: linked tile with a background <video> + h2 => video-background
 * Rows: [media: background picture (and/or logo) | video link]  then  [content].
 */
function cssBackground(bg, document) {
  const style = (bg && bg.getAttribute('style')) || '';
  const m = style.match(/background-image\s*:\s*url\(\s*(?:&quot;|["'])?([^"')&]+)(?:&quot;|["'])?\s*\)/i);
  if (!m) return null;
  const out = document.createElement('img');
  out.src = m[1];
  out.alt = (bg.getAttribute('aria-label') || '').trim();
  return out;
}

function backgroundImage(el, document) {
  const img = el.querySelector('img.wp-block-cover__image-background, :scope > img');
  if (img) return img;
  return cssBackground(el.querySelector('.wp-block-cover__image-background, [role="img"]'), document);
}

function videoLink(video, document) {
  const src = video.getAttribute('src') || (video.querySelector('source[src]') || {}).getAttribute?.('src');
  if (!src) return null;
  const a = document.createElement('a');
  a.href = src;
  // short label: the block only reads the href (any link whose text is its whole node)
  a.textContent = 'Video';
  const p = document.createElement('p');
  p.append(a);
  return p;
}

export default function parse(el, { document }) {
  // a cover's background layer (div[role=img]) handed in alone: parse the whole cover
  const cover = el.matches('.wp-block-cover__image-background, [role="img"]') && el.closest('.wp-block-cover');
  const element = cover || el;
  const cells = [];
  let variant = null;

  const isPhotoHero = element.matches('section.hero:not(.gradient-with-image)')
    && !element.querySelector('img') && /background-image/i.test(element.getAttribute('style') || '');
  const gridTile = element.matches('section.grid, .grid-section, .grid-item')
    && element.querySelector('video') && !element.querySelector('.wp-block-cover__inner-container');

  if (isPhotoHero) {
    // photo hero: background photo set as a CSS background-image on the section
    const bg = cssBackground(element, document);
    if (bg) cells.push([[bg]]);
    const root = element.querySelector('.headline-text') || element.querySelector('.container') || element;
    const content = [...root.querySelectorAll('h1, h2, h3, h4, h5, h6, p, a.rounded-button, a.button')]
      .filter((n) => n.textContent.replace(/\u00a0/g, ' ').trim())
      .filter((n, i, arr) => !arr.some((o) => o !== n && o.contains(n)));
    if (content.length) cells.push([content]);
  } else if (gridTile) {
    // linked tile with a looping background video
    const video = element.querySelector('video');
    const media = [];
    const vlink = videoLink(video, document);
    if (vlink) media.push(vlink);
    const poster = video.getAttribute('poster');
    if (poster) {
      const img = document.createElement('img');
      img.src = poster;
      img.alt = '';
      media.unshift(img);
    }
    if (media.length) cells.push([media]);
    const tileLink = video.closest('a[href]');
    const content = [];
    element.querySelectorAll('h1, h2, h3, h4, h5, h6, p').forEach((n) => {
      if (!n.textContent.trim()) return;
      if (tileLink && /^H[1-6]$/.test(n.tagName) && !n.querySelector('a')) {
        const a = document.createElement('a');
        a.href = tileLink.getAttribute('href');
        a.append(...n.childNodes);
        n.append(a);
      }
      content.push(n);
    });
    if (content.length) cells.push([content]);
    variant = 'video-background';
  } else if (element.matches('.hero, .gradient-with-image') || element.querySelector('.gradient-with-image')) {
    // logo hero: the logo sits on a CSS gradient (no photo)
    const imgs = [...element.querySelectorAll('img')];
    if (imgs.length) cells.push([imgs]);
    const content = [...element.querySelectorAll('h1, h2, h3, p, a.button')]
      .filter((n) => n.textContent.trim());
    if (content.length) cells.push([content]);
    variant = 'logo';
  } else {
    const bg = backgroundImage(element, document);
    const video = element.querySelector('video[src], video source[src]');
    const media = [];
    if (bg) media.push(bg);
    if (video) {
      const a = document.createElement('a');
      a.href = video.getAttribute('src');
      a.textContent = a.href;
      const p = document.createElement('p');
      p.append(a);
      media.push(p);
    }
    if (media.length) cells.push([media]);

    const inner = element.querySelector('.wp-block-cover__inner-container') || element;
    const content = [];
    [...inner.children].forEach((c) => {
      if (c.matches('.wp-block-spacer, .wp-block-cover__background, .wp-block-cover__image-background')) return;
      if (c.matches('.wp-block-buttons')) {
        c.querySelectorAll('a[href]').forEach((a) => {
          const p = document.createElement('p');
          p.append(a);
          content.push(p);
        });
        return;
      }
      if (c.textContent.replace(/ /g, ' ').trim()) content.push(c);
    });
    if (content.length) cells.push([content]);

    const hasHeading = content.some((c) => /^H[1-6]$/.test(c.tagName) || c.querySelector('h1, h2, h3, h4, h5, h6'));
    const last = content[content.length - 1];
    const lastIsAttribution = last && (last.querySelector('em, cite') || /^\s*[–—-]/.test(last.textContent));
    if (!hasHeading && content.length > 1 && lastIsAttribution) {
      variant = 'quote';
    } else if (inner.querySelector(':scope > .largeheadline')) {
      variant = 'centred';
    } else if (hasHeading && content.length === 1) {
      variant = 'short-centred';
    } else if (video) {
      variant = 'video-background';
    }
  }

  const name = variant ? `hero-banner (${variant})` : 'hero-banner';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
