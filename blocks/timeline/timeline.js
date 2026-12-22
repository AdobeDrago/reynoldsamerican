import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * timeline: history timeline grouped into eras with dated entries.
 *
 * Authored rows, in order:
 *   - Era row: one cell starting with a heading (h1-h3), e.g. "1850 – 1918", optionally
 *     followed by a paragraph naming the era ("Growing America"). Starts a new era.
 *   - Image row: image | caption.
 *   - Entry row: one cell with a date heading (h4) and body paragraphs.
 *   - Quote row: one cell holding a blockquote.
 *   - Any item row may end with a cell reading small, medium or large (item width on desktop).
 *   - Legend row (era-legend only, before the first era): one cell holding only a link to an
 *     anchor (e.g. "Growing America" -> #growing-america). It becomes the first legend item;
 *     when no element has that id, it targets the section right below the legend.
 * Rows before the first era row form an untitled era. Images get a zoom button (modal).
 *
 * Options: `pager` (each era becomes a horizontal slider with prev/next arrows),
 * `era-legend` (jump links to every era, active one tracked on scroll; placed under the page
 * title band and kept below the header while scrolling).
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

function classifyCells(row, cells) {
  const first = cells[0];
  if (!first) return null;
  const onlyLink = first.querySelector(':scope > p > a[href^="#"], :scope > a[href^="#"]');
  if (cells.length === 1 && onlyLink && first.textContent.trim() === onlyLink.textContent.trim()) {
    return { type: 'anchor', link: onlyLink };
  }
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
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'timeline-zoom';
    zoom.setAttribute('aria-label', 'Enlarge image');
    zoom.addEventListener('click', async () => {
      const image = figure.querySelector('img');
      const url = new URL(image.currentSrc || image.src, window.location.href);
      const src = url.origin === window.location.origin
        ? `${url.pathname}?width=2000&format=webply&optimize=medium` : url.href;
      const { openMediaModal } = await import('../../scripts/media-modal.js');
      openMediaModal({ image: src, title: image.alt });
    });
    figure.append(zoom);
    return { type: 'figure', node: figure };
  }
  if (cells.length === 1 && first.querySelector(':scope > blockquote')) {
    const div = document.createElement('div');
    div.className = 'timeline-quote';
    div.append(...first.childNodes);
    return { type: 'quote', node: div };
  }
  const heading = first.querySelector(':scope > h1, :scope > h2, :scope > h3');
  if (cells.length === 1 && heading && first.firstElementChild === heading) {
    return { type: 'era', heading, cell: first };
  }
  if (!row.textContent.trim()) return null;
  const div = document.createElement('div');
  div.className = 'timeline-entry';
  cells.forEach((c) => div.append(...c.childNodes));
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

function buildLegend(anchors, eras, sections) {
  const nav = document.createElement('nav');
  nav.className = 'timeline-legend';
  nav.setAttribute('aria-label', 'Timeline eras');
  const ul = document.createElement('ul');
  const item = (text, href, className) => {
    const li = document.createElement('li');
    if (className) li.className = className;
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    li.append(a);
    ul.append(li);
    return a;
  };
  const anchorLinks = anchors.map((link) => item(link.textContent.trim(), link.getAttribute('href'), 'timeline-legend-intro'));
  const eraLinks = eras.map((e, i) => item(
    e.label?.textContent.trim() || e.heading?.textContent.trim() || `Era ${i + 1}`,
    `#${sections[i].id}`,
  ));
  nav.append(ul);
  const links = [...anchorLinks, ...eraLinks];
  const targets = () => links.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const n = targets().indexOf(entry.target);
        if (n < 0) return;
        links.forEach((a, m) => {
          if (m === n) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    // anchor targets outside the block may only exist once the legend is placed
    requestAnimationFrame(() => targets().forEach((t) => t && io.observe(t)));
  }
  return nav;
}

/* era-legend: put the legend under the page title band (first section, holding the h1) so it
   stays below the sticky header while the whole page scrolls; elsewhere it stays in the block */
function placeLegend(block, nav, anchors) {
  const main = block.closest('main');
  const first = main?.querySelector(':scope > .section');
  if (!first || !first.querySelector('h1') || first.contains(block)) return false;
  const bar = document.createElement('div');
  bar.className = 'timeline-legend-bar';
  bar.append(nav);
  first.after(bar);
  const below = bar.nextElementSibling;
  anchors.forEach((link) => {
    const id = link.getAttribute('href').slice(1);
    if (id && !document.getElementById(id) && below) below.id = id;
  });
  const header = document.querySelector('body > header');
  const setTop = () => document.documentElement.style.setProperty('--timeline-legend-top', `${header ? header.offsetHeight : 0}px`);
  setTop();
  if (header && 'ResizeObserver' in window) new ResizeObserver(setTop).observe(header);
  return true;
}

export default function decorate(block) {
  instance += 1;
  const pager = block.classList.contains('pager');
  const legend = block.classList.contains('era-legend');
  const eras = [];
  const anchors = [];
  let era = null;

  [...block.children].forEach((row) => {
    const parsed = classify(row);
    if (!parsed) return;
    if (parsed.type === 'anchor') {
      if (!era) anchors.push(parsed.link);
      return;
    }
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
    section.id = e.heading?.id ? `era-${e.heading.id}` : `timeline-${instance}-era-${i + 1}`;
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
  if (legend && eras.length) {
    const nav = buildLegend(anchors, eras, sections);
    if (!placeLegend(block, nav, anchors)) block.prepend(nav);
  }
  optimize(block);
}
