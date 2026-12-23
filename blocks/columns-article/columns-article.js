import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * columns-article: article body beside a narrow byline sidebar.
 * Row: article body (date · read time line, heading, rich text) | byline (icon/photo, name, role).
 * Extra rows are treated the same way (main | aside). A missing second cell renders the
 * body full width.
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, false, [{ width: '900' }]));
  });
}

/** "October 23, 2022 · 2 min read" -> date and read-time spans (source shows them as two items) */
function decorateMeta(meta) {
  const parts = meta.textContent.split(/\s*·\s*/).map((t) => t.trim()).filter(Boolean);
  if (parts.length !== 2 || meta.children.length) return;
  const [date, read] = parts;
  const dateEl = document.createElement('span');
  dateEl.className = 'columns-article-date';
  dateEl.textContent = date;
  const readEl = document.createElement('span');
  readEl.className = 'columns-article-read-time';
  readEl.textContent = read;
  meta.replaceChildren(dateEl, readEl);
}

/** player embed URL for a bare Vimeo / YouTube link, or null */
function embedSrc(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, '');
  if (host.endsWith('vimeo.com')) {
    const m = url.pathname.match(/(?:\/video)?\/(\d+)(?:\/([0-9a-f]+))?/);
    if (!m) return null;
    const hash = m[2] || url.searchParams.get('h');
    return `https://player.vimeo.com/video/${m[1]}${hash ? `?h=${encodeURIComponent(hash)}&` : '?'}dnt=1`;
  }
  if (host === 'youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    let id = url.searchParams.get('v');
    if (!id && host === 'youtu.be') id = url.pathname.slice(1);
    if (!id) [, id] = url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/) || [];
    return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` : null;
  }
  return null;
}

/**
 * The source article embeds its videos inline (16:9 iframe); the import keeps them as a
 * bare link in its own paragraph. Swap such a paragraph for a lazy player; the link stays
 * as-is when the URL is not a recognised video.
 */
function decorateVideos(body) {
  body.querySelectorAll('p > a[href]').forEach((a) => {
    const p = a.parentElement;
    if (p.children.length !== 1 || p.textContent.trim() !== a.textContent.trim()) return;
    if (a.textContent.trim() !== a.getAttribute('href').trim()) return;
    const src = embedSrc(a.href);
    if (!src) return;
    const wrap = document.createElement('div');
    wrap.className = 'columns-article-video';
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = a.title && a.title !== a.textContent ? a.title : 'Video player';
    iframe.loading = 'lazy';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    wrap.append(iframe);
    p.replaceWith(wrap);
  });
}

function stripBackArrows(block) {
  const section = block.closest('.section');
  if (!section) return;
  section.querySelectorAll(':scope > .default-content-wrapper > p > a:only-child').forEach((a) => {
    a.textContent = a.textContent.replace(/^\s*←\s*/, '');
  });
}

export default function decorate(block) {
  [...block.children].forEach((row) => {
    row.classList.add('columns-article-row');
    const [main, aside, ...rest] = [...row.children];
    if (main) {
      main.classList.add('columns-article-body');
      // a short first paragraph directly before the heading is the date / read-time line
      const first = main.firstElementChild;
      const second = first?.nextElementSibling;
      if (first?.tagName === 'P' && second && /^H[1-3]$/.test(second.tagName)) {
        first.classList.add('columns-article-meta');
        decorateMeta(first);
      }
    }
    if (aside && (aside.textContent.trim() || aside.querySelector('picture, img'))) {
      aside.classList.add('columns-article-byline');
      const pic = aside.querySelector('picture, img');
      const wrapper = pic?.closest('p');
      if (wrapper && wrapper.textContent.trim() === '') wrapper.classList.add('columns-article-byline-image');
    } else if (aside) {
      aside.remove();
      row.classList.add('columns-article-single');
    } else {
      row.classList.add('columns-article-single');
    }
    rest.forEach((c) => {
      main?.append(...c.childNodes);
      c.remove();
    });
    if (main) decorateVideos(main);
  });
  optimizeImages(block);
  stripBackArrows(block);
}
