/**
 * embed-video: a responsive, lazy-loaded video player.
 *
 * Authored: one row. The cell holds a link to the video (YouTube, Vimeo or a direct
 * .mp4/.webm/.mov file) and, optionally, a poster image. A second row may hold a caption.
 * With a poster the player loads on click; without one it loads when scrolled into view.
 * @param {Element} block
 */

function parseVideo(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'youtu.be' || host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
    let id = url.searchParams.get('v');
    if (!id && host === 'youtu.be') id = url.pathname.slice(1);
    if (!id) {
      const m = url.pathname.match(/\/(?:embed|shorts|live)\/([^/?]+)/);
      if (m) [, id] = m;
    }
    return id ? { type: 'youtube', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0` } : null;
  }
  if (host.endsWith('vimeo.com')) {
    const m = url.pathname.match(/(?:\/video)?\/(\d+)(?:\/([0-9a-f]+))?/);
    if (!m) return null;
    const hash = m[2] || url.searchParams.get('h');
    return { type: 'vimeo', src: `https://player.vimeo.com/video/${m[1]}${hash ? `?h=${hash}&` : '?'}dnt=1` };
  }
  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) {
    return { type: 'file', src: url.href };
  }
  return null;
}

function buildPlayer(video, title, autoplay) {
  if (video.type === 'file') {
    const el = document.createElement('video');
    el.src = video.src;
    el.controls = true;
    el.playsInline = true;
    el.preload = 'metadata';
    if (title) el.setAttribute('aria-label', title);
    if (autoplay) {
      el.autoplay = true;
      el.play?.().catch(() => {});
    }
    return el;
  }
  const iframe = document.createElement('iframe');
  const sep = video.src.includes('?') ? '&' : '?';
  iframe.src = autoplay ? `${video.src}${sep}autoplay=1` : video.src;
  iframe.title = title || 'Video player';
  iframe.loading = 'lazy';
  iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
  iframe.allowFullscreen = true;
  return iframe;
}

export default function decorate(block) {
  const rows = [...block.children];
  const mainRow = rows.find((r) => r.querySelector('a[href]')) || rows[0];
  if (!mainRow) return;
  const link = mainRow.querySelector('a[href]');
  const video = link ? parseVideo(link.getAttribute('href')) : null;
  const poster = mainRow.querySelector('picture');
  const title = link && link.textContent.trim() !== link.getAttribute('href') ? link.textContent.trim() : '';
  const captionRow = rows.find((r) => r !== mainRow && r.textContent.trim());
  // hosted players (YouTube/Vimeo) sit in a content column rather than a full-bleed band
  if (video && video.type !== 'file') block.classList.add('embed-video-embed');

  const frame = document.createElement('div');
  frame.className = 'embed-video-frame';

  if (!video) {
    // unknown source: keep the authored link so content is not lost
    if (link) frame.append(link);
  } else if (poster) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'embed-video-poster';
    button.setAttribute('aria-label', title ? `Play video: ${title}` : 'Play video');
    button.append(poster);
    const icon = document.createElement('span');
    icon.className = 'embed-video-play';
    icon.setAttribute('aria-hidden', 'true');
    button.append(icon);
    button.addEventListener('click', () => {
      button.replaceWith(buildPlayer(video, title, true));
    }, { once: true });
    frame.append(button);
  } else {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        frame.append(buildPlayer(video, title, false));
      }
    }, { rootMargin: '200px' });
    observer.observe(frame);
  }

  const children = [frame];
  if (captionRow) {
    const caption = document.createElement('div');
    caption.className = 'embed-video-caption';
    [...captionRow.children].forEach((cell) => caption.append(...cell.childNodes));
    children.push(caption);
  }
  block.replaceChildren(...children);
}
