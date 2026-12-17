/**
 * table-legal: bordered data table for legal/privacy pages.
 * Each authored row is a table row, each cell a table cell. The first row is the header
 * row unless the block has the `no-header` class.
 */
export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const table = document.createElement('table');
  const hasHeader = !block.classList.contains('no-header') && rows.length > 1;
  const cols = Math.max(...rows.map((r) => r.children.length), 1);

  const buildRow = (row, cellTag) => {
    const tr = document.createElement('tr');
    const cells = [...row.children];
    cells.forEach((cell, i) => {
      const td = document.createElement(cellTag);
      if (cellTag === 'th') td.scope = 'col';
      // a short row spans the remaining columns
      if (i === cells.length - 1 && cells.length < cols) td.colSpan = cols - cells.length + 1;
      td.append(...cell.childNodes);
      tr.append(td);
    });
    return tr;
  };

  if (hasHeader) {
    const thead = document.createElement('thead');
    thead.append(buildRow(rows.shift(), 'th'));
    table.append(thead);
  }
  const tbody = document.createElement('tbody');
  rows.forEach((row) => tbody.append(buildRow(row, 'td')));
  table.append(tbody);

  const scroller = document.createElement('div');
  scroller.className = 'table-legal-scroll';
  scroller.tabIndex = 0;
  scroller.setAttribute('role', 'region');
  const label = table.querySelector('th')?.textContent.trim();
  scroller.setAttribute('aria-label', label ? `Table: ${label}` : 'Table');
  scroller.append(table);
  block.replaceChildren(scroller);
}
