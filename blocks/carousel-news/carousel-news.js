import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * carousel-news: sliding news article cards with prev/next and dot pagination.
 * Rows (one per article): image | date | read time | title (linked).
 * Missing cells are tolerated; a row holding only a link (no image) becomes a
 * closing "View all" slide.
 * Options: white-cards (cards sit in boxes; styling hook only).
 */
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

  const track = el('ul', 'carousel-news-track', ...slides);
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

  let index = 0;
  const update = () => {
    [...dots.children].forEach((d, n) => {
      if (n === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    const maxScroll = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= maxScroll - 1;
  };
  const go = (i) => {
    index = Math.max(0, Math.min(slides.length - 1, i));
    track.scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' });
    update();
  };

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  [...dots.children].forEach((d, n) => d.addEventListener('click', () => go(n)));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
  });
  let raf;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const left = track.scrollLeft + slides[0].offsetLeft;
      let nearest = 0;
      slides.forEach((s, n) => {
        const d = Math.abs(s.offsetLeft - left);
        if (d < Math.abs(slides[nearest].offsetLeft - left)) nearest = n;
      });
      index = nearest;
      update();
    });
  }, { passive: true });

  optimizeImages(track);
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.replaceChildren(viewport, nav, dots);
  if (slides.length < 2) {
    nav.hidden = true;
    dots.hidden = true;
  }
  update();
  // the section is hidden while it loads: recompute arrow state once the track has a size
  if (window.ResizeObserver) new ResizeObserver(update).observe(track);
}
