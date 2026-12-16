const VIMEO_RE = /^https?:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/i;

/**
 * Returns the Vimeo embed URL for a link href, or null when it is not a Vimeo link.
 * @param {string} href
 * @returns {string|null}
 */
function getVimeoEmbedUrl(href) {
  const match = (href || '').match(VIMEO_RE);
  if (!match) return null;
  const url = new URL(`https://player.vimeo.com/video/${match[1]}`);
  try {
    const source = new URL(href);
    source.searchParams.forEach((value, key) => {
      if (key !== 'autoplay') url.searchParams.set(key, value);
    });
  } catch (e) {
    // ignore malformed source params
  }
  url.searchParams.set('autoplay', '1');
  return url.toString();
}

let videoDialog;

function getVideoDialog() {
  if (videoDialog) return videoDialog;
  videoDialog = document.createElement('dialog');
  videoDialog.className = 'columns-video-dialog';
  videoDialog.setAttribute('aria-label', 'Video player');

  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'columns-video-dialog-close';
  close.setAttribute('aria-label', 'Close video');
  close.textContent = '×';
  close.addEventListener('click', () => videoDialog.close());

  const frameWrap = document.createElement('div');
  frameWrap.className = 'columns-video-dialog-frame';

  videoDialog.append(close, frameWrap);
  // close when clicking the backdrop
  videoDialog.addEventListener('click', (e) => {
    if (e.target === videoDialog) videoDialog.close();
  });
  // stop playback on close
  videoDialog.addEventListener('close', () => {
    frameWrap.innerHTML = '';
    document.body.classList.remove('columns-video-open');
  });
  document.body.append(videoDialog);
  return videoDialog;
}

function openVideo(embedUrl, title) {
  const dialog = getVideoDialog();
  const frameWrap = dialog.querySelector('.columns-video-dialog-frame');
  const iframe = document.createElement('iframe');
  iframe.src = embedUrl;
  iframe.title = title || 'Video';
  iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
  iframe.setAttribute('allowfullscreen', '');
  frameWrap.replaceChildren(iframe);
  document.body.classList.add('columns-video-open');
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
}

/**
 * Turns a poster picture followed by a Vimeo link into a click-to-play modal trigger.
 * @param {Element} col column cell
 */
function decorateVideo(col) {
  const pic = col.querySelector('picture');
  const link = [...col.querySelectorAll('a[href]')].find((a) => getVimeoEmbedUrl(a.href));
  if (!pic || !link) return;
  const embedUrl = getVimeoEmbedUrl(link.href);
  const img = pic.querySelector('img');
  const label = img && img.alt ? `Play video: ${img.alt}` : 'Play video';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'columns-video-trigger';
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-haspopup', 'dialog');

  // replace the picture's wrapper paragraph (if any) with the trigger
  const picHolder = pic.parentElement !== col && pic.parentElement.children.length === 1
    ? pic.parentElement : pic;
  picHolder.replaceWith(button);
  button.append(pic);

  // remove the link (and its now-empty wrappers)
  let linkHolder = link;
  while (linkHolder.parentElement && linkHolder.parentElement !== col
    && linkHolder.parentElement.textContent.trim() === linkHolder.textContent.trim()
    && !linkHolder.parentElement.querySelector('picture')) {
    linkHolder = linkHolder.parentElement;
  }
  linkHolder.remove();

  button.addEventListener('click', () => openVideo(embedUrl, img ? img.alt : ''));
  col.classList.add('columns-video-col');
}

/**
 * Callout: marks the tinted statement panel (second cell), and flags a panel whose
 * whole text is bold so it can take the larger statement treatment.
 * @param {Element} row
 */
function decorateCalloutRow(row) {
  const cells = [...row.children];
  if (cells.length < 2) return;
  const panel = cells[cells.length - 1];
  panel.classList.add('columns-callout-panel');
  const strong = panel.querySelector('strong, b');
  const text = panel.textContent.trim();
  if (strong && text && strong.textContent.trim() === text) {
    panel.classList.add('columns-callout-statement');
  }
}

/**
 * Media: an image cell followed by copy without a heading wraps the copy around the image.
 * @param {Element} row
 */
function decorateMediaRow(row) {
  const [first, second] = row.children;
  if (!first || !second || row.children.length !== 2) return;
  if (first.classList.contains('columns-img-col')
    && !first.classList.contains('columns-video-col')
    && !second.querySelector('h1, h2, h3, h4, h5, h6')) {
    row.classList.add('columns-media-wrap');
  }
}

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-${cols.length}-cols`);

  const isMedia = block.classList.contains('media');
  const isCallout = block.classList.contains('callout');

  [...block.children].forEach((row) => {
    [...row.children].forEach((col) => {
      if (isMedia) decorateVideo(col);

      // setup image columns
      const pic = col.querySelector('picture');
      if (pic) {
        const picWrapper = pic.closest('div');
        if (picWrapper && picWrapper.children.length === 1) {
          // picture is only content in column
          picWrapper.classList.add('columns-img-col');
        }
      }
    });
    if (isMedia) decorateMediaRow(row);
    if (isCallout) decorateCalloutRow(row);
  });
}
