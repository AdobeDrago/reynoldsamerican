/**
 * columns-benefits: a benefits list beside a panel of icon highlight items.
 *
 * Authored rows:
 *   Row 1 (optional): one cell holding a heading that spans the block.
 *   Row 2: left cell = rich text / bulleted list; right cell = highlight items.
 *   Highlight items are either authored as further rows (icon | title + text) or
 *   inside the right cell as repeated "icon + heading/strong + paragraph" groups.
 * @param {Element} block
 */

function isHeadingRow(row) {
  const cells = [...row.children];
  return cells.length === 1 && cells[0].querySelector('h1, h2, h3, h4, h5, h6')
    && !cells[0].querySelector('ul, ol');
}

/** Split a cell's children into item groups, starting a new group at each icon/picture. */
function groupItems(cell) {
  const groups = [];
  let current = null;
  [...cell.children].forEach((child) => {
    const startsItem = child.matches('picture, img, .icon')
      || (child.matches('p') && child.querySelector(':scope > picture, :scope > img, :scope > .icon')
        && child.textContent.trim() === '');
    if (startsItem || !current) {
      current = [];
      groups.push(current);
    }
    current.push(child);
  });
  return groups;
}

function buildItem(parts) {
  const item = document.createElement('li');
  item.className = 'columns-benefits-item';
  parts.forEach((part) => {
    if (part.matches('picture, img, .icon') || (part.querySelector('picture, img, .icon') && part.textContent.trim() === '')) {
      part.classList.add('columns-benefits-item-icon');
    }
    item.append(part);
  });
  return item;
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  let heading = null;
  if (isHeadingRow(rows[0])) {
    heading = rows.shift();
    heading.className = 'columns-benefits-heading';
  }

  const main = rows.shift();
  const listCol = document.createElement('div');
  listCol.className = 'columns-benefits-list';
  const panel = document.createElement('ul');
  panel.className = 'columns-benefits-panel';

  if (main) {
    const [left, right] = [...main.children];
    if (left) listCol.append(...left.childNodes);
    if (right && right.children.length) {
      groupItems(right).forEach((g) => panel.append(buildItem(g)));
    }
  }

  // further rows: one highlight item per row (icon | text) or (text)
  rows.forEach((row) => {
    const parts = [];
    [...row.children].forEach((cell) => parts.push(...cell.children));
    if (parts.length) panel.append(buildItem(parts));
  });

  const body = document.createElement('div');
  body.className = 'columns-benefits-body';
  body.append(listCol);
  if (panel.children.length) body.append(panel);

  block.replaceChildren(...(heading ? [heading] : []), body);
}
