import {
  el, rowsOf, mediaOf, headingOf, optimizeImages,
} from './cards-shared.js';
import buildSlider from './cards-slider.js';
import createModal from './cards-modal.js';

/** Embed URL with autoplay for Vimeo / YouTube links; other URLs are used as-is. */
function embedUrl(href) {
  let url;
  try {
    url = new URL(href, window.location.href);
  } catch (e) {
    return '';
  }
  const host = url.hostname.replace(/^www\./, '');
  if (host === 'vimeo.com') {
    const [id, hash] = url.pathname.split('/').filter(Boolean);
    url = new URL(`https://player.vimeo.com/video/${id}`);
    if (hash) url.searchParams.set('h', hash);
  } else if (host === 'youtube.com' && url.searchParams.get('v')) {
    url = new URL(`https://www.youtube.com/embed/${url.searchParams.get('v')}`);
  } else if (host === 'youtu.be') {
    url = new URL(`https://www.youtube.com/embed${url.pathname}`);
  }
  url.searchParams.set('autoplay', '1');
  return url.toString();
}

/**
 * videos: carousel of video tiles (thumbnail + play icon + title); each opens its video in a
 * modal player. Row: thumbnail | heading (title) + a link to the video (Vimeo/YouTube URL).
 * The link is not shown; it feeds the player. Rows without a video link render as plain tiles.
 */
export default function decorate(block) {
  const modals = el('div', { class: 'cards-videos-modals' });
  const slides = [];
  rowsOf(block).forEach((cells) => {
    const all = el('div', {}, ...cells);
    const media = mediaOf(all);
    const heading = headingOf(all);
    const link = [...all.querySelectorAll('a[href]')].find((a) => /vimeo|youtu/i.test(a.href)) || all.querySelector('a[href]');
    const title = (heading ? heading.textContent : '').trim()
      || [...all.querySelectorAll('p')].map((p) => p.textContent.trim()).find((t) => t && (!link || t !== link.textContent.trim()))
      || '';
    if (!media && !title) return;

    const thumb = el('div', { class: 'cards-videos-thumb' });
    if (media) thumb.append(media);
    thumb.append(el('span', { class: 'cards-videos-play', 'aria-hidden': 'true' }));
    const li = el('li', { class: 'cards-videos-slide' }, thumb);
    if (title) li.append(el('h3', { class: 'cards-videos-title' }, title));

    const src = link ? embedUrl(link.getAttribute('href')) : '';
    if (src) {
      const frameWrap = el('div', { class: 'cards-videos-frame' });
      const modal = createModal(modals, [frameWrap], {
        className: 'cards-videos-modal',
        label: title || 'Video',
        onOpen: () => frameWrap.replaceChildren(el('iframe', {
          src,
          title: title || 'Video',
          allow: 'autoplay; fullscreen; picture-in-picture',
          allowfullscreen: '',
          loading: 'lazy',
        })),
        // removing the iframe stops playback
        onClose: () => frameWrap.replaceChildren(),
      });
      const button = el('button', {
        type: 'button', class: 'cards-videos-open', 'aria-haspopup': 'dialog', 'aria-label': `Play video: ${title || 'video'}`,
      });
      button.addEventListener('click', modal.open);
      li.append(button);
    }
    slides.push(li);
  });

  if (!slides.length) {
    block.replaceChildren();
    return;
  }
  const slider = buildSlider(slides, { label: 'Videos', dots: true, step: 'slide' });
  optimizeImages(slider);
  block.replaceChildren(slider, modals);
}
