/* eslint-disable */
/* global WebImporter */
/**
 * columns-article parser.
 * Source: main > article > div.news-content-wrapper >
 *   div.news-main-content (div.news-meta [span.news-date, span.news-read-time],
 *     h1.news-title, div.news-entry-content) + aside.news-author (div.author-info:
 *     img, h4.author-name, p.author-title).
 * Row: article body (meta paragraph, H1, rich text) | byline (image, name, role).
 * The second cell is always emitted (empty when there is no byline content).
 */
const NBSP = / /g;
const BLOCK_TAGS = /^(P|H[1-6]|UL|OL|BLOCKQUOTE|HR|DIV|FIGURE|TABLE|PICTURE|IMG|IFRAME|VIDEO|SECTION)$/;

const clean = (s) => (s || '').replace(NBSP, ' ').replace(/\s+/g, ' ').trim();

function imgSrc(img) {
  return img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('src') || '';
}

function buildImage(img, document) {
  const src = imgSrc(img);
  if (!src || /^data:/.test(src)) return null;
  const out = document.createElement('img');
  out.src = src;
  out.alt = img.getAttribute('alt') || '';
  return out;
}

function embedLink(src, title, document) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  let href = src;
  if (href.startsWith('//')) href = `https:${href}`;
  a.href = href;
  a.textContent = href;
  if (title) a.title = title;
  p.append(a);
  return p;
}

function hasMedia(el) {
  return el.matches('img, iframe, video') || !!el.querySelector('img, iframe, video');
}

/** Normalise the WordPress entry content in place, then return its top-level nodes. */
function normaliseBody(content, document) {
  // noise
  content.querySelectorAll('script, style, noscript, object, .wp-block-spacer, .annotationLayer, .slick-cloned')
    .forEach((el) => el.remove());
  // the duplicate "Download" button of a wp-block-file (same href as the named link)
  content.querySelectorAll('.wp-block-file').forEach((f) => {
    const named = f.querySelector('a:not(.wp-block-file__button)');
    const btn = f.querySelector('a.wp-block-file__button');
    if (named && btn && named.getAttribute('href') === btn.getAttribute('href')) btn.remove();
  });

  // images: real src, plain attributes
  content.querySelectorAll('picture').forEach((pic) => {
    const img = pic.querySelector('img');
    const built = img && buildImage(img, document);
    if (built) pic.replaceWith(built); else pic.remove();
  });
  content.querySelectorAll('img').forEach((img) => {
    const built = buildImage(img, document);
    if (built) img.replaceWith(built); else img.remove();
  });

  // embedded video / audio players become links
  content.querySelectorAll('iframe, video').forEach((el) => {
    let src = el.getAttribute('src') || el.getAttribute('data-src') || '';
    if (!src && el.tagName === 'VIDEO') {
      const s = el.querySelector('source[src]');
      src = s ? s.getAttribute('src') : '';
    }
    // the responsive wrapper (<div style="padding:56.25%...">) or <p> goes with it
    let target = el;
    while (target.parentElement && target.parentElement !== content
      && clean(target.parentElement.textContent) === '' && target.parentElement.querySelectorAll('iframe, video').length === 1) {
      target = target.parentElement;
    }
    if (src) target.replaceWith(embedLink(src, el.getAttribute('title') || '', document));
    else target.remove();
  });

  // tables would become nested blocks: flatten to paragraphs (one per row)
  content.querySelectorAll('table').forEach((table) => {
    const frag = document.createDocumentFragment();
    table.querySelectorAll('tr').forEach((tr) => {
      const text = [...tr.children].map((c) => clean(c.textContent)).filter(Boolean).join(' | ');
      if (!text) return;
      const p = document.createElement('p');
      p.textContent = text;
      frag.append(p);
    });
    table.replaceWith(frag);
  });

  // button-style links -> EDS button convention (<p><strong><a>)
  content.querySelectorAll('a.rounded-button, a.wp-element-button, a.wp-block-button__link').forEach((a) => {
    const link = document.createElement('a');
    link.href = a.getAttribute('href') || '';
    link.textContent = clean(a.textContent);
    const strong = document.createElement('strong');
    strong.append(link);
    const parent = a.parentElement;
    if (parent && parent !== content && parent.tagName === 'P' && clean(parent.textContent) === clean(a.textContent)) {
      parent.replaceChildren(strong);
    } else if (parent === content) {
      const p = document.createElement('p');
      p.append(strong);
      a.replaceWith(p);
    } else {
      a.replaceWith(strong);
    }
  });

  // divs: textLayer / inline-only divs -> <p>; divs holding blocks are unwrapped; empty divs dropped
  let div;
  // process deepest first so nested wrappers resolve cleanly
  const divs = [...content.querySelectorAll('div')].reverse();
  divs.forEach((d) => {
    if (!d.parentNode) return;
    if (!clean(d.textContent) && !hasMedia(d)) { d.remove(); return; }
    const blockChild = [...d.children].some((c) => BLOCK_TAGS.test(c.tagName));
    if (blockChild) {
      d.replaceWith(...d.childNodes);
    } else {
      const p = document.createElement('p');
      p.append(...d.childNodes);
      d.replaceWith(p);
    }
  });

  // headings / paragraphs: drop presentational class/style attributes
  content.querySelectorAll('[class], [style]').forEach((el) => {
    if (el.tagName === 'A') return;
    el.removeAttribute('class');
    el.removeAttribute('style');
  });

  // empty paragraphs / headings (&nbsp; spacers)
  content.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li').forEach((el) => {
    if (!clean(el.textContent) && !hasMedia(el)) el.remove();
  });

  // adjacent single-item lists of the same kind (WordPress list blocks) -> one list
  [...content.querySelectorAll('ul, ol')].forEach((list) => {
    if (!list.parentNode) return;
    let next = list.nextElementSibling;
    while (next && next.tagName === list.tagName) {
      // only merge when nothing but whitespace sits between them
      let between = list.nextSibling;
      let onlyWs = true;
      while (between && between !== next) {
        if (between.nodeType !== 3 || between.textContent.trim()) onlyWs = false;
        between = between.nextSibling;
      }
      if (!onlyWs) break;
      list.append(...next.children);
      next.remove();
      next = list.nextElementSibling;
    }
  });

  // loose inline nodes at top level (text, <a>, <strong>, <img> ...) -> wrap in <p>
  const out = [];
  let pending = null;
  [...content.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      if (!clean(n.textContent)) return;
    } else if (n.nodeType !== 1) {
      return;
    }
    if (n.nodeType === 1 && BLOCK_TAGS.test(n.tagName) && n.tagName !== 'IMG') {
      pending = null;
      out.push(n);
      return;
    }
    if (!pending) {
      pending = document.createElement('p');
      out.push(pending);
    }
    pending.append(n);
  });
  return out;
}

