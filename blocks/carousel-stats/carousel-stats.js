/**
 * carousel-stats: one statistic at a time, with prev/next arrows and dots.
 * Rows (one per slide): statistic | description.
 * A single cell holding both is accepted (first paragraph/heading = statistic).
 */
const AUTOPLAY_MS = 3000;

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

function buildSlide(row, i, total) {
  const cells = [...row.children].filter((c) => c.textContent.trim());
  const stat = el('div', 'carousel-stats-value');
  const text = el('div', 'carousel-stats-text');
  if (cells.length >= 2) {
    stat.append(...cells[0].childNodes);
    cells.slice(1).forEach((c) => text.append(...c.childNodes));
  } else if (cells.length === 1) {
    const parts = [...cells[0].children];
    if (parts.length > 1) {
      stat.append(parts[0]);
      text.append(...parts.slice(1));
    } else {
      text.append(...cells[0].childNodes);
    }
  }
  const slide = el('li', 'carousel-stats-slide');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${i + 1} of ${total}`);
  if (stat.textContent.trim()) slide.append(stat);
  if (text.textContent.trim()) slide.append(text);
  return slide;
}

export default function decorate(block) {
  const rows = [...block.children].filter((r) => r.textContent.trim());
  if (!rows.length) return;
  const slides = rows.map((r, i) => buildSlide(r, i, rows.length));

  const track = el('ul', 'carousel-stats-track', ...slides);
  track.setAttribute('aria-live', 'polite');
  const viewport = el('div', 'carousel-stats-viewport', track);

  const prev = button('carousel-stats-prev', 'Previous slide');
  const next = button('carousel-stats-next', 'Next slide');
  const dots = el('div', 'carousel-stats-dots');
  slides.forEach((_, i) => {
    // source dots carry their number as (transparent) text
    const dot = button('carousel-stats-dot', `Go to slide ${i + 1}`);
    dot.textContent = i + 1;
    dots.append(dot);
  });
  const controls = el('div', 'carousel-stats-controls', prev, dots, next);

  let index = 0;
  const go = (i) => {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
    slides.forEach((s, n) => {
      const active = n === index;
      s.classList.toggle('active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
      s.querySelectorAll('a, button').forEach((f) => { f.tabIndex = active ? 0 : -1; });
    });
    [...dots.children].forEach((d, n) => {
      if (n === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  };

  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  [...dots.children].forEach((d, n) => d.addEventListener('click', () => go(n)));
  block.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  });

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.replaceChildren(viewport);
  if (slides.length > 1) block.append(controls);
  go(0);

  // source auto-advances; pause while hovered/focused, when hidden, or with reduced motion
  if (slides.length < 2) return;
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  let timer;
  let hovered = false;
  let focused = false;
  const stop = () => { clearInterval(timer); timer = undefined; };
  const start = () => {
    stop();
    if (!motion.matches || hovered || focused || document.hidden) return;
    timer = setInterval(() => go(index + 1), AUTOPLAY_MS);
  };
  block.addEventListener('pointerenter', () => { hovered = true; stop(); });
  block.addEventListener('pointerleave', () => { hovered = false; start(); });
  block.addEventListener('focusin', () => { focused = true; stop(); });
  block.addEventListener('focusout', (e) => {
    if (block.contains(e.relatedTarget)) return;
    focused = false;
    start();
  });
  controls.addEventListener('click', start);
  document.addEventListener('visibilitychange', start);
  motion.addEventListener('change', start);
  start();
}
