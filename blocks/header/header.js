/* Desktop layout starts where the source site switches from its mobile menu (1151px). */
const isDesktop = window.matchMedia('(min-width: 1151px)');

function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  e.append(...children);
  return e;
}

/**
 * Fetches the nav fragment: /content first (local preview), then the site root (DA/EDS).
 * Relative image paths are resolved against the fragment's own URL.
 * @returns {Promise<HTMLElement|null>}
 */
async function fetchNav() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) resp = await fetch('/nav.plain.html');
  if (!resp.ok) return null;
  const root = document.createElement('div');
  root.innerHTML = await resp.text();
  const base = new URL(resp.url || '/nav.plain.html', window.location.href);
  root.querySelectorAll('img[src]').forEach((img) => {
    img.src = new URL(img.getAttribute('src'), base).href;
  });
  root.querySelectorAll('source[srcset]').forEach((source) => {
    source.srcset = new URL(source.getAttribute('srcset'), base).href;
  });
  return root;
}

/** DA wraps list item content in paragraphs; flatten them so the item holds links directly. */
function unwrapParagraphs(li) {
  li.querySelectorAll(':scope > p').forEach((p) => p.replaceWith(...p.childNodes));
}

/** The image (picture or img) of a nav section or list item. */
function imageOf(node) {
  return node?.querySelector('picture') || node?.querySelector('img');
}

/**
 * Builds the dropdown panel of one top-level item from its nested list:
 * an item holding only an image becomes the panel image, the rest are links.
 */
function buildPanel(sub, id) {
  const links = el('ul', { class: 'header-nav-links' });
  let media = null;
  [...sub.children].forEach((li) => {
    unwrapParagraphs(li);
    const img = imageOf(li);
    if (img && !li.querySelector('a')) {
      media = el('div', { class: 'header-nav-media' }, img);
      return;
    }
    li.className = 'header-nav-link';
    links.append(li);
  });
  const panel = el('div', { class: 'header-nav-panel', id });
  if (media) panel.append(media);
  panel.append(links);
  return panel;
}

