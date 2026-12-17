/* eslint-disable */
/* global WebImporter */
/**
 * news-filter parser.
 * Source: #news-category-dropdown.news-filter-form >
 *   form.news-category-dropdown > select > option[value=url]  (first empty option = prompt)
 *   form.news-search-form input.search-input[placeholder]      (optional)
 * Rows:
 *   1. categories: prompt paragraph + list of links (label -> category URL)
 *   2. search: placeholder text (the WordPress ?s= endpoint does not exist on EDS, so
 *      no results-page link is authored and the block's default /search is used)
 * Variant no-search when the source has no search form.
 */
export default function parse(element, { document }) {
  const cells = [];

  const select = element.querySelector('select');
  const catCell = [];
  if (select) {
    const options = [...select.querySelectorAll('option')];
    const prompt = options.find((o) => !o.getAttribute('value'));
    if (prompt && prompt.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = prompt.textContent.trim();
      catCell.push(p);
    }
    const ul = document.createElement('ul');
    options.filter((o) => o.getAttribute('value')).forEach((o) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = o.getAttribute('value');
      a.textContent = o.textContent.trim();
      li.append(a);
      ul.append(li);
    });
    if (ul.children.length) catCell.push(ul);
  } else {
    // already-rendered link list fallback
    const links = [...element.querySelectorAll('a[href]')];
    if (links.length) {
      const ul = document.createElement('ul');
      links.forEach((a) => { const li = document.createElement('li'); li.append(a); ul.append(li); });
      catCell.push(ul);
    }
  }
  cells.push([catCell]);

  const search = element.querySelector('.news-search-form input[type="text"], input.search-input, input[type="search"]');
  if (search) {
    const p = document.createElement('p');
    p.textContent = (search.getAttribute('placeholder') || 'Search').trim();
    cells.push([p]);
  }

  const name = search ? 'news-filter' : 'news-filter (no-search)';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
