/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-social  ->  "Cards (Social)"
 * Source: media-center  main.main > section.general-content.bg-white .inner > div
 *   a[href] > img (50x50 SVG icon, alt names the network)  x5
 * Row per icon: one link around the icon image.
 *
 * html2md turns an <img> whose src ends with ".svg" into an `:name:` icon reference
 * (expects /icons/<name>.svg in the repo, which does not exist here). A query string
 * keeps the remote SVG a real image; the server ignores it.
 */
function keepSvgAsImage(img) {
  const src = img.getAttribute('src') || '';
  if (/\.svg$/i.test(src)) img.setAttribute('src', `${src}?format=svg`);
  return img;
}

export default function parse(element, { document }) {
  const cells = [];

  element.querySelectorAll('a[href]').forEach((link) => {
    const img = link.querySelector('img');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    if (img) {
      const i = document.createElement('img');
      i.src = img.getAttribute('src');
      i.alt = (img.getAttribute('alt') || '').trim();
      keepSvgAsImage(i);
      a.append(i);
    } else if (link.textContent.trim()) {
      a.textContent = link.textContent.trim();
    } else {
      return;
    }
    cells.push([a]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Social)', cells });
  element.replaceWith(block);
}
