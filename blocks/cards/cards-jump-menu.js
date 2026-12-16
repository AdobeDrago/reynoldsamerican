import {
  el, rowsOf, uniqueId, normalisePath,
} from './cards-shared.js';

/**
 * jump-menu: a "Jump to Category" dropdown that navigates to the chosen link.
 * Rows: the first row without a link is the label/placeholder; every row with a link is an option.
 * The option matching the current page path is preselected.
 */
export default function decorate(block) {
  let label = '';
  const links = [];
  rowsOf(block).forEach((cells) => {
    const anchors = cells.flatMap((c) => [...c.querySelectorAll('a[href]')]);
    if (anchors.length) {
      anchors.forEach((a) => links.push({ href: a.getAttribute('href'), text: a.textContent.trim() || a.getAttribute('href') }));
    } else if (!label) {
      label = cells.map((c) => c.textContent.trim()).filter(Boolean).join(' ');
    }
  });
  label = label || 'Jump to Category';

  const id = uniqueId('cards-jump-menu');
  const select = el('select', { id, class: 'cards-jump-menu-select' });
  const placeholder = el('option', { value: '' }, label);
  select.append(placeholder);
  const current = normalisePath(window.location.href);
  let matched = false;
  links.forEach(({ href, text }) => {
    const option = el('option', { value: href }, text);
    if (!matched && normalisePath(href) === current) {
      option.selected = true;
      matched = true;
    }
    select.append(option);
  });
  if (!matched) placeholder.selected = true;

  select.addEventListener('change', () => {
    if (select.value) window.location.href = select.value;
  });

  block.replaceChildren(el(
    'div',
    { class: 'cards-jump-menu-field' },
    el('label', { for: id, class: 'cards-jump-menu-label' }, label),
    select,
  ));
}
