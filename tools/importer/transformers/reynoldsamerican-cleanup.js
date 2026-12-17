/* eslint-disable */
/* global WebImporter */

/**
 * Reynolds American cleanup transformer.
 *
 * beforeTransform (removals only):
 *  1. Replay payload.template.pageCleanup for the current page: each selector in
 *     order, removed only when it matches exactly one element.
 *  2. Catalog cleanup rules (cookie banner / popups), per page, applied only to
 *     elements OUTSIDE <main>.
 *  3. Remove div.mobile-tabs-accordion (mobile duplicate of tabs content) on
 *     content-page pages.
 *
 * afterTransform: remove site chrome (header, utility bar / stock ticker, nav,
 * footer), scripts/styles/noscript, tracker iframes, skip links, tracking
 * attributes and .slick-cloned leftovers. HTML comments are kept (field hints).
 */

const RULE_ONETRUST = '[id*="onetrust"]';
const RULE_MODAL = 'body [class*="modal"]:not(nav *)';
const RULE_POPUP = 'body [class*="popup"]:not(nav *)';
const DEFAULT_RULES = [RULE_ONETRUST, RULE_MODAL];

// From migration-work/catalog-template.json cleanup.pages (path -> rules).
const CATALOG_CLEANUP_RULES = {
  '/american-snuff-trust': DEFAULT_RULES,
  '/besupplier-partnership-platform': DEFAULT_RULES,
  '/beyond-nicotine': DEFAULT_RULES,
  '/building-brands': DEFAULT_RULES,
  '/careers': DEFAULT_RULES,
  '/environment': DEFAULT_RULES,
  '/esg-reports': DEFAULT_RULES,
  '/growing-a-smokeless-america': DEFAULT_RULES,
  '/leadership': DEFAULT_RULES,
  '/media-center': DEFAULT_RULES,
  '/our-commitment-to-underage-access-prevention': DEFAULT_RULES,
  '/our-history': DEFAULT_RULES,
  '/our-responsibility': DEFAULT_RULES,
  '/our-values': DEFAULT_RULES,
  '/product-stewardship': [RULE_ONETRUST, RULE_MODAL, RULE_POPUP],
  '/reducing-harm': DEFAULT_RULES,
  '/responsible-marketing': DEFAULT_RULES,
  '/responsible-nicotine-regulation': DEFAULT_RULES,
  '/retailer-compliance': DEFAULT_RULES,
  '/reynolds-foundation': DEFAULT_RULES,
  '/santa-fe-foundation': DEFAULT_RULES,
  '/societal-impact': DEFAULT_RULES,
  '/the-latest-facts': DEFAULT_RULES,
  '/thriving-communities': DEFAULT_RULES,
  '/who-we-are': DEFAULT_RULES,
  '/world-class-science': DEFAULT_RULES,
};

const TRACKER_IFRAME = /googletagmanager|google-analytics|doubleclick|facebook\.com\/tr|bat\.bing|hotjar|onetrust|cookielaw|linkedin\.com\/px|adservice|demdex|omtrdc/i;

