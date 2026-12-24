import { createOptimizedPicture, toClassName } from '../../scripts/aem.js';

/**
 * timeline: history timeline grouped into eras with dated entries.
 *
 * Authored rows, in order:
 *   - Era row: one cell starting with a heading (h1-h3), e.g. "1850 – 1918", optionally
 *     followed by a paragraph naming the era ("Growing America"). Starts a new era.
 *   - Image row: image | caption.
 *   - Entry row: one cell with a date heading (h4) and body paragraphs.
 *   - Quote row: one cell holding a blockquote.
 *   - Entry and quote rows can have a second cell with the full text: it adds a "Read more…"
 *     button that shows that text in a dialog.
 *   - Any item row may end with a cell reading small, medium or large (item width on desktop);
 *     such a cell is always read as the size, never as a caption.
 * Rows before the first era row form an untitled era. Each era gets an id from its name
 * ("Growth, Expansion & Progression" -> #growth-expansion-progression), so the era-legend block
 * can link to it. Images get a zoom button (modal).
 *
 * Option: `pager` (each era becomes a horizontal slider with prev/next arrows).
 */
let instance = 0;

function optimize(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

const SIZES = ['small', 'medium', 'large'];

/**
 * Optional "Read more…" for an entry or quote: the row's second cell holds the full text, kept
 * in the page (hidden) and shown in a dialog, as on the source timeline.
 * @param {Element} item the entry or quote element the button is added to
 * @param {Element} cell the authored full-text cell
 * @param {string} title dialog name (the entry's date), empty for quotes
 */
function addReadMore(item, cell, title) {
  if (!cell || !cell.textContent.trim()) return;
  const full = document.createElement('div');
  full.className = 'timeline-more';
  full.hidden = true;
  full.append(...cell.childNodes);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'timeline-read-more';
  button.textContent = 'Read more…';
  button.setAttribute('aria-haspopup', 'dialog');
  if (title) button.setAttribute('aria-label', `Read more about ${title}`);
  button.addEventListener('click', async () => {
    const { openMediaModal } = await import('../../scripts/media-modal.js');
    const content = document.createElement('div');
    content.append(...[...full.childNodes].map((n) => n.cloneNode(true)));
    openMediaModal({ text: content, title: title || 'Read more' });
  });
  item.append(button, full);
}

function classifyCells(row, cells) {
  const first = cells[0];
  if (!first) return null;
  const img = row.querySelector('picture, img');
  if (img) {
    const figure = document.createElement('figure');
    figure.className = 'timeline-figure';
    figure.append(img.closest('picture') || img);
    const captionCell = cells.slice(1).find((c) => c.textContent.trim())
      || (first.textContent.trim() ? first : null);
    if (captionCell) {
      const caption = document.createElement('figcaption');
      caption.append(...captionCell.childNodes);
      figure.append(caption);
    }
    const description = (figure.querySelector('img')?.alt
      || figure.querySelector('figcaption')?.textContent || '').replace(/\s+/g, ' ').trim();
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'timeline-zoom';
    zoom.setAttribute('aria-label', description ? `Enlarge image: ${description}` : 'Enlarge image');
    zoom.addEventListener('click', async () => {
      const image = figure.querySelector('img');
      const url = new URL(image.currentSrc || image.src, window.location.href);
      const src = url.origin === window.location.origin
        ? `${url.pathname}?width=2000&format=webply&optimize=medium` : url.href;
      const { openMediaModal } = await import('../../scripts/media-modal.js');
      openMediaModal({ image: src, title: description });
    });
    figure.append(zoom);
    return { type: 'figure', node: figure };
  }
  if (cells.length <= 2 && first.querySelector(':scope > blockquote')) {
    const div = document.createElement('div');
    div.className = 'timeline-quote';
    div.append(...first.childNodes);
    addReadMore(div, cells[1], '');
    return { type: 'quote', node: div };
  }
  const heading = first.querySelector(':scope > h1, :scope > h2, :scope > h3');
  if (cells.length === 1 && heading && first.firstElementChild === heading) {
    return { type: 'era', heading, cell: first };
  }
  if (!row.textContent.trim()) return null;
  const div = document.createElement('div');
  div.className = 'timeline-entry';
  div.append(...first.childNodes);
  // entry | full text: the second cell is the "Read more…" text; any further cells are kept
  const [, full, ...rest] = cells;
  rest.forEach((c) => div.append(...c.childNodes));
  const date = div.querySelector('h4, h5, h6')?.textContent.replace(/\s+/g, ' ').trim() || '';
  addReadMore(div, full, date);
  return { type: 'entry', node: div };
}

function classify(row) {
  let cells = [...row.children];
  let size = null;
  const last = cells[cells.length - 1];
  if (cells.length > 1 && SIZES.includes(last.textContent.trim().toLowerCase())) {
    size = last.textContent.trim().toLowerCase();
    last.remove();
    cells = cells.slice(0, -1);
  }
  const parsed = classifyCells(row, cells);
  if (parsed && size) parsed.size = size;
  return parsed;
}

function buildPager(track, items, label) {
  const controls = document.createElement('div');
  controls.className = 'timeline-pager';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'timeline-prev';
  prev.setAttribute('aria-label', `Previous ${label} item`);
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'timeline-next';
  next.setAttribute('aria-label', `Next ${label} item`);
  let index = 0;
  const offset = (n) => items[n].offsetLeft - items[0].offsetLeft;
  const mark = () => {
    prev.disabled = index === 0;
    next.disabled = index === items.length - 1;
  };
  const go = (i) => {
    index = Math.max(0, Math.min(items.length - 1, i));
    track.scrollTo({ left: offset(index), behavior: 'smooth' });
    mark();
  };
  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => go(index + 1));
  track.addEventListener('scroll', () => {
    const left = track.scrollLeft;
    let best = 0;
    items.forEach((_, n) => {
      if (Math.abs(offset(n) - left) < Math.abs(offset(best) - left)) best = n;
    });
    if (best !== index) {
      index = best;
      mark();
    }
  }, { passive: true });
  mark();
  controls.append(prev, next);
  return controls;
}