export default function parse(element, { document }) {
  const main = element.querySelector('.news-main-content') || element;
  const body = [];
  // Articles pasted as div.textLayer text have no spacer paragraphs between items on the
  // source: they get the block's `compact` variant (no gaps between body elements).
  const entry = main.querySelector('.news-entry-content');
  const compact = Boolean(entry && entry.querySelector(':scope > .textLayer')
    && ![...entry.querySelectorAll(':scope > p')].some((p) => !p.textContent.replace(/[\s ]/g, '')));

  // meta line: date · read time (Font Awesome icons dropped)
  const date = clean(main.querySelector('.news-meta .news-date, .news-date')?.textContent);
  const read = clean(main.querySelector('.news-meta .news-read-time, .news-read-time')?.textContent);
  const metaText = [date, read].filter(Boolean).join(' · ');
  if (metaText) {
    const p = document.createElement('p');
    p.textContent = metaText;
    body.push(p);
  }

  const title = main.querySelector('h1.news-title, h1');
  if (title) {
    const h1 = document.createElement('h1');
    h1.innerHTML = title.innerHTML;
    h1.querySelectorAll('i.fa, i[class*="fa-"]').forEach((i) => i.remove());
    // trailing &nbsp; / whitespace left by the CMS
    const last = h1.lastChild;
    if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/[\s ]+$/, '');
    body.push(h1);
  }

  const content = main.querySelector('.news-entry-content');
  if (content) body.push(...normaliseBody(content, document));

  // byline
  const byline = [];
  const author = element.querySelector('aside.news-author, .news-author, .author-info');
  if (author) {
    const img = author.querySelector('img');
    const built = img && buildImage(img, document);
    if (built) byline.push(built);
    const name = clean(author.querySelector('.author-name, h4, h3, h5')?.textContent);
    if (name) {
      const p = document.createElement('p');
      const strong = document.createElement('strong');
      strong.textContent = name;
      p.append(strong);
      byline.push(p);
    }
    const role = clean(author.querySelector('.author-title, p')?.textContent);
    if (role && role !== name) {
      const p = document.createElement('p');
      p.textContent = role;
      byline.push(p);
    }
  }

  const cells = [[body, byline.length ? byline : '']];
  const block = WebImporter.Blocks.createBlock(document, { name: compact ? 'columns-article (compact)' : 'columns-article', cells });
  element.replaceWith(block);
}
