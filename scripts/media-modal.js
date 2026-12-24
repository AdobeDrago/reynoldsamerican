import { loadCSS } from './aem.js';

/** Vimeo / YouTube link to an embeddable player URL, or null. */
export function videoEmbedUrl(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch {
    return null;
  }
  const host = url.hostname;
  if (/(^|\.)vimeo\.com$/.test(host)) {
    const m = url.pathname.match(/(?:\/video)?\/(\d+)(?:\/([0-9a-f]+))?/);
    if (!m) return null;
    const hash = m[2] || url.searchParams.get('h');
    return `https://player.vimeo.com/video/${m[1]}?${hash ? `h=${hash}&` : ''}dnt=1&autoplay=1`;
  }
  if (host === 'youtu.be' || /(^|\.)youtube\.com$/.test(host)) {
    const id = url.searchParams.get('v') || (host === 'youtu.be' ? url.pathname.slice(1) : url.pathname.split('/').pop());
    return id ? `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&autoplay=1` : null;
  }
  return null;
}

let dialog;
let styles;

function getDialog() {
  if (dialog) return dialog;
  dialog = document.createElement('dialog');
  dialog.className = 'media-modal';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'media-modal-close';
  close.setAttribute('aria-label', 'Close');
  const body = document.createElement('div');
  body.className = 'media-modal-body';
  dialog.append(close, body);
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    body.replaceChildren();
    document.body.classList.remove('media-modal-open');
  });
  document.body.append(dialog);
  return dialog;
}

/**
 * Opens a video (Vimeo/YouTube link), an image (URL, picture or img) or text (an element whose
 * content is shown in a white panel) in a modal. `title` names the dialog for screen readers.
 */
export async function openMediaModal({
  video, image, text, title = '',
}) {
  // styles first, so the first open never shows an unstyled dialog
  styles = styles || loadCSS(`${window.hlx.codeBasePath}/styles/media-modal.css`);
  await styles;
  const modal = getDialog();
  const body = modal.querySelector('.media-modal-body');
  modal.classList.toggle('media-modal-text-dialog', Boolean(text));
  if (title) modal.setAttribute('aria-label', title);
  else modal.removeAttribute('aria-label');
  const src = video && videoEmbedUrl(video);
  if (text) {
    body.className = 'media-modal-body media-modal-text';
    body.replaceChildren(...text.childNodes);
  } else if (src) {
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = title || 'Video player';
    iframe.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
    iframe.allowFullscreen = true;
    body.className = 'media-modal-body media-modal-video';
    body.replaceChildren(iframe);
  } else if (image) {
    const img = document.createElement('img');
    if (typeof image === 'string') {
      img.src = image;
      img.alt = title;
    } else {
      const source = image.tagName === 'IMG' ? image : image.querySelector('img');
      img.src = source.currentSrc || source.src;
      img.alt = source.alt || title;
    }
    body.className = 'media-modal-body media-modal-image';
    body.replaceChildren(img);
  } else if (video) {
    window.open(video, '_blank', 'noopener');
    return;
  }
  document.body.classList.add('media-modal-open');
  modal.showModal();
}
