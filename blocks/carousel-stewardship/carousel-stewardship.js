import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * carousel-stewardship: one image + text panel at a time, with a "1 – 3" slide
 * counter and prev/next arrows in a bar above the slides. Wraps around.
 * Rows (one per slide): image | text.
 */
function el(tag, className, ...children) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...children.filter(Boolean));
  return e;
}

function button(className, label) {
  const b = el('button', className);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  return b;
}

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function buildSlide(row, i, total) {
  const cells = [...row.children];
  const imgCell = cells.find((c) => c.querySelector('picture, img'));
  const slide = el('li', 'carousel-stewardship-slide');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${i + 1} of ${total}`);
  if (imgCell) {
    slide.append(el('div', 'carousel-stewardship-image', imgCell.querySelector('picture') || imgCell.querySelector('img')));
  }
  const text = el('div', 'carousel-stewardship-text');
  cells.filter((c) => c !== imgCell).forEach((c) => text.append(...c.childNodes));
  // text in the image cell (e.g. a caption) is kept with the text panel
  if (imgCell && imgCell.textContent.trim()) text.prepend(...imgCell.childNodes);
  if (text.textContent.trim()) slide.append(text);
  else slide.classList.add('no-text');
  return slide;
}

export default function decorate(block) {
  const rows = [...block.children].filter((r) => r.textContent.trim() || r.querySelector('picture, img'));
  if (!rows.length) return;
  const slides = rows.map((r, i) => buildSlide(r, i, rows.length));

  const track = el('ul', 'carousel-stewardship-track', ...slides);
  const viewport = el('div', 'carousel-stewardship-viewport', track);

  const current = el('span', 'carousel-stewardship-current', '1');
  const counter = el('div', 'carousel-stewardship-counter', current, `\u00a0\u2013 ${slides.length}`);
  counter.setAttribute('aria-live', 'polite');
  const prev = button('carousel-stewardship-prev', 'Previous slide');
  const next = button('carousel-stewardship-next', 'Next slide');
  const bar = el('div', 'carousel-stewardship-bar', counter, el('div', 'carousel-stewardship-arrows', prev, next));

  let index = 0;
  const go = (i) => {
    const hadFocus = track.contains(document.activeElement);
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
    current.textContent = `${index + 1}`;
    slides.forEach((s, n) => {
      const active = n === index;
      s.classList.toggle('active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
      // as on the source (slick), the current slide takes focus so arrow keys can page it
      s.tabIndex = active ? 0 : -1;
      s.querySelectorAll('a, button').forEach((f) => { f.tabIndex = active ? 0 : -1; });
    });
    if (hadFocus) slides[index].focus({ preventScroll: true });
  };

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  });

  optimizeImages(track);
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.replaceChildren();
  if (slides.length > 1) block.append(bar);
  block.append(viewport);
  go(0);
}
