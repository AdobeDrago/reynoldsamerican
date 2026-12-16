import { el, rowsOf, reducedMotion } from './cards-shared.js';

/** Height of the (sticky) site header, so the subnav and scroll targets sit below it. */
function headerOffset() {
  const header = document.querySelector('body > header');
  if (!header) return 0;
  const { bottom } = header.getBoundingClientRect();
  return Math.max(0, bottom);
}

/** Section metadata value for `key` (an undecorated .section-metadata table in the section). */
function sectionMetaValue(section, key) {
  if (section.dataset[key]) return section.dataset[key];
  const meta = section.querySelector('.section-metadata');
  if (!meta) return '';
  const row = [...meta.children]
    .find((r) => r.children[0]?.textContent.trim().toLowerCase() === key);
  return row?.children[1]?.textContent.trim() || '';
}

/**
 * Resolve an in-page anchor: an element with that id, else the section whose Section Metadata
 * `anchor` equals it (that section then gets the id so the link and deep links resolve).
 */
function resolveTarget(id) {
  if (!id) return null;
  const existing = document.getElementById(id);
  if (existing) return existing;
  const section = [...document.querySelectorAll('main .section, main > div')]
    .find((s) => sectionMetaValue(s, 'anchor') === id);
  if (section) section.id = id;
  return section || null;
}

/**
 * The in-page anchor id of a link: its hash, when the link points at this page or the hash
 * resolves to an element/section on it (imported links can be root-relative, e.g. "/#anchor").
 */
function hashId(a) {
  const href = a.getAttribute('href') || '';
  if (!href.includes('#')) return '';
  const url = new URL(href, window.location.href);
  let id = url.hash.slice(1);
  try {
    id = decodeURIComponent(id);
  } catch (e) {
    // keep the raw hash
  }
  if (!id) return '';
  if (url.pathname === window.location.pathname || resolveTarget(id)) return id;
  return '';
}

/**
 * subnav: in-page anchor links that stay fixed under the header once scrolled to, and mark the
 * section in view (aria-current). Rows: one link per row (to #anchor).
 */
export default function decorate(block) {
  const items = [];
  rowsOf(block).forEach((cells) => {
    cells.forEach((cell) => cell.querySelectorAll('a[href]').forEach((a) => {
      const id = hashId(a);
      const link = el('a', { href: id ? `#${id}` : a.getAttribute('href'), class: 'cards-subnav-link' }, a.textContent.trim());
      items.push({ link, id });
    }));
  });
  const list = el('ul', { class: 'cards-subnav-list' }, ...items.map(({ link }, i) => el('li', { class: `cards-subnav-item cards-subnav-item-${i + 1}` }, link)));
  const nav = el('nav', { class: 'cards-subnav-nav', 'aria-label': 'On this page' }, list);
  block.replaceChildren(nav);
  if (!items.length) return;

  const targetOf = (item) => resolveTarget(item.id);
  items.forEach((item) => targetOf(item));

  /** Height of the bar once fixed (it gains the colour break), measured without painting. */
  const fixedNavHeight = () => {
    if (block.classList.contains('is-fixed')) return nav.offsetHeight;
    block.classList.add('is-fixed');
    const h = nav.offsetHeight;
    block.classList.remove('is-fixed');
    return h;
  };
  const scrollToItem = (item, behavior) => {
    const { top: y } = targetOf(item).getBoundingClientRect();
    window.scrollTo({ top: y + window.scrollY - headerOffset() - fixedNavHeight(), behavior });
  };

  items.forEach((item) => item.link.addEventListener('click', (e) => {
    if (!targetOf(item)) return;
    e.preventDefault();
    scrollToItem(item, reducedMotion() ? 'auto' : 'smooth');
    window.history.replaceState(null, '', `#${item.id}`);
  }));

  // deep link (#anchor on load): the section ids only exist once this block ran, so scroll to
  // the target once every section has loaded (their heights move it until then)
  let deep = items.find((item) => item.id && `#${item.id}` === window.location.hash && targetOf(item));
  const main = block.closest('main');

  let ticking = false;
  const update = () => {
    ticking = false;
    if (deep && main && !main.querySelector('.section:not([data-section-status="loaded"])')) {
      scrollToItem(deep, 'auto');
      deep = null;
    }
    const offset = headerOffset();
    // fixed once the block's own slot reaches the header
    const fixed = block.getBoundingClientRect().top < offset;
    if (fixed && !block.classList.contains('is-fixed')) {
      block.style.minHeight = `${nav.offsetHeight}px`;
      block.classList.add('is-fixed');
    } else if (!fixed && block.classList.contains('is-fixed')) {
      block.classList.remove('is-fixed');
      block.style.minHeight = '';
    }
    nav.style.top = fixed ? `${offset}px` : '';
    // scroll-spy: the last target whose top has passed the bottom of the subnav; above the
    // first target the first link stays current (as on the source)
    const line = offset + nav.offsetHeight + 2;
    const linked = items.filter((item) => targetOf(item));
    let active = linked[0] || null;
    linked.forEach((item) => {
      // sections still loading are not rendered yet (zero height): skip them
      const rect = targetOf(item).getBoundingClientRect();
      if (rect.height && rect.top <= line) active = item;
    });
    items.forEach((item) => {
      if (item === active) item.link.setAttribute('aria-current', 'true');
      else item.link.removeAttribute('aria-current');
    });
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  // later sections load (and change the layout) after this block: re-check when they do
  if (main && window.ResizeObserver) new ResizeObserver(onScroll).observe(main);
  onScroll();
}
