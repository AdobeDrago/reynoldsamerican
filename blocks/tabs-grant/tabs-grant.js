import { loadFragment } from '../fragment/fragment.js';

let instance = 0;

/**
 * A panel cell whose only content is a link to a /fragments/ path loads that fragment.
 */
async function fillPanel(panel, cell) {
  const links = cell.querySelectorAll('a');
  const onlyLink = links.length === 1 && cell.textContent.trim() === links[0].textContent.trim();
  if (onlyLink) {
    const { pathname } = new URL(links[0].href, window.location.href);
    if (pathname.includes('/fragments/')) {
      const fragment = await loadFragment(pathname.replace(/(\.plain)?\.html$/, ''));
      if (fragment) {
        panel.append(...fragment.childNodes);
        return;
      }
    }
  }
  panel.append(...cell.childNodes);
}

/**
 * tabs-grant: tab buttons switching between grant information panels.
 * Rows: tab label | panel content (inline rich text, or a link to a /fragments/ page).
 * Options: `orange` (colour hook for the design pass).
 */
export default async function decorate(block) {
  instance += 1;
  const id = `tabs-grant-${instance}`;
  const rows = [...block.children].filter((row) => row.children.length);
  const tablist = document.createElement('div');
  tablist.className = 'tabs-grant-list';
  tablist.setAttribute('role', 'tablist');
  const panels = document.createElement('div');
  panels.className = 'tabs-grant-panels';

  const tabs = [];
  const fills = rows.map((row, i) => {
    const [labelCell, contentCell] = row.children;
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tabs-grant-tab';
    tab.id = `${id}-tab-${i}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', `${id}-panel-${i}`);
    tab.textContent = labelCell?.textContent.trim() || `Tab ${i + 1}`;

    const panel = document.createElement('div');
    panel.className = 'tabs-grant-panel';
    panel.id = `${id}-panel-${i}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;

    tabs.push(tab);
    tablist.append(tab);
    panels.append(panel);
    return contentCell ? fillPanel(panel, contentCell) : Promise.resolve();
  });

  const select = (index, focus = false) => {
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
      tab.tabIndex = active ? 0 : -1;
      panels.children[i].hidden = !active;
    });
    if (focus) tabs[index].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (e) => {
      const last = tabs.length - 1;
      let next = null;
      if (e.key === 'ArrowRight') next = i === last ? 0 : i + 1;
      else if (e.key === 'ArrowLeft') next = i === 0 ? last : i - 1;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = last;
      if (next !== null) {
        e.preventDefault();
        select(next, true);
      }
    });
  });

  block.replaceChildren(tablist, panels);
  if (tabs.length) select(0);
  await Promise.all(fills);
}
