/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-leadership  ->  "Cards (Leadership)"
 * Source: leadership  section.leadership-section > div.grid
 *   .quote-item > img (quote mark) + p (quotation)                 -> quote tile
 *   .people-item > img + .people-item-inner > h2 (name) + p (title)
 *   + next sibling .modal-box-container > .modal-box .bottom-content (bio paragraphs)
 * Rows:
 *   person: photo | H2 name, P title, P bio...
 *   quote:  quote-mark image | blockquote > p   (no heading -> non-clickable tile)
 * Order: visual order. The source DOM puts the quote tile first but CSS shows it
 * second, so it is emitted after the first person.
 */
const NBSP_ONLY = /^[\s ]*$/;

function cleanBioParagraph(p) {
  const clone = p.cloneNode(true);
  // MS-Word span wrappers: drop &nbsp; spacer spans, unwrap the rest.
  [...clone.querySelectorAll('span')].reverse().forEach((s) => {
    if (NBSP_ONLY.test(s.textContent) && !s.querySelector('img, a, br')) {
      s.remove();
    } else {
      s.replaceWith(...s.childNodes);
    }
  });
  // inline wrappers left empty after dropping spacer spans (<b> </b>)
  [...clone.querySelectorAll('b, strong, em, i, u')].reverse().forEach((s) => {
    if (NBSP_ONLY.test(s.textContent) && !s.querySelector('img, a, br')) s.remove();
  });
  clone.removeAttribute('class');
  clone.removeAttribute('style');
  clone.normalize();
  // trim leading/trailing whitespace and nbsp
  const first = clone.firstChild;
  if (first && first.nodeType === 3) first.textContent = first.textContent.replace(/^[\s ]+/, '');
  const last = clone.lastChild;
  if (last && last.nodeType === 3) last.textContent = last.textContent.replace(/[\s ]+$/, '');
  if (NBSP_ONLY.test(clone.textContent) && !clone.querySelector('img')) return null;
  return clone;
}

function bioOf(item) {
  // The modal container is the next element sibling of the tile.
  let sib = item.nextElementSibling;
  while (sib && !sib.matches('.modal-box-container, .modal-box') && !sib.matches('.people-item, .quote-item')) {
    sib = sib.nextElementSibling;
  }
  if (!sib || sib.matches('.people-item, .quote-item')) return [];
  const body = sib.querySelector('.bottom-content');
  if (!body) return [];
  const out = [];
  [...body.children].forEach((child) => {
    if (child.tagName === 'P') {
      const p = cleanBioParagraph(child);
      if (p) out.push(p);
    } else if (child.textContent.trim() || child.querySelector('img')) {
      out.push(child);
    }
  });
  return out;
}

export default function parse(element, { document }) {
  const people = [];
  let quoteRow = null;

  [...element.children].forEach((item) => {
    if (item.matches('.quote-item')) {
      const img = item.querySelector('img');
      const bq = document.createElement('blockquote');
      [...item.querySelectorAll('p')].forEach((p) => {
        if (!p.textContent.trim()) return;
        const np = document.createElement('p');
        np.innerHTML = p.innerHTML;
        bq.append(np);
      });
      if (!bq.children.length && item.textContent.trim()) {
        const np = document.createElement('p');
        np.textContent = item.textContent.trim();
        bq.append(np);
      }
      quoteRow = [img || '', bq];
      return;
    }
    if (!item.matches('.people-item')) return;

    const img = item.querySelector(':scope > img, :scope > picture, img');
    const inner = item.querySelector('.people-item-inner') || item;
    const nameEl = inner.querySelector('h1, h2, h3, h4');
    const titleEl = inner.querySelector('p');

    const text = [];
    if (nameEl) {
      const h2 = document.createElement('h2');
      h2.textContent = nameEl.textContent.trim();
      text.push(h2);
    }
    if (titleEl && titleEl.textContent.trim()) {
      const p = document.createElement('p');
      p.innerHTML = titleEl.innerHTML.trim();
      text.push(p);
    }
    text.push(...bioOf(item));
    people.push([img || '', text]);
  });

  const cells = [];
  people.forEach((row, i) => {
    cells.push(row);
    if (i === 0 && quoteRow) { cells.push(quoteRow); quoteRow = null; }
  });
  if (quoteRow) cells.push(quoteRow);

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Leadership)', cells });
  element.replaceWith(block);
}
