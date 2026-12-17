/* eslint-disable */
/* global WebImporter */
/**
 * embed-video parser.
 * Source: figure.wp-block-video > video[src] (or <source>), or an iframe embed
 * (YouTube / Vimeo). Optional poster image and figcaption.
 * Rows: [poster image + video link] then optional [caption].
 */
export default function parse(element, { document, url, params }) {
  const video = element.querySelector('video');
  const iframe = element.querySelector('iframe[src], iframe[data-src]');

  let href = '';
  let poster = null;
  if (video) {
    const source = video.querySelector('source[src]');
    href = video.getAttribute('src') || (source && source.getAttribute('src')) || '';
    const posterUrl = video.getAttribute('poster');
    if (posterUrl) {
      poster = document.createElement('img');
      poster.src = posterUrl;
      poster.alt = '';
    }
  } else if (iframe) {
    href = iframe.getAttribute('src') || iframe.getAttribute('data-src') || '';
  } else {
    const a = element.querySelector('a[href*="vimeo"], a[href*="youtu"], a[href$=".mp4"]');
    if (a) href = a.getAttribute('href');
  }
  if (!poster) {
    const img = element.querySelector('img');
    if (img) poster = img;
  }

  const cells = [];
  const first = [];
  if (poster) first.push(poster);
  if (href) {
    // A relative source path (e.g. /wp-content/uploads/...mp4) must point at the source site:
    // the video file is not migrated with the page.
    try {
      const base = (params && params.originalURL) || url;
      if (base && !/^(https?:)?\/\//i.test(href)) href = new URL(href, base).href;
    } catch (e) { /* keep as authored */ }
    const a = document.createElement('a');
    a.href = href;
    a.textContent = href;
    const p = document.createElement('p');
    p.append(a);
    first.push(p);
  }
  cells.push([first]);

  const caption = element.querySelector('figcaption');
  if (caption && caption.textContent.trim()) {
    const p = document.createElement('p');
    p.append(...caption.childNodes);
    cells.push([p]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'embed-video', cells });
  element.replaceWith(block);
}
