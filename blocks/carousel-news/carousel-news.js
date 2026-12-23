import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * carousel-news: sliding news article cards with prev/next and dot pagination.
 * Rows (one per article): image | date | read time | title (linked).
 * Missing cells are tolerated; a row holding only a link (no image) becomes a
 * closing "View all" slide.
 * Options: white-cards (cards sit in boxes; styling hook only);
 * video (rows: image | title linked to a Vimeo/YouTube video; the video plays in a modal,
 * square images, arrows beside the dots).
 */
const VIDEO_LINK = /(^|\.)(vimeo\.com|youtube\.com|youtu\.be)$/;

function isVideoLink(a) {
  try {
    return VIDEO_LINK.test(new URL(a.href).hostname);
  } catch {
    return false;
  }
}

function el(tag, className, ...children) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...children.filter(Boolean));
  return e;
}

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '600' }]));
  });
}

function buildSlide(row) {
  const cells = [...row.children];
  const imgCell = cells.find((c) => c.querySelector('picture, img'));
  const textCells = cells.filter((c) => c !== imgCell && c.textContent.trim());
  const link = row.querySelector('a[href]');
  const li = el('li', 'carousel-news-slide');

  if (!imgCell && textCells.length <= 1 && link) {
    li.classList.add('carousel-news-slide-more');
    li.append(el('div', 'carousel-news-more', link));
    return li;
  }

  const titleCell = textCells.find((c) => c.querySelector('a')) || textCells[textCells.length - 1];
  const metaCells = textCells.filter((c) => c !== titleCell);
  const href = link ? link.getAttribute('href') : null;

  const article = el('article', 'carousel-news-card');
  if (imgCell) {
    const media = el(href ? 'a' : 'div', 'carousel-news-image', imgCell.querySelector('picture') || imgCell.querySelector('img'));
    if (href) {
      media.href = href;
      media.tabIndex = -1;
      media.setAttribute('aria-hidden', 'true');
    }
    article.append(media);
  }
  if (metaCells.length) {
    const meta = el('div', 'carousel-news-meta');
    metaCells.forEach((c, i) => {
      meta.append(el('span', i === 0 ? 'carousel-news-date' : 'carousel-news-readtime', c.textContent.trim()));
    });
    article.append(meta);
  }
  if (titleCell) {
    const h3 = el('h3', 'carousel-news-title');
    const titleLink = titleCell.querySelector('a');
    if (titleLink) {
      const a = el('a', '', titleLink.textContent.trim());
      a.href = titleLink.getAttribute('href');
      h3.append(a);
    } else {
      h3.textContent = titleCell.textContent.trim();
    }
    article.append(h3);
  }
  li.append(article);
  return li;
}

export default function decorate(block) {
  const slides = [...block.children].map(buildSlide);
  if (!slides.length) return;

  const clones = slides.map((s) => {
    const c = s.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    return c;
  });

  const track = el('ul', 'carousel-news-track', ...slides, ...clones);
  track.setAttribute('tabindex', '0');
  track.setAttribute('aria-label', 'News articles');
  const viewport = el('div', 'carousel-news-viewport', track);

  const prev = el('button', 'carousel-news-prev');
  prev.type = 'button';
  prev.setAttribute('aria-label', 'Previous slide');
  const next = el('button', 'carousel-news-next');
  next.type = 'button';
  next.setAttribute('aria-label', 'Next slide');
  const nav = el('div', 'carousel-news-nav', prev, next);

  const dots = el('div', 'carousel-news-dots');
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Choose slide');
  slides.forEach((slide, i) => {
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
    const dot = el('button', 'carousel-news-dot');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dots.append(dot);
  });

  const count = slides.length;
  let index = 0;
  const stepWidth = () => slides[0].getBoundingClientRect().width
    + (parseFloat(getComputedStyle(track).columnGap) || 0);
  const setPos = (pos, animate = true) => {
    const step = stepWidth();
    track.style.transition = animate ? '' : 'none';
    track.style.transform = pos ? `translateX(${-pos * step}px)` : '';
    const active = ((pos % count) + count) % count;
    [...dots.children].forEach((d, n) => {
      if (n === active) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  };
  const go = (i, animate = true) => {
    if (i < 0) {
      setPos(count, false);
      track.getBoundingClientRect();
      index = count - 1;
      setPos(index, animate);
      return;
    }
    if (i > count) {
      setPos(0, false);
      track.getBoundingClientRect();
      index = 1;
      setPos(index, animate);
      return;
    }
    index = i;
    setPos(index, animate);
  };

  track.addEventListener('transitionend', () => {
    if (index >= count) {
      index = 0;
      setPos(0, false);
    }
  });
  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  [...dots.children].forEach((d, n) => d.addEventListener('click', () => go(n)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  });

  let startX = null;
  let baseX = 0;
  let dx = 0;
  let swiped = false;
  viewport.addEventListener('dragstart', (e) => e.preventDefault());
  viewport.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.carousel-news-dots')) return;
    startX = e.clientX;
    dx = 0;
    swiped = false;
    baseX = index * stepWidth();
    track.style.transition = 'none';
    viewport.classList.add('dragging');
  });
  viewport.addEventListener('pointermove', (e) => {
    if (startX === null) return;
    dx = e.clientX - startX;
    // capture only once a swipe starts (capturing on pointerdown retargets clicks)
    if (!swiped && Math.abs(dx) > 5) {
      swiped = true;
      viewport.setPointerCapture(e.pointerId);
    }
    track.style.transform = `translateX(${-baseX + dx}px)`;
  });
  const endDrag = (e) => {
    if (startX === null) return;
    startX = null;
    viewport.classList.remove('dragging');
    if (viewport.hasPointerCapture(e.pointerId)) viewport.releasePointerCapture(e.pointerId);
    if (Math.abs(dx) >= 40) {
      go(dx < 0 ? index + 1 : index - 1);
    } else {
      setPos(index, true);
    }
    dx = 0;
  };
  viewport.addEventListener('pointerup', endDrag);
  viewport.addEventListener('pointercancel', endDrag);
  viewport.addEventListener('click', (e) => {
    if (swiped) {
      e.preventDefault();
      swiped = false;
    }
  }, true);

  optimizeImages(track);
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  if (block.classList.contains('video')) {
    track.setAttribute('aria-label', 'Videos');
    track.addEventListener('click', async (e) => {
      const a = e.target.closest('a[href]');
      if (!a || !isVideoLink(a) || e.defaultPrevented) return;
      e.preventDefault();
      const title = a.closest('.carousel-news-card')?.querySelector('.carousel-news-title')?.textContent.trim() || '';
      const { openMediaModal } = await import('../../scripts/media-modal.js');
      openMediaModal({ video: a.href, title });
    });
    block.replaceChildren(viewport, el('div', 'carousel-news-controls', prev, dots, next));
  } else {
    block.replaceChildren(viewport, nav, dots);
  }
  if (slides.length < 2) {
    [nav, prev, next, dots].forEach((control) => { control.hidden = true; });
  }
  window.addEventListener('resize', () => setPos(index % count, false));
  go(0, false);
  window.freezeCarousels = () => go(0, false);
}
