/* eslint-disable */
/* global WebImporter */
/**
 * tabs-grant parser.
 * Source: div.tabset > (input[type=radio][aria-controls] + label[for]) pairs and
 * .tab-panels > section.tab-panel[id]. Labels are paired with their panel through
 * input@aria-controls -> section@id (document order as fallback).
 * Row per tab: label | panel content (inline rich text - no fragment link, so the
 * block renders the panel directly).
 * Variant orange: the Santa Fe Natural Tobacco Company Foundation page (its accent
 * colour is orange; the difference is not in the tab markup itself).
 */
function isOrangePage(document) {
  const canonical = document.querySelector('link[rel="canonical"]');
  const hint = `${canonical ? canonical.getAttribute('href') : ''} ${document.body ? document.body.className : ''}`;
  return /santa-fe-foundation/.test(hint);
}

// A <table> nested inside a block cell would be read as another block by Document
// Authoring, so schedule tables become a list: "**Q1** - Header: value; Header: value".
function tableToList(table, document) {
  const rows = [...table.querySelectorAll('tr')]
    .map((tr) => [...tr.querySelectorAll('th, td')].map((c) => c.textContent.replace(/\s+/g, ' ').trim()))
    .filter((r) => r.some(Boolean));
  if (!rows.length) return table;
  const [head, ...body] = rows;
  const ul = document.createElement('ul');
  body.forEach((r) => {
    const li = document.createElement('li');
    const strong = document.createElement('strong');
    strong.textContent = r[0] || '';
    li.append(strong);
    const rest = r.slice(1).map((v, i) => (head[i + 1] ? `${head[i + 1]}: ${v}` : v)).filter(Boolean);
    if (rest.length) li.append(` – ${rest.join('; ')}`);
    ul.append(li);
  });
  return ul;
}

export default function parse(element, { document }) {
  const root = element.matches('.tabset') ? element : (element.querySelector('.tabset') || element);
  const panels = [...root.querySelectorAll('.tab-panel')];
  const labels = [...root.querySelectorAll('label[for]')];

  const cells = [];
  panels.forEach((panel, i) => {
    let labelText = '';
    const input = panel.id ? root.querySelector(`input[aria-controls="${panel.id}"]`) : null;
    if (input && input.id) {
      const label = root.querySelector(`label[for="${input.id}"]`);
      if (label) labelText = label.textContent.trim();
    }
    if (!labelText && labels[i]) labelText = labels[i].textContent.trim();
    if (!labelText) labelText = `Tab ${i + 1}`;

    const content = [...panel.children].filter((c) => c.textContent.replace(/ /g, ' ').trim()
      || c.querySelector('img, picture, iframe, video'))
      .map((c) => {
        const t = c.matches('table') ? c : (c.querySelector('table') && c.children.length === 1 ? c.querySelector('table') : null);
        return t ? tableToList(t, document) : c;
      });

    cells.push([labelText, content]);
  });

  const name = isOrangePage(document) ? 'tabs-grant (orange)' : 'tabs-grant';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
