import { createOptimizedPicture } from '../../scripts/aem.js';

/**
 * hero-banner: a page-opening banner with a background image (or video) and overlaid content.
 *
 * Authored rows (all optional, order free):
 *   - media row: background picture; with `logo`, a second picture is the centred logo;
 *     with `video-background`, a link to an .mp4/.webm file (the picture becomes its poster)
 *   - content row: heading, text and CTA link(s)
 *
 * Options: logo, centred, quote (no image, quote + attribution), short-centred,
 * video-background. Unknown classes are ignored.
 * @param {Element} block
 */

const VIDEO_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

function isVideoLink(a) {
  return VIDEO_RE.test(a.getAttribute('href') || '');
}

function optimize(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    img.closest('picture').replaceWith(createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]));
  });
}

function buildVideo(href, poster) {
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('aria-hidden', 'true');
  video.preload = 'metadata';
  const posterImg = poster?.querySelector('img');
  if (posterImg) video.poster = posterImg.currentSrc || posterImg.src;
  const source = document.createElement('source');
  source.src = href;
  const ext = (new URL(href, window.location.href).pathname.match(/\.(\w+)$/) || [])[1];
  if (ext && ext.toLowerCase() !== 'mov') source.type = `video/${ext.toLowerCase() === 'm4v' ? 'mp4' : ext.toLowerCase()}`;
  video.append(source);
  return video;
}

function setupVideo(media, href, poster) {
  const video = buildVideo(href, poster);
  media.append(video);

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'hero-banner-video-toggle';
  const setState = (playing) => {
    toggle.setAttribute('aria-label', playing ? 'Pause background video' : 'Play background video');
    toggle.dataset.state = playing ? 'playing' : 'paused';
  };
  toggle.addEventListener('click', () => {
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  });
  video.addEventListener('play', () => setState(true));
  video.addEventListener('pause', () => setState(false));
  setState(false);
  media.append(toggle);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduce.matches) {
    video.autoplay = true;
    video.play().catch(() => {});
  }
}

export default function decorate(block) {
  const cl = block.classList;
  const isVideo = cl.contains('video-background');
  const isLogo = cl.contains('logo');

  const pictures = [];
  let videoHref = null;
  const contentNodes = [];

  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      [...cell.children].forEach((node) => {
        const link = node.matches('a') ? node : node.querySelector(':scope > a, :scope > * > a');
        if (link && isVideoLink(link) && node.textContent.trim() === link.textContent.trim()) {
          if (!videoHref) videoHref = link.href;
          return;
        }
        const pic = node.matches('picture') ? node : node.querySelector('picture');
        if (pic && !node.textContent.trim()) {
          pictures.push(pic);
          return;
        }
        contentNodes.push(node);
      });
    });
  });

  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  let logo = null;
  let background = pictures[0] || null;
  if (isLogo && pictures.length > 1) {
    [background, logo] = pictures;
  } else if (isLogo && pictures.length === 1 && !isVideo) {
    // a lone logo image: keep it as the background art, shown whole
    block.classList.add('hero-banner-logo-only');
  }

  if (isVideo && videoHref) {
    setupVideo(media, videoHref, background);
  } else if (background) {
    media.append(background);
  }

  const content = document.createElement('div');
  content.className = 'hero-banner-content';
  if (logo) {
    const logoWrap = document.createElement('div');
    logoWrap.className = 'hero-banner-logo';
    logoWrap.append(logo);
    content.append(logoWrap);
  }
  content.append(...contentNodes);

  if (cl.contains('quote')) {
    const paras = [...content.querySelectorAll(':scope > p')];
    if (paras.length && !content.querySelector('blockquote')) {
      const quote = document.createElement('blockquote');
      quote.className = 'hero-banner-quote';
      const attribution = paras.length > 1 ? paras.pop() : null;
      paras[0].before(quote);
      quote.append(...paras);
      if (attribution) {
        attribution.classList.add('hero-banner-attribution');
        quote.after(attribution);
      }
    }
  }

  const children = [];
  if (media.children.length) {
    children.push(media);
    block.classList.add('hero-banner-has-media');
  }
  if (content.childNodes.length) children.push(content);
  block.replaceChildren(...children);
  optimize(block);
}
