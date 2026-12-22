/* eslint-disable */
/* global WebImporter */
/**
 * timeline parser (Our History page).
 *
 * Source timeline content: div.anniversary__period#<era> (one per era) >
 *   .anniversary__period-top: .years ("1850 – 1918") + .label (era name) + slider controls
 *   .anniversary__period-bottom: tiny-slider track of .item elements:
 *     .item--type-standard with .item__media  -> figure img[data-src] + figcaption
 *     .item--type-standard with .item__content -> p.item__title (date) + .item__text
 *     .item--type-quote                        -> .item__text paragraphs (pull quote)
 *   Cloned slides (.tns-slide-cloned / .slick-cloned) are skipped.
 *
 * Rows (block contract): era row [h3 years + p name]; image row [img | caption];
 * entry row [h4 date + body]; quote row [blockquote]. Rows keep their natural cell
 * count - the block treats one-cell rows as era/entry/quote rows. An item whose source width
 * (.item--size-small|medium|large) differs from the block default (images and entries medium,
 * quotes large) gets a last cell with that size.
 * Legend rows: subnav links that point outside the eras (e.g. "Growing America" ->
 * #growing-america, the intro) become link-only rows before the first era.
 *
 * Instances:
 *  - div.anniversary__subnav (era legend links)  -> the whole timeline is built from
 *    every .anniversary__period on the page, as 'timeline (era-legend, pager)' (the
 *    source has a jump-link legend and per-era sliders); the consumed period markup is
 *    removed so it is not imported a second time as default content.
 *  - .slick-dots / nav-only element (pager)      -> builds the timeline the same way if
 *    the periods are still on the page; otherwise it is slider chrome and is removed.
 *  - div.anniversary__period itself              -> a timeline of that era only.
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function imgFrom(item, document) {
  const src = item.querySelector('img');
  if (!src) return null;
  const real = src.getAttribute('data-src') || src.getAttribute('data-lazy-src') || src.getAttribute('src');
  if (!real || /^data:/.test(real)) return null;
  const img = document.createElement('img');
  img.src = real;
  img.alt = src.getAttribute('alt') || '';
  return img;
}

function captionFrom(fig, document) {
  const cap = fig && fig.querySelector('figcaption');
  if (!cap || !clean(cap.textContent)) return '';
  const p = document.createElement('p');
  // captions carry literal "</br>" text and raw newlines for line breaks
  const parts = cap.textContent.split(/<\/?br\s*\/?>|\n/i).map(clean).filter(Boolean);
  parts.forEach((t, i) => {
    if (i) p.append(document.createElement('br'));
    p.append(t);
  });
  return p;
}

function bodyParts(textEl) {
  if (!textEl) return [];
  return [...textEl.children].filter((c) => clean(c.textContent) || c.querySelector('img'));
}

function periodRows(period, document) {
  const rows = [];
  const years = period.querySelector('.anniversary__period-top .years, .years');
  const label = period.querySelector('.anniversary__period-top .label, .label');
  if (years && clean(years.textContent)) {
    const h3 = document.createElement('h3');
    h3.textContent = clean(years.textContent);
    const era = [h3];
    if (label && clean(label.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(label.textContent);
      era.push(p);
    }
    rows.push([era]);
  }

  const items = [...period.querySelectorAll('.item')]
    .filter((it) => !it.closest('.tns-slide-cloned, .slick-cloned'))
    .filter((it) => !it.parentElement.closest('.item'));

  items.forEach((item) => {
    const type = item.querySelector('[class*="item--type-"]') || item;
    const isQuote = /item--type-quote/.test(type.className);
    const sizeMatch = item.className.match(/item--size-(small|medium|large)/);
    const size = sizeMatch ? sizeMatch[1] : null;
    const sized = (row, byDefault) => (size && size !== byDefault ? [...row, size] : row);
    const media = item.querySelector('.item__media');
    if (media) {
      const img = imgFrom(media, document);
      if (img) {
        const cap = captionFrom(media.querySelector('figure') || media, document);
        rows.push(sized(cap ? [img, cap] : [img], 'medium'));
      }
      return;
    }
    const text = item.querySelector('.item__text');
    if (isQuote) {
      const parts = bodyParts(text);
      if (!parts.length) return;
      const bq = document.createElement('blockquote');
      bq.append(...parts);
      rows.push(sized([bq], 'large'));
      return;
    }
    const titleEl = item.querySelector('.item__title');
    const parts = bodyParts(text);
    if (!(titleEl && clean(titleEl.textContent)) && !parts.length) return;
    const entry = [];
    if (titleEl && clean(titleEl.textContent)) {
      const h4 = document.createElement('h4');
      h4.textContent = clean(titleEl.textContent);
      entry.push(h4);
    }
    entry.push(...parts);
    rows.push(sized([entry], 'medium'));
  });
  return rows;
}

export default function parse(element, { document }) {
  let periods;
  let name = 'timeline';
  let consumeOthers = false;

  if (element.matches('.anniversary__period') || element.querySelector('.anniversary__period')) {
    periods = element.matches('.anniversary__period') ? [element] : [...element.querySelectorAll('.anniversary__period')];
  } else {
    // legend / pager chrome: build the timeline from the eras on the page
    periods = [...document.querySelectorAll('.anniversary__period')];
    consumeOthers = true;
    if (element.matches('.anniversary__subnav') || element.querySelector('.anniversary__period-list')) {
      name = 'timeline (era-legend, pager)';
    } else {
      name = 'timeline (pager)';
    }
  }

  const cells = [];
  if (name.includes('era-legend')) {
    const eraIds = periods.map((p) => p.id).filter(Boolean);
    element.querySelectorAll('a[href^="#"]').forEach((a) => {
      const id = a.getAttribute('href').slice(1);
      if (!id || eraIds.includes(id) || !clean(a.textContent)) return;
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.href = `#${id}`;
      link.textContent = clean(a.textContent);
      p.append(link);
      cells.push([p]);
    });
  }
  periods.forEach((p) => cells.push(...periodRows(p, document)));

  if (!cells.length) {
    // nothing left to build (eras already imported by the legend instance): this is
    // only slider navigation chrome
    element.remove();
    return;
  }

  if (consumeOthers) periods.forEach((p) => { if (!p.contains(element)) p.remove(); });

  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
