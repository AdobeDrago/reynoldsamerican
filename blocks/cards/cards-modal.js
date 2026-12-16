import { el, uniqueId } from './cards-shared.js';

/**
 * Accessible modal built on <dialog> (focus trap, Esc and inert background come from showModal).
 * The dialog is appended to `host` (keep it inside the block so `.cards` styles apply; the top
 * layer escapes any ancestor overflow/transform). Closes on the X button, Esc and backdrop click,
 * and returns focus to the element that opened it.
 *
 * @param {Element} host element to append the dialog to
 * @param {Node[]|Node} content nodes placed in the modal body
 * @param {Object} [opts]
 * @param {string} [opts.className] extra class on the dialog
 * @param {string} [opts.label] accessible name when the content has no heading
 * @param {Function} [opts.onOpen] called with the body element on every open
 * @param {Function} [opts.onClose] called with the body element on every close
 * @returns {{ dialog: HTMLDialogElement, open: Function, close: Function }}
 */
export default function createModal(host, content, opts = {}) {
  const {
    className = '', label = '', onOpen, onClose,
  } = opts;
  const dialog = el('dialog', { class: `cards-modal ${className}`.trim() });
  const close = el('button', { type: 'button', class: 'cards-modal-close', 'aria-label': 'Close' });
  const body = el('div', { class: 'cards-modal-body' });
  body.append(...[content].flat().filter(Boolean));
  dialog.append(close, body);

  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    if (!heading.id) heading.id = uniqueId('cards-modal-title');
    dialog.setAttribute('aria-labelledby', heading.id);
  } else if (label) {
    dialog.setAttribute('aria-label', label);
  }

  let opener = null;
  const doClose = () => {
    if (dialog.open) dialog.close();
  };
  close.addEventListener('click', doClose);
  // a click on the dialog box itself (not its body) is a click on the backdrop
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) doClose();
  });
  dialog.addEventListener('close', () => {
    if (onClose) onClose(body);
    if (opener && typeof opener.focus === 'function') opener.focus();
    opener = null;
  });

  host.append(dialog);

  const open = () => {
    if (dialog.open) return;
    opener = document.activeElement;
    if (onOpen) onOpen(body);
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    close.focus();
  };

  return { dialog, open, close: doClose };
}