function normalizePath(url) {
  if (!url) return '';
  let path = String(url).trim();
  try {
    path = new URL(path, 'https://www.reynoldsamerican.com').pathname;
  } catch (e) {
    path = path.replace(/^https?:\/\/[^/]+/i, '').split(/[?#]/)[0];
  }
  try { path = decodeURIComponent(path); } catch (e) { /* keep raw */ }
  path = path.replace(/\/index\.html?$/i, '').replace(/\.html?$/i, '').replace(/\/+$/, '');
  return (path || '/').toLowerCase();
}

function getPageUrl(document, payload) {
  const params = (payload && payload.params) || {};
  const candidates = [
    params.originalURL,
    payload && payload.originalURL,
    payload && payload.url,
  ];
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) candidates.push(canonical.getAttribute('href'));
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) candidates.push(ogUrl.getAttribute('content'));
  try { candidates.push(document.location && document.location.href); } catch (e) { /* ignore */ }
  return candidates.find((u) => u && /^https?:\/\//i.test(u) && !/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(u))
    || candidates.find((u) => !!u) || '';
}

function findByPath(map, path) {
  if (!map) return null;
  const key = Object.keys(map).find((k) => normalizePath(k) === path);
  return key ? map[key] : null;
}

function isContentPage(template, path) {
  if (!template) return false;
  if (template.name === 'content-page') return true;
  return Array.isArray(template.urls) && template.urls.some((u) => normalizePath(u) === path);
}

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch (e) {
    return [];
  }
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    const path = normalizePath(getPageUrl(document, payload));

    // 0. Leadership bios live in the pop-up (div.modal-box-container) that follows each
    //    card; the catalog cleanup below removes those pop-ups. Copy each bio into its
    //    card first (inside .people-item-inner, so the grid's child positions that the
    //    cleanup selectors count stay the same). cards-leadership shows it in a dialog.
    safeQueryAll(document, '.leadership-section .people-item').forEach((item) => {
      const modal = item.nextElementSibling;
      if (!modal || !modal.classList.contains('modal-box-container')) return;
      const inner = item.querySelector('.people-item-inner');
      const bio = modal.querySelector('.bottom-content');
      if (!inner || !bio || inner.querySelector('.people-bio')) return;
      const holder = document.createElement('div');
      holder.className = 'people-bio';
      [...bio.children].forEach((el) => {
        if (!el.textContent.replace(/[\s ]/g, '')) return;
        const copy = el.cloneNode(true);
        copy.querySelectorAll('span').forEach((s) => s.replaceWith(...s.childNodes));
        holder.append(copy);
      });
      if (holder.children.length) inner.append(...holder.children);
    });

    // 1. Replay per-page cleanup selectors (exactly one match only).
    const pageSelectors = findByPath(template.pageCleanup, path) || [];
    pageSelectors.forEach((selector) => {
      const matches = safeQueryAll(document, selector);
      if (matches.length === 1) matches[0].remove();
    });

    // 2. Catalog cleanup rules, only outside <main>. Pages the catalog never saw (e.g. the
    //    news archive's /page/N/ listings) get the rules every catalog page has: OneTrust
    //    consent banner and modals.
    const rules = CATALOG_CLEANUP_RULES[path] || DEFAULT_RULES;
    rules.forEach((rule) => {
      safeQueryAll(document, rule).forEach((el) => {
        if (!el.isConnected) return;
        if (el.closest('main') || el.querySelector('main')) return;
        el.remove();
      });
    });

    // 3. Mobile duplicate of the tabs content.
    if (isContentPage(template, path)) {
      safeQueryAll(document, 'div.mobile-tabs-accordion').forEach((el) => el.remove());
    }

    // 4. Slideshow counter/arrow bars: the carousel blocks render their own controls.
    safeQueryAll(document, 'main div.ei-footer-slideshow-nav').forEach((el) => el.remove());
    // News articles: the "Back" link above the article is page chrome.
    safeQueryAll(document, 'main article.news-article > div.back-link').forEach((el) => el.remove());

    // 4b. Media/news release lists (media, our-stories): the year filter only works with the
    //     source site's JS. Rebuild the list as default content grouped by year:
    //     <h2>year</h2> then, per release, <p>date</p><h3><a>title</a></h3>.
    safeQueryAll(document, 'main section.media-section').forEach((section) => {
      const items = [...section.querySelectorAll('a.post-resource')];
      if (!items.length) return;
      const holder = document.createElement('div');
      let year = null;
      items.forEach((a) => {
        const y = a.getAttribute('data-year');
        if (y && y !== year) {
          year = y;
          const h2 = document.createElement('h2');
          h2.textContent = y;
          holder.append(h2);
        }
        const date = a.querySelector('.date, .resource-meta');
        if (date && date.textContent.trim()) {
          const p = document.createElement('p');
          p.textContent = date.textContent.trim();
          holder.append(p);
        }
        const title = a.querySelector('h1, h2, h3, h4');
        const h3 = document.createElement('h3');
        const link = document.createElement('a');
        link.setAttribute('href', a.getAttribute('href') || '');
        link.textContent = (title ? title.textContent : a.textContent).trim();
        h3.append(link);
        holder.append(h3);
      });
      const container = section.querySelector('.container') || section;
      container.replaceChildren(holder);
    });

    // 5. Risk-continuum product dialogs (reducing-harm): the interactive SVG graph can't be
    //    authored, but each product's dialog text is real content. Keep it as default content.
    safeQueryAll(document, 'dialog.risk-dialog').forEach((dialog) => {
      const holder = document.createElement('div');
      const title = dialog.querySelector('h2, h3');
      if (title) {
        const h = document.createElement('h3');
        h.textContent = title.textContent.trim();
        holder.append(h);
      }
      const icon = dialog.querySelector('img');
      if (icon) {
        const p = document.createElement('p');
        p.append(icon);
        holder.append(p);
      }
      dialog.querySelectorAll('.dialog-content > *').forEach((el) => holder.append(el));
      dialog.replaceWith(holder);
    });
  }

  if (hookName === 'afterTransform') {
    // Site chrome: utility bar (top menu, stock ticker, search), header, nav, footer.
    WebImporter.DOMUtils.remove(element, [
      'header.main-header',
      'div.banner',
      'p.stock-ticker',
      'div.search-container',
      'nav.nav-primary',
      'footer',
      'footer.footer',
      'script',
      'style',
      'noscript',
      'link',
      'a.skip-link',
      'a.screen-reader-shortcut',
      '.skip-to-content',
      '.slick-cloned',
    ]);

    // Site header only: content headers (header.news-category-header, header.post-header)
    // carry the page title and intro, so headers inside main stay.
    safeQueryAll(element, 'header').forEach((h) => {
      if (h.closest('main') || h.matches('.news-category-header, .post-header')) return;
      h.remove();
    });

    // Skip links pointing at in-page anchors.
    safeQueryAll(element, 'a[href^="#"]').forEach((a) => {
      if (/skip to|skip-link|skip navigation/i.test(`${a.textContent} ${a.className}`)) a.remove();
    });

    // Tracker iframes and invisible pixels.
    safeQueryAll(element, 'iframe').forEach((iframe) => {
      const src = iframe.getAttribute('src') || '';
      const hidden = /display:\s*none|visibility:\s*hidden/i.test(iframe.getAttribute('style') || '')
        || iframe.getAttribute('width') === '0' || iframe.getAttribute('height') === '0';
      if (TRACKER_IFRAME.test(src) || (hidden && !/youtube|vimeo/i.test(src))) iframe.remove();
    });

    // Internal page links become site-relative so they resolve on Edge Delivery
    // (uploads under /wp-content/ stay absolute: those files are not migrated).
    safeQueryAll(element, 'a[href]').forEach((a) => {
      const href = a.getAttribute('href') || '';
      const m = href.match(/^https?:\/\/(?:www\.)?reynoldsamerican\.com(\/[^#]*)?(#.*)?$/i);
      if (!m) return;
      const rel = m[1] || '/';
      if (/^\/wp-(content|json|admin)\//i.test(rel)) return;
      a.setAttribute('href', `${rel}${m[2] || ''}`);
    });

    // Tracking / behaviour attributes.
    safeQueryAll(element, '*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        const n = attr.name.toLowerCase();
        if (/^on[a-z]+$/.test(n)
          || /^data-(gtm|ga|gtag|track|tracking|analytics|event|layer|ot-|cookie)/.test(n)) {
          el.removeAttribute(attr.name);
        }
      });
    });
  }
}
