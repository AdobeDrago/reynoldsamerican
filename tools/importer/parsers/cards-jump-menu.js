/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-jump-menu  ->  "Cards (Jump-Menu)"
 * Source: media-center, news-listing  form.news-category-dropdown > select#news_category > option
 *   live: <option value="">Jump to Category</option>
 *         <option value="https://www.reynoldsamerican.com/news-category/features/">Features</option> ...
 * Row 1: placeholder label (option with empty value), no link.
 * Following rows: one link per option, to the category landing page.
 * If an option value is missing (snapshot DOM), the href is derived from the label
 * (WordPress slug: /news-category/<slug>/), which matches every live value.
 */
const clean = (s) => (s || '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();

function relHref(href) {
  try {
    const u = new URL(href, 'https://www.reynoldsamerican.com/');
    if (/(^|\.)reynoldsamerican\.com$/i.test(u.hostname)) return `${u.pathname}${u.search}${u.hash}`;
  } catch (e) { /* keep */ }
  return href;
}

const slugify = (s) => s.toLowerCase()
  .replace(/&amp;|&/g, ' ')
  .replace(/['’]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

export default function parse(element, { document }) {
  const cells = [];
  const options = [...element.querySelectorAll('select option')];

  options.forEach((opt, i) => {
    const label = clean(opt.textContent);
    if (!label) return;
    const hasValueAttr = opt.hasAttribute('value');
    const value = (opt.getAttribute('value') || '').trim();
    const isPlaceholder = (hasValueAttr && !value) || (!hasValueAttr && i === 0 && /^(jump|select|choose)\b/i.test(label));

    const p = document.createElement('p');
    if (isPlaceholder) {
      p.textContent = label;
    } else {
      const a = document.createElement('a');
      a.href = value ? relHref(value) : `/news-category/${slugify(label)}/`;
      a.textContent = label;
      p.append(a);
    }
    cells.push([p]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards (Jump-Menu)', cells });
  element.replaceWith(block);
}
