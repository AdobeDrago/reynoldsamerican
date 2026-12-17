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
 * Rows before the first era row form an untitled era.
 *
 * Options: `pager` (each era becomes a horizontal slider with prev/next and dots),
 * `era-legend` (jump links to every era, active one tracked on scroll).
 */
let instance = 0;

function optimize(scope) {
  scope.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]));
  });
}

function classify(row) {
  const cells = [...row.children];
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
  const dots = document.createElement('div');
  dots.className = 'timeline-dots';
  let index = 0;
  const offset = (n) => items[n].offsetLeft - items[0].offsetLeft;
  const mark = () => {
    [...dots.children].forEach((d, n) => {
      if (n === index) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    prev.disabled = index === 0;
    next.disabled = index === items.length - 1;
  };
  const go = (i) => {
    index = Math.max(0, Math.min(items.length - 1, i));
    track.scrollTo({ left: offset(index), behavior: 'smooth' });
    mark();
  };
  items.forEach((_, n) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to item ${n + 1}`);
    dot.addEventListener('click', () => go(n));
    dots.append(dot);
  });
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
  controls.append(prev, dots, next);
  return controls;
}

function buildLegend(eras, sections) {
  const nav = document.createElement('nav');
  nav.className = 'timeline-legend';
  nav.setAttribute('aria-label', 'Timeline eras');
  const ul = document.createElement('ul');
  const links = eras.map((e, i) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = `#${sections[i].id}`;
    a.textContent = e.label?.textContent.trim() || e.heading?.textContent.trim() || `Era ${i + 1}`;
    li.append(a);
    ul.append(li);
    return a;
  });
  nav.append(ul);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const n = sections.indexOf(entry.target);
        links.forEach((a, m) => {
          if (m === n) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => io.observe(s));
  }
  return nav;
}

export default function decorate(block) {
  instance += 1;
  const pager = block.classList.contains('pager');
  const legend = block.classList.contains('era-legend');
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
      era.items.push(parsed.node);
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
    const lis = e.items.map((node) => {
      const li = document.createElement('li');
      li.className = 'timeline-item';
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

  const children = legend && eras.length ? [buildLegend(eras, sections), ...sections] : sections;
  block.replaceChildren(...children);
  optimize(block);
}
