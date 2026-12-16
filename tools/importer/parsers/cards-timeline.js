/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-timeline  ->  "Cards (Timeline)"
 * Source: our-history  .anniversary__period > .container > .anniversary__period-bottom
 *   tiny-slider: .tns-item (clones .tns-slide-cloned skipped), in document order:
 *   - image slide: .item__media > figure > .figure-sizer > img.tns-lazy-img (data-src) + figcaption
 *   - text slide:  .item--type-standard .item__content > p.item__title ("July 20, 18<span>50</span>")
 *                  + .item__text (paragraphs, lists)
 *   - quote slide: .item--type-quote .item__content > .item__text
 *   - optional on text/quote slides: .item__read-more > a.read-more-modal-btn ("Read more…")
 *                  + .read-more-modal-content (hidden modal copy)
 * Rows (one slide per row, document order):
 *   image slide:  image | caption paragraph   (image only when there is no caption)
 *   text slide:   H4 date + paragraphs [+ "Read more…" paragraph + modal paragraphs]
 *   quote slide:  blockquote > paragraphs [+ "Read more…" paragraph + modal paragraphs]
 * Empty slides are dropped. &nbsp; spacer paragraphs and MS-Word <span> wrappers are removed;
 * wording is unchanged. A literal "</br>" typed into a caption becomes a line break.
 * If a slide's modal copy is not inside the slide, it is looked up from the page DOM via the
 * button's href/data-target/aria-controls.
 */
const NBSP_ONLY = /^[\s ]*$/;
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function isEmpty(el) {
  return NBSP_ONLY.test(el.textContent) && !el.querySelector('img, picture, video, iframe');
}

/** Clean a rich-text node (p/ul/ol/...) for authoring; returns null when empty. */
function textNodes(node) {
  const out = [];
  const walk = (n) => {
    n.childNodes.forEach((c) => {
      if (c.nodeType === 3) out.push(c);
      else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
    });
  };
  walk(node);
  return out;
}

/** Strip leading/trailing whitespace and &nbsp; at any depth. */
function trimEdges(node) {
  const t = textNodes(node);
  if (!t.length) return;
  t[0].textContent = t[0].textContent.replace(/^[\s ]+/, '');
  const last = t[t.length - 1];
  last.textContent = last.textContent.replace(/[\s ]+$/, '');
}

function cleanRich(node) {
  const clone = node.cloneNode(true);
  // MS-Word <span> wrappers: unwrap; an &nbsp;-only span is a word separator -> one space
  [...clone.querySelectorAll('span')].reverse().forEach((s) => {
    if (NBSP_ONLY.test(s.textContent) && !s.querySelector('img, br')) s.replaceWith(clone.ownerDocument.createTextNode(' '));
    else s.replaceWith(...s.childNodes);
  });
  [clone, ...clone.querySelectorAll('*')].forEach((n) => {
    n.removeAttribute('class');
    n.removeAttribute('style');
    n.removeAttribute('id');
  });
  clone.normalize();
  trimEdges(clone);
  clone.querySelectorAll('li, p').forEach(trimEdges);
  if (isEmpty(clone)) return null;
  return clone;
}

function richChildren(container) {
  if (!container) return [];
  const out = [];
  [...container.childNodes].forEach((n) => {
    if (n.nodeType === 3) {
      if (!NBSP_ONLY.test(n.textContent)) {
        const p = container.ownerDocument.createElement('p');
        p.textContent = n.textContent.trim();
        out.push(p);
      }
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.matches('.item__read-more, .read-more-modal-btn, .read-more-modal-content')) return;
    if (/^(DIV|SECTION)$/.test(n.tagName)) {
      out.push(...richChildren(n));
      return;
    }
    const c = cleanRich(n);
    if (c) out.push(c);
  });
  return out;
}

function imageOf(media) {
  const img = media && media.querySelector('img');
  if (!img) return null;
  const src = img.getAttribute('src');
  const lazy = img.getAttribute('data-src') || img.getAttribute('data-lazy-src') || img.getAttribute('data-original');
  if ((!src || /^data:/i.test(src)) && lazy) img.setAttribute('src', lazy);
  if (!img.getAttribute('src')) return null;
  img.removeAttribute('data-src');
  img.removeAttribute('class');
  if (!img.hasAttribute('alt')) img.setAttribute('alt', '');
  return img;
}

function captionOf(document, media) {
  const fc = media && media.querySelector('figcaption');
  if (!fc || isEmpty(fc)) return null;
  const p = document.createElement('p');
  // "&lt;/br&gt;" typed as text in the CMS -> real line break
  p.innerHTML = fc.innerHTML.replace(/&lt;\/?br\s*\/?&gt;/gi, '<br>').trim();
  const c = cleanRich(p);
  return c;
}

function readMoreOf(document, item) {
  const wrap = item.querySelector('.item__read-more');
  const btn = item.querySelector('.read-more-modal-btn, .item__read-more a, .item__read-more button');
  if (!wrap && !btn) return null;
  let content = item.querySelector('.read-more-modal-content');
  if (!content && btn) {
    const ref = btn.getAttribute('data-target') || btn.getAttribute('aria-controls')
      || ((btn.getAttribute('href') || '').startsWith('#') ? btn.getAttribute('href') : '');
    const id = (ref || '').replace(/^#/, '');
    if (id) {
      const target = document.getElementById(id);
      if (target) content = target.querySelector('.read-more-modal-content, .anniversary__modal-content') || target;
    }
  }
  const label = document.createElement('p');
  label.textContent = clean(btn ? btn.textContent : '') || 'Read more…';
  const body = richChildren(content);
  if (!body.length) return null;
  return [label, ...body];
}

export default function parse(element, { document }) {
  const cells = [];
  let items = [...element.querySelectorAll('.tns-item')];
  if (!items.length) items = [...element.querySelectorAll('.item')].filter((i) => !i.parentElement.closest('.item'));

  items.forEach((item) => {
    if (item.matches('.tns-slide-cloned') || item.closest('.tns-slide-cloned')) return;

    const media = item.querySelector('.item__media');
    const content = item.querySelector('.item__content');

    if (media && !content) {
      const img = imageOf(media);
      const cap = captionOf(document, media);
      if (!img && !cap) return;
      if (img && cap) cells.push([img, cap]);
      else cells.push([img || cap]);
      return;
    }
    if (!content) return;

    const isQuote = !!item.querySelector('.item--type-quote');
    const cell = [];
    const titleEl = content.querySelector('.item__title');
    if (titleEl && clean(titleEl.textContent)) {
      const h4 = document.createElement('h4');
      h4.textContent = clean(titleEl.textContent);
      cell.push(h4);
    }
    const text = richChildren(content.querySelector('.item__text'));
    if (isQuote && text.length) {
      const bq = document.createElement('blockquote');
      bq.append(...text);
      cell.push(bq);
    } else {
      cell.push(...text);
    }
    const more = readMoreOf(document, item);
    if (more) cell.push(...more);

    if (!cell.length) return;
    cells.push([cell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Timeline)', cells });
  element.replaceWith(block);
}
