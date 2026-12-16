import {
  el, rowsOf, isImageCell, mediaOf, headingOf, optimizeImages,
} from './cards-shared.js';
import buildSlider from './cards-slider.js';
import createModal from './cards-modal.js';

const READ_MORE = /^read more\s*(…|\.{3})?$/i;

/**
 * Split a slide body at its "Read more…" paragraph: the paragraph becomes a button and every
 * element after it moves into a modal (headed by a copy of the slide's heading, if any).
 */
function wireReadMore(body, modals) {
  const marker = [...body.children].find((n) => READ_MORE.test(n.textContent.trim()));
  if (!marker) return;
  const rest = [];
  let node = marker.nextElementSibling;
  while (node) {
    rest.push(node);
    node = node.nextElementSibling;
  }
  if (!rest.length) {
    marker.remove();
    return;
  }
  const heading = headingOf(body);
  const content = [];
  if (heading) content.push(el('h2', { class: 'cards-timeline-modal-title' }, heading.textContent.trim()));
  content.push(el('div', { class: 'cards-timeline-modal-text' }, ...rest));
  const modal = createModal(modals, content, {
    className: 'cards-timeline-modal',
    label: heading ? '' : 'Read more',
  });
  const label = marker.textContent.trim();
  const button = el('button', {
    type: 'button', class: 'cards-timeline-more', 'aria-haspopup': 'dialog',
  }, label);
  if (heading) button.setAttribute('aria-label', `${label} ${heading.textContent.trim()}`);
  button.addEventListener('click', modal.open);
  marker.replaceWith(el('p', { class: 'cards-timeline-more-wrap' }, button));
}

/**
 * Period heading: the source shows the years, the period label and the slider arrows in one
 * row above the slider. When the block's section opens with default content made of one or two
 * plain paragraphs (years, label) right before the block, they become that heading.
 */
function periodHeading(block) {
  const wrapper = block.closest('.cards-wrapper') || block.parentElement;
  const prev = wrapper ? wrapper.previousElementSibling : null;
  if (!prev || !prev.classList.contains('default-content-wrapper')) return null;
  const paras = [...prev.children];
  const plain = paras.length >= 1 && paras.length <= 2
    && paras.every((p) => p.tagName === 'P' && p.textContent.trim() && !p.querySelector('a, picture, img'));
  if (!plain) return null;
  const [years, label] = paras;
  years.classList.add('cards-timeline-years');
  if (label) label.classList.add('cards-timeline-label');
  const head = el('div', { class: 'cards-timeline-head' }, ...paras);
  prev.remove();
  return head;
}

/** Portrait photos get the narrow slide width (the source's "small" items). */
function markPortraits(root) {
  root.querySelectorAll('.cards-timeline-image img').forEach((img) => {
    const mark = () => {
      if (img.naturalHeight > img.naturalWidth) img.closest('li').classList.add('cards-timeline-portrait');
    };
    if (img.complete && img.naturalWidth) mark();
    else img.addEventListener('load', mark, { once: true });
  });
}

/**
 * timeline: horizontal slider of mixed slides, in row order.
 * - image | caption: image slide (a zoom button opens the image + caption in a modal)
 * - one text cell starting with a blockquote: highlight slide
 * - one text cell (heading date + paragraphs): text slide
 * In text and highlight slides, everything after a "Read more…" paragraph goes into a modal.
 */
export default function decorate(block) {
  const modals = el('div', { class: 'cards-timeline-modals' });
  const slides = [];
  rowsOf(block).forEach((cells) => {
    const filled = cells.filter((c) => c.textContent.trim() || c.querySelector('picture, img'));
    if (!filled.length) return;
    const imgCell = filled.find(isImageCell);
    const textCells = filled.filter((c) => c !== imgCell);
    const body = el('div', { class: 'cards-timeline-body' });
    textCells.forEach((c) => body.append(...c.childNodes));

    if (imgCell) {
      const media = mediaOf(imgCell);
      const figure = el('figure', { class: 'cards-timeline-figure' }, el('div', { class: 'cards-timeline-media' }, media));
      if (body.textContent.trim()) {
        body.className = 'cards-timeline-caption';
        figure.append(el('figcaption', {}, body));
      }
      const zoomContent = [el('div', { class: 'cards-timeline-zoom-media' }, media.cloneNode(true))];
      if (body.textContent.trim()) zoomContent.push(el('div', { class: 'cards-timeline-zoom-caption' }, ...[...body.childNodes].map((n) => n.cloneNode(true))));
      const modal = createModal(modals, zoomContent, { className: 'cards-timeline-zoom', label: 'Enlarged image' });
      const zoom = el('button', {
        type: 'button', class: 'cards-timeline-zoom-open', 'aria-haspopup': 'dialog', 'aria-label': 'Enlarge image',
      });
      zoom.addEventListener('click', modal.open);
      figure.querySelector('.cards-timeline-media').append(zoom);
      slides.push(el('li', { class: 'cards-timeline-slide cards-timeline-image' }, figure));
      return;
    }

    const first = body.firstElementChild;
    const kind = first && first.tagName === 'BLOCKQUOTE' ? 'highlight' : 'text';
    wireReadMore(body, modals);
    slides.push(el('li', { class: `cards-timeline-slide cards-timeline-${kind}` }, body));
  });

  if (!slides.length) {
    block.replaceChildren();
    return;
  }
  const head = periodHeading(block);
  const label = head ? [...head.children].map((p) => p.textContent.trim()).join(' ') : 'Timeline';
  const slider = buildSlider(slides, { label, step: 'slide' });
  optimizeImages(slider);
  // keep zoomed images in sync with the optimized slide images
  optimizeImages(modals, '1200');
  markPortraits(slider);
  if (head) {
    // the arrows sit at the end of the period heading
    head.append(slider.querySelector('.cards-slider-nav'));
    block.replaceChildren(head, slider, modals);
  } else {
    block.replaceChildren(slider, modals);
  }
}
