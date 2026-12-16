import {
  el, rowsOf, mediaOf, headingOf, optimizeImages,
} from './cards-shared.js';
import createModal from './cards-modal.js';

/**
 * Hotspot boxes (left, top, width, height as percent of the chart image box) recorded from the
 * source chart's clickable groups, in item order (rows 2-5). Desktop: horizontal chart, one
 * circle per marker (the marker's hover halo, r 27.69 in the 1093.13x627.1 viewBox). Mobile:
 * vertical chart (below 901px), the marker plus its "Read more" label (358.63x1004.5 viewBox).
 */
const HOTSPOTS = [
  { desktop: [46.46, 45.94, 5.066, 8.831], mobile: [6.92, 46.22, 36.84, 3.484] },
  { desktop: [57.53, 54.80, 5.066, 8.831], mobile: [6.92, 59.26, 36.84, 3.484] },
  { desktop: [68.62, 59.95, 5.066, 8.831], mobile: [6.92, 70.41, 36.84, 3.484] },
  { desktop: [79.70, 59.95, 5.066, 8.831], mobile: [6.92, 83.35, 36.84, 3.484] },
];

function hotspotButton(title, [left, top, width, height], open) {
  const button = el('button', {
    type: 'button',
    class: 'cards-risk-hotspot',
    'aria-haspopup': 'dialog',
    'aria-label': title ? `Learn more: ${title}` : 'Learn more',
    style: `left: ${left}%; top: ${top}%; width: ${width}%; height: ${height}%;`,
  });
  button.addEventListener('click', open);
  return button;
}

/**
 * risk-continuum: chart with hotspot buttons that open pop-ups.
 * Row 1: desktop chart image | mobile chart image (one image is used for both).
 * Rows 2+: pop-up items: icon | heading + text (the pop-up shows the heading, then icon | text).
 * The first four items get buttons over the chart at
 * the recorded hotspot positions; further items (or all items when there is no chart) are listed
 * as buttons under the chart.
 */
export default function decorate(block) {
  const rows = rowsOf(block);
  const modals = el('div', { class: 'cards-risk-modals' });
  let chartRow = [];
  if (rows.length && rows[0].some((c) => c.querySelector('picture, img')) && !rows[0].some((c) => headingOf(c))) {
    chartRow = rows.shift();
  }
  const images = chartRow.flatMap((c) => [...c.querySelectorAll('picture, img:not(picture img)')]);
  const [desktopImg, mobileImg] = images;

  const items = rows.map((cells) => {
    const all = el('div', {}, ...cells);
    const heading = headingOf(all);
    const media = mediaOf(all);
    if (!heading && !all.textContent.trim()) return null;
    if (media) {
      const wrap = media.closest('p');
      (wrap && !wrap.textContent.trim() ? wrap : media).remove();
    }
    // source pop-up: heading on top, then a row of icon | text
    if (heading) heading.remove();
    const row = el('div', { class: 'cards-risk-row' });
    if (media) row.append(el('div', { class: 'cards-risk-icon' }, media));
    row.append(el('div', { class: 'cards-risk-text' }, ...all.childNodes));
    const title = heading ? heading.textContent.trim() : '';
    const modal = createModal(modals, [heading, row], { className: 'cards-risk-modal', label: title || 'Details' });
    // the source close button is a text "×" glyph
    const close = modal.dialog.querySelector('.cards-modal-close');
    if (close) close.textContent = '\u00d7';
    return { title, open: modal.open };
  }).filter(Boolean);

  const children = [];
  const chart = (img, key) => {
    const wrap = el('div', { class: `cards-risk-chart cards-risk-chart-${key}` }, img);
    items.slice(0, HOTSPOTS.length).forEach((item, i) => {
      wrap.append(hotspotButton(item.title, HOTSPOTS[i][key], item.open));
    });
    return wrap;
  };
  if (desktopImg) {
    const desktop = chart(desktopImg, 'desktop');
    const mobile = chart(mobileImg || desktopImg.cloneNode(true), 'mobile');
    children.push(el('div', { class: 'cards-risk-charts' }, desktop, mobile));
  }
  const overflow = desktopImg ? items.slice(HOTSPOTS.length) : items;
  if (overflow.length) {
    const list = el('ul', { class: 'cards-risk-list' });
    overflow.forEach((item) => {
      const button = el('button', { type: 'button', class: 'cards-risk-list-open', 'aria-haspopup': 'dialog' }, item.title || 'Learn more');
      button.addEventListener('click', item.open);
      list.append(el('li', {}, button));
    });
    children.push(el('div', { class: 'cards-risk-more' }, list));
  }
  optimizeImages(modals, '200');
  block.replaceChildren(...children, modals);
}
