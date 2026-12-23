/**
 * era-legend: sticky bar of jump links (e.g. the Our History eras), placed in its own section.
 * Each row holds one link to an id on the page (#growing-america, #establishing-the-foundation).
 * The bar sticks below the header; the link whose target has scrolled under it is marked current.
 */

const header = () => document.querySelector('body > header');

function offset(section) {
  return (header()?.offsetHeight || 0) + section.offsetHeight;
}

function target(a) {
  const id = decodeURIComponent(a.hash.slice(1));
  return id ? document.getElementById(id) : null;
}

function scrollToTarget(el, section, smooth) {
  const top = el.getBoundingClientRect().top + window.scrollY - offset(section);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({ top, behavior: smooth && !reduce ? 'smooth' : 'auto' });
}

export default function decorate(block) {
  const section = block.closest('.section');
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Page sections');
  const ul = document.createElement('ul');
  [...block.querySelectorAll('a[href*="#"]')].forEach((link) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = link.textContent.trim();
    li.append(a);
    ul.append(li);
  });
  nav.append(ul);
  block.replaceChildren(nav);
  const links = [...ul.querySelectorAll('a')];
  if (!section || !links.length) return;

  // the bar's own section sticks right under the header, whatever its height
  const setTop = () => section.style.setProperty('--era-legend-top', `${header()?.offsetHeight || 0}px`);
  setTop();
  if (header() && 'ResizeObserver' in window) new ResizeObserver(setTop).observe(header());

  nav.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    const el = a && target(a);
    if (!el) return;
    e.preventDefault();
    scrollToTarget(el, section, true);
    window.history.pushState(null, '', a.hash);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });

  let ticking = false;
  const mark = () => {
    ticking = false;
    const line = offset(section) + 2;
    let current = -1;
    links.forEach((a, i) => {
      const el = target(a);
      if (el && el.getBoundingClientRect().top <= line) current = i;
    });
    links.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(mark);
    }
  }, { passive: true });
  mark();

  // a deep link (/our-history/#growth-expansion-progression): targets render after this block,
  // and content above them can still change height (fonts, later sections), so keep landing
  // the target under the bar for a few seconds, until the visitor scrolls themselves
  const { hash } = window.location;
  const wanted = hash && links.find((a) => a.hash === hash);
  if (wanted) {
    let tries = 0;
    let stopped = false;
    const stop = () => { stopped = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((type) => window.addEventListener(type, stop, { once: true, passive: true }));
    const land = () => {
      if (stopped) return;
      const el = target(wanted);
      if (el && el.closest('.section')?.dataset.sectionStatus === 'loaded') scrollToTarget(el, section, false);
      tries += 1;
      if (tries < 24) setTimeout(land, 250);
    };
    land();
  }
}
