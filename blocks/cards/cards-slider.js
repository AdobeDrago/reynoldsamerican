import { el, reducedMotion } from './cards-shared.js';

/**
 * Horizontal slider shared by the videos and timeline variants. Native scroll container (works
 * with touch, trackpad and keyboard) with prev/next buttons and optional dots.
 *
 * @param {HTMLLIElement[]} slides slide <li> elements
 * @param {Object} [opts]
 * @param {string} [opts.label] accessible name of the carousel region
 * @param {boolean} [opts.dots] render one dot per slide
 * @param {'slide'|'page'} [opts.step] scroll by one slide or by one viewport width
 * @returns {HTMLElement} the slider root (div.cards-slider)
 */
export default function buildSlider(slides, opts = {}) {
  const { label = 'Carousel', dots = false, step = 'slide' } = opts;
  slides.forEach((s, i) => {
    s.classList.add('cards-slider-slide');
    s.setAttribute('aria-roledescription', 'slide');
    s.setAttribute('aria-label', `${i + 1} of ${slides.length}`);
  });
  const track = el('ul', { class: 'cards-slider-track', tabindex: '0' }, ...slides);
  const prev = el('button', { type: 'button', class: 'cards-slider-prev', 'aria-label': 'Previous slide' });
  const next = el('button', { type: 'button', class: 'cards-slider-next', 'aria-label': 'Next slide' });
  const nav = el('div', { class: 'cards-slider-nav' }, prev, next);
  const root = el('div', {
    class: 'cards-slider', role: 'region', 'aria-roledescription': 'carousel', 'aria-label': label,
  }, nav, track);

  let dotsEl = null;
  if (dots && slides.length > 1) {
    dotsEl = el('div', { class: 'cards-slider-dots' });
    slides.forEach((_, i) => dotsEl.append(el('button', { type: 'button', 'aria-label': `Go to slide ${i + 1}` })));
    root.append(dotsEl);
  }

  const behavior = () => (reducedMotion() ? 'auto' : 'smooth');
  const scrollToSlide = (i, instant = false) => {
    const target = slides[Math.max(0, Math.min(slides.length - 1, i))];
    if (!target) return;
    track.scrollTo({ left: target.offsetLeft - slides[0].offsetLeft, behavior: instant ? 'auto' : behavior() });
  };
  const currentIndex = () => {
    const x = track.scrollLeft + slides[0].offsetLeft;
    let best = 0;
    slides.forEach((s, i) => {
      if (Math.abs(s.offsetLeft - x) < Math.abs(slides[best].offsetLeft - x)) best = i;
    });
    return best;
  };
  const move = (dir) => {
    if (step === 'page') {
      track.scrollBy({ left: dir * track.clientWidth * 0.9, behavior: behavior() });
    } else {
      scrollToSlide(currentIndex() + dir);
    }
  };

  const update = () => {
    const max = track.scrollWidth - track.clientWidth - 1;
    prev.disabled = track.scrollLeft <= 0;
    next.disabled = track.scrollLeft >= max;
    root.classList.toggle('cards-slider-static', max <= 0);
    if (dotsEl) {
      const atEnd = track.scrollLeft >= max && max > 0;
      const idx = atEnd ? slides.length - 1 : currentIndex();
      [...dotsEl.children].forEach((d, n) => {
        if (n === idx) d.setAttribute('aria-current', 'true');
        else d.removeAttribute('aria-current');
      });
    }
  };

  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  if (dotsEl) [...dotsEl.children].forEach((d, n) => d.addEventListener('click', () => scrollToSlide(n)));
  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  }, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(update).observe(track);
  window.requestAnimationFrame(update);

  // freeze hook for the parity harness: chain onto any existing hook
  const previousFreeze = window.freezeCarousels;
  window.freezeCarousels = () => {
    if (typeof previousFreeze === 'function') previousFreeze();
    track.scrollTo({ left: 0, behavior: 'auto' });
  };

  return root;
}