/**
 * Nav fragment, three sections:
 * 1. utility links (ul), stock quote (p), search link holding the search icon
 * 2. brand link holding the logo
 * 3. main navigation: nested ul (top-level link, sub-list of an optional image + links)
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  if (!fragment) return;
  const [utilSec, brandSec, navSec] = [...fragment.children];

  /* utility bar */
  const utilLinks = utilSec?.querySelector('ul') || el('ul');
  const stock = el('p', { class: 'header-stock' });
  const quote = [...(utilSec?.querySelectorAll(':scope > p') || [])].find((p) => !p.querySelector('a'));
  if (quote) {
    const m = quote.textContent.trim().match(/^(.*?)\s*(\([^)]*\))$/);
    if (m) stock.append(m[1], el('span', {}, m[2]));
    else stock.textContent = quote.textContent.trim();
  }
  const searchLink = [...(utilSec?.querySelectorAll('a') || [])].find((a) => a.querySelector('img'));
  const searchIcon = imageOf(searchLink);
  const searchAlt = searchLink?.querySelector('img')?.alt;
  const searchToggle = el('button', {
    type: 'button',
    class: 'header-search-toggle',
    'aria-expanded': 'false',
    'aria-controls': 'header-search',
    'aria-label': searchAlt || 'Open Search Bar',
  });
  if (searchIcon) searchToggle.append(searchIcon);
  const utility = el(
    'div',
    { class: 'header-utility' },
    el(
      'div',
      { class: 'header-container header-utility-inner' },
      el('div', { class: 'header-utility-links' }, utilLinks),
      stock,
      searchToggle,
    ),
  );

  /* search panel (form controls live in code; the action comes from the search link) */
  const input = el('input', {
    type: 'search', class: 'header-search-field', placeholder: 'Search …', name: 's',
  });
  const form = el(
    'form',
    { role: 'search', method: 'get', action: searchLink?.getAttribute('href') || '/search' },
    el('label', {}, el('span', { class: 'header-sr-only' }, 'Search for:'), input),
    el('input', { type: 'submit', class: 'header-search-submit', value: 'Search' }),
  );
  const searchPanel = el(
    'div',
    { class: 'header-search-panel', id: 'header-search' },
    el('div', { class: 'header-container' }, el('div', {}, form)),
  );
  searchToggle.addEventListener('click', () => {
    const open = !searchPanel.classList.contains('open');
    searchPanel.classList.toggle('open', open);
    searchToggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  });

  /* brand */
  const brandLink = brandSec?.querySelector('a');
  const logo = el('a', {
    class: 'header-logo',
    href: brandLink?.getAttribute('href') || '/',
    'aria-label': 'Logo Link to Homepage',
  });
  const logoImg = imageOf(brandLink);
  if (logoImg) logo.append(logoImg);
  else logo.textContent = brandLink?.textContent.trim() || '';

  /* main navigation */
  const nav = el('nav', { id: 'nav', 'aria-label': 'Main navigation' });
  const topList = navSec?.querySelector('ul') || el('ul');
  topList.className = 'header-nav-list';
  const items = [];
  const setOpen = (item, open) => {
    item.classList.toggle('active', open);
    item.querySelector(':scope > .header-nav-toggle')?.setAttribute('aria-expanded', String(open));
  };
  const closeAll = (except) => items.forEach((item) => {
    if (item !== except) setOpen(item, false);
  });

  [...topList.children].forEach((li, i) => {
    li.className = 'header-nav-item';
    unwrapParagraphs(li);
    const link = li.querySelector(':scope > a');
    const sub = li.querySelector(':scope > ul');
    if (!sub) return;
    li.classList.add('has-children');
    const id = `header-panel-${i}`;
    const label = link?.textContent.trim() || '';
    const toggle = el('button', {
      type: 'button',
      class: 'header-nav-toggle',
      'aria-expanded': 'false',
      'aria-controls': id,
      'aria-label': `Toggle ${label} submenu`,
    });
    const panel = buildPanel(sub, id);
    sub.replaceWith(toggle, panel);
    items.push(li);
    const toggleItem = (e) => {
      e.preventDefault();
      const open = !li.classList.contains('active');
      closeAll(open ? li : null);
      setOpen(li, open);
    };
    toggle.addEventListener('click', toggleItem);
    // on desktop the top-level label opens its panel instead of navigating (as on the source)
    link?.addEventListener('click', (e) => {
      if (isDesktop.matches) toggleItem(e);
    });
  });
  nav.append(topList);

  /* hamburger (mobile) */
  const hamburger = el('button', {
    type: 'button',
    class: 'header-hamburger',
    'aria-label': 'Open menu',
    'aria-expanded': 'false',
    'aria-controls': 'nav',
  }, el('span', { class: 'header-hamburger-icon' }));
  const setMenu = (open) => {
    block.classList.toggle('header-menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('header-no-scroll', open);
    if (!open) closeAll();
  };
  hamburger.addEventListener('click', () => setMenu(!block.classList.contains('header-menu-open')));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAll();
  });
  document.addEventListener('click', (e) => {
    if (isDesktop.matches && !e.target.closest('.header nav')) closeAll();
  });
  const row = el('div', { class: 'header-row' }, logo, nav, hamburger);
  const main = el('div', { class: 'header-main' }, el('div', { class: 'header-container' }, row));

  // desktop: nav sits in the logo row; mobile: full-width menu below the main bar
  // (outside the content container, like the source's separate mobile menu)
  const placeNav = () => {
    if (isDesktop.matches) row.insertBefore(nav, hamburger);
    else main.append(nav);
  };
  placeNav();
  isDesktop.addEventListener('change', () => {
    setMenu(false);
    closeAll();
    placeNav();
  });

  block.textContent = '';
  block.append(utility, main, searchPanel);

  // the mobile menu fills the viewport below the header (as on the source);
  // re-measure whenever the header resizes (logo load, breakpoint change)
  const header = block.closest('header') || block;
  const setHeaderHeight = () => {
    document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
  };
  setHeaderHeight();
  new ResizeObserver(setHeaderHeight).observe(header);
}
