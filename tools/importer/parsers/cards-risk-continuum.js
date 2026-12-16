/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-risk-continuum  ->  "Cards (Risk-Continuum)"
 * Source: reducing-harm  main.main > div.risk-continuum-graph > .container
 *   .graph-desktop > svg#graph  (inline SVG, viewBox 0 0 1093.13 627.1, shown above 900px)
 *   .graph-mobile  > svg#graph  (inline SVG, viewBox 0 0 358.63 1004.5, shown at 900px and below)
 *   p.disclaimer (empty, dropped)
 * Pop-up text is NOT inside the instance: four sibling <dialog class="risk-dialog"> in main:
 *   dialog#<id>.risk-dialog > h2 + .dialog-row > img (icon) + .dialog-content > p...
 *   + button.close-dialog (runtime, dropped)
 *
 * Rows:
 *   1:   desktop chart image | mobile chart image
 *   2-5: icon | H2 + paragraph(s), in hotspot order:
 *        Smokeless, Heating, e-cigarettes, Nicotine Pouches (any other dialog follows).
 *
 * The charts are inline SVG with no hosted URL on the source. Each is serialised to an
 * <img src="data:image/svg+xml;base64,..."> so both drawings travel with the content
 * (copies saved at migration-work/images/risk-continuum-graph-{desktop,mobile}.svg).
 * If the snapshot already holds an <img> for a chart, that image is used as is.
 * The dialogs are consumed by this block and removed from the page.
 */
const HOTSPOT_ORDER = [
  'smokeless_tobacco_dialog',
  'tobacco_heating_products_dialog',
  'e-cigarettes_dialog',
  'nicotene_pouches_dialog',
];

function toBase64(str) {
  try {
    // eslint-disable-next-line no-undef
    return btoa(unescape(encodeURIComponent(str)));
  } catch (e) {
    // eslint-disable-next-line no-undef
    return Buffer.from(str, 'utf8').toString('base64');
  }
}

// The inline SVG charts have no hosted URL on the source. They were rasterised (2x PNG,
// transparent) and stored as DA media; the local preview serves the same files under
// /media-da/ (content/media-da/...). DA uploads rewrite /media-da/ to content.da.live.
const HOSTED_CHARTS = {
  desktop: '/media-da/AdobeDrago/reynoldsamerican/media/risk-continuum-desktop.png',
  mobile: '/media-da/AdobeDrago/reynoldsamerican/media/risk-continuum-mobile.png',
};

function chartImage(document, wrapper, label) {
  if (!wrapper) return '';
  const svg = wrapper.querySelector('svg');
  if (svg && HOSTED_CHARTS[label]) {
    const img = document.createElement('img');
    img.src = HOSTED_CHARTS[label];
    img.alt = '';
    return img;
  }
  if (svg) {
    const clone = svg.cloneNode(true);
    if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.removeAttribute('id');
    // drop interactive hooks; buttons are re-created by the block JS
    clone.querySelectorAll('[onclick]').forEach((n) => n.removeAttribute('onclick'));
    const img = document.createElement('img');
    img.src = `data:image/svg+xml;base64,${toBase64(clone.outerHTML)}`;
    img.alt = '';
    img.setAttribute('data-chart', label);
    return img;
  }
  const img = wrapper.querySelector('picture, img');
  if (img) {
    const i = img.tagName === 'IMG' ? img : img.querySelector('img');
    if (i && !i.hasAttribute('alt')) i.setAttribute('alt', '');
    return img;
  }
  return '';
}

/**
 * html2md turns any <img> whose src ends with ".svg" into an `:name:` icon
 * reference (expects /icons/<name>.svg in the repo, which does not exist here).
 * A query string keeps the remote SVG an image; the server ignores it.
 */
function keepSvgAsImage(img) {
  if (!img || img.tagName !== 'IMG') return img;
  const src = img.getAttribute('src') || '';
  if (/\.svg$/i.test(src)) img.setAttribute('src', `${src}?format=svg`);
  return img;
}

function dialogRow(document, dialog) {
  const icon = keepSvgAsImage(dialog.querySelector('.dialog-row img, img'));
  const text = [];
  const heading = dialog.querySelector('h1, h2, h3, h4');
  if (heading && heading.textContent.trim()) {
    const h2 = document.createElement('h2');
    h2.textContent = heading.textContent.trim();
    text.push(h2);
  }
  const content = dialog.querySelector('.dialog-content');
  if (content) {
    [...content.children].forEach((c) => {
      if (c.textContent.trim() || c.querySelector('img')) text.push(c);
    });
  }
  if (!icon && !text.length) return null;
  return [icon || '', text];
}

export default function parse(element, { document }) {
  const cells = [];

  const desktop = chartImage(document, element.querySelector('.graph-desktop'), 'desktop');
  const mobile = chartImage(document, element.querySelector('.graph-mobile'), 'mobile');
  if (desktop || mobile) cells.push([desktop, mobile]);

  // Dialogs live beside the chart (siblings in main), not inside the instance.
  const scope = element.closest('main') || document;
  let dialogs = [...scope.querySelectorAll('dialog.risk-dialog')];
  if (!dialogs.length) dialogs = [...element.querySelectorAll('dialog')];
  const rank = (d) => {
    const i = HOTSPOT_ORDER.indexOf(d.id);
    return i === -1 ? HOTSPOT_ORDER.length + dialogs.indexOf(d) : i;
  };
  dialogs.sort((a, b) => rank(a) - rank(b));
  dialogs.forEach((d) => {
    const row = dialogRow(document, d);
    if (row) cells.push(row);
  });
  dialogs.forEach((d) => { if (!element.contains(d)) d.remove(); });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Risk-Continuum)', cells });
  element.replaceWith(block);
}