export default function decorate(block) {
  instance += 1;
  const pager = block.classList.contains('pager');
  const eras = [];
  let era = null;

  [...block.children].forEach((row) => {
    const parsed = classify(row);
    if (!parsed) return;
    if (parsed.type === 'era' || !era) {
      era = { heading: null, label: null, items: [] };
      eras.push(era);
    }
    if (parsed.type === 'era') {
      era.heading = parsed.heading;
      const rest = [...parsed.cell.children].filter((c) => c !== parsed.heading);
      if (rest.length) {
        era.label = document.createElement('div');
        era.label.className = 'timeline-era-label';
        era.label.append(...rest);
      }
    } else {
      era.items.push(parsed);
    }
  });

  const sections = eras.map((e, i) => {
    const section = document.createElement('section');
    section.className = 'timeline-era';
    const name = toClassName(e.label?.textContent || '');
    section.id = (name && !document.getElementById(name) && name)
      || (e.heading?.id ? `era-${e.heading.id}` : `timeline-${instance}-era-${i + 1}`);
    if (e.heading) {
      const header = document.createElement('div');
      header.className = 'timeline-era-header';
      header.append(e.heading);
      if (e.label) header.append(e.label);
      section.append(header);
    }
    const track = document.createElement('ol');
    track.className = 'timeline-track';
    const lis = e.items.map(({ node, size }) => {
      const li = document.createElement('li');
      li.className = size ? `timeline-item timeline-item-${size}` : 'timeline-item';
      li.append(node);
      return li;
    });
    track.append(...lis);
    section.append(track);
    if (pager && lis.length > 1) {
      section.append(buildPager(track, lis, e.heading?.textContent.trim() || 'timeline'));
    }
    return section;
  });

  block.replaceChildren(...sections);
  optimize(block);
}
