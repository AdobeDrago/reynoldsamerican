/**
 * news-filter: category dropdown plus a search field for news listings.
 *
 * Authored rows (no backend needed):
 *   1. Categories: a list of links (label -> category listing URL). The option whose URL
 *      matches the current page is preselected; choosing another option navigates to it.
 *   2. (optional) Search: placeholder text, plus an optional link whose URL is the search
 *      results page (defaults to /search). Submitting sends `?q=<term>`.
 */
// compare paths only: ignore trailing slashes, a trailing /index and the /content
// prefix that local preview adds, so /content/news-category/x/index matches /news-category/x/
const norm = (href) => {
  const url = new URL(href, window.location.href);
  return url.pathname
    .replace(/^\/content(?=\/)/, '')
    .replace(/\/index(\.html)?$/, '')
    .replace(/\/+$/, '') || '/';
};

function buildSelect(cell, n) {
  const links = [...cell.querySelectorAll('a')];
  if (!links.length) return null;
  const select = document.createElement('select');
  select.id = `news-filter-category-${n}`;
  select.className = 'news-filter-select';
  select.setAttribute('aria-label', 'Filter by category');
  const here = norm(window.location.href);
  // the source always lists the plain-text prompt first ("Jump to Category") as a
  // non-navigating option; it stays selected only when no category matches this page
  const promptEl = [...cell.querySelectorAll('p, strong')]
    .find((el) => !el.querySelector('a') && el.textContent.trim());
  if (promptEl) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = promptEl.textContent.trim();
    select.append(option);
  }
  let matched = false;
  links.forEach((a) => {
    const option = document.createElement('option');
    option.value = a.href;
    option.textContent = a.textContent.trim();
    if (!matched && norm(a.href) === here) {
      option.selected = true;
      matched = true;
    }
    // whitespace between options keeps the select's textContent readable, as in the source
    select.append(' ', option);
  });
  if (!matched && select.options.length) select.selectedIndex = 0;
  select.addEventListener('change', () => {
    if (select.value) window.location.href = select.value;
  });
  const wrap = document.createElement('div');
  wrap.className = 'news-filter-category';
  wrap.append(select);
  return wrap;
}

function buildSearch(cell, n) {
  const link = cell?.querySelector('a');
  const placeholder = (link ? '' : cell?.textContent.trim())
    || [...(cell?.querySelectorAll('p') || [])].find((p) => !p.querySelector('a'))?.textContent.trim()
    || 'Search';
  const form = document.createElement('form');
  form.className = 'news-filter-search';
  form.setAttribute('role', 'search');
  form.action = link ? link.href : '/search';
  form.method = 'get';
  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.id = `news-filter-search-${n}`;
  input.placeholder = placeholder;
  // name the field with a visually hidden label (the source relies on the placeholder only)
  const label = document.createElement('label');
  label.className = 'news-filter-label';
  label.htmlFor = input.id;
  label.textContent = placeholder;
  const current = new URLSearchParams(window.location.search).get('q');
  if (current) input.value = current;
  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'news-filter-submit';
  button.setAttribute('aria-label', 'Search');
  form.append(label, input, button);
  return form;
}

let instance = 0;

export default function decorate(block) {
  instance += 1;
  const rows = [...block.children];
  // a row may hold one cell (content) or two (label | content); use the last cell
  const content = (row) => (row ? [...row.children].pop() : null);
  const categoryRow = rows.find((r) => r.querySelector('a') && r.querySelectorAll('a').length > 1)
    || rows[0];
  const searchRow = rows.find((r) => r !== categoryRow);

  const wrap = document.createElement('div');
  wrap.className = 'news-filter-controls';
  const select = categoryRow ? buildSelect(content(categoryRow), instance) : null;
  if (select) wrap.append(select);
  if (searchRow || !block.classList.contains('no-search')) wrap.append(buildSearch(content(searchRow), instance));
  block.replaceChildren(wrap);
}
