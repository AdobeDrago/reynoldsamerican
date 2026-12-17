/**
 * pagination: numbered page controls for a news listing.
 *
 * Two authoring modes (no backend needed):
 *   - Links: one row/cell holding the page links (1, 2, 3 ... and optional
 *     previous/next links such as "←" / "→" / "Previous" / "Next"). The link matching the
 *     current URL is marked current.
 *   - Config: key/value rows `Pages | <total>` and optional `Param | <name>` (default `page`).
 *     Page links are generated as `?<param>=<n>` on the current path; the current page is read
 *     from that query parameter.
 */
const PREV = /^(←|‹|«|<|prev|previous)$/i;
const NEXT = /^(→|›|»|>|next)$/i;

const same = (a, b) => {
  const strip = (u) => `${u.pathname.replace(/\/+$/, '')}${u.search}`;
  return strip(a) === strip(b);
};

function item(label, href, { current = false, rel = '', cls = '' } = {}) {
  const li = document.createElement('li');
  if (cls) li.className = cls;
  const node = document.createElement(current || !href ? 'span' : 'a');
  if (node.tagName === 'A') node.href = href;
  if (current) node.setAttribute('aria-current', 'page');
  if (rel) {
    if (node.tagName === 'A') node.rel = rel;
    node.setAttribute('aria-label', rel === 'prev' ? 'Previous page' : 'Next page');
  }
  node.textContent = label;
  li.append(node);
  return li;
}

function fromConfig(block) {
  const config = {};
  [...block.children].forEach((row) => {
    const [k, v] = row.children;
    if (k && v) config[k.textContent.trim().toLowerCase()] = v.textContent.trim();
  });
  const total = parseInt(config.pages || config.total, 10);
  if (!total || total < 1) return null;
  const param = config.param || 'page';
  const url = new URL(window.location.href);
  const current = Math.min(Math.max(parseInt(url.searchParams.get(param), 10) || 1, 1), total);
  const hrefFor = (n) => {
    const u = new URL(url);
    if (n === 1) u.searchParams.delete(param);
    else u.searchParams.set(param, n);
    return `${u.pathname}${u.search}`;
  };
  const items = [];
  if (current > 1) items.push(item('←', hrefFor(current - 1), { rel: 'prev', cls: 'pagination-prev' }));
  for (let n = 1; n <= total; n += 1) {
    items.push(item(String(n), hrefFor(n), { current: n === current }));
  }
  if (current < total) items.push(item('→', hrefFor(current + 1), { rel: 'next', cls: 'pagination-next' }));
  return items;
}

// mark gaps between non-consecutive page numbers with an ellipsis (source: WordPress "dots")
function addGaps(items) {
  const out = [];
  let prev = null;
  items.forEach((li) => {
    const n = /^\d+$/.test(li.textContent.trim()) ? parseInt(li.textContent, 10) : null;
    if (n !== null && prev !== null && n - prev > 1) {
      const gap = item('…', '', { cls: 'pagination-gap' });
      gap.firstElementChild.setAttribute('aria-hidden', 'true');
      out.push(gap);
    }
    if (n !== null) prev = n;
    out.push(li);
  });
  return out;
}

function fromLinks(block) {
  const links = [...block.querySelectorAll('a')];
  if (!links.length) return null;
  const here = new URL(window.location.href);
  const hasMatch = links.some((a) => same(new URL(a.href, here), here));
  return links.map((a, i) => {
    const label = a.textContent.trim();
    if (PREV.test(label)) return item(label, a.href, { rel: 'prev', cls: 'pagination-prev' });
    if (NEXT.test(label)) return item(label, a.href, { rel: 'next', cls: 'pagination-next' });
    // with no URL match, the first numbered link is the current page
    const current = hasMatch ? same(new URL(a.href, here), here) : i === links.findIndex((l) => /^\d+$/.test(l.textContent.trim()));
    return item(label, a.href, { current });
  });
}

export default function decorate(block) {
  // an optional text-only row (e.g. "Posts pagination") labels the navigation
  const labelRow = [...block.children].find((row) => !row.querySelector('a')
    && row.children.length === 1 && row.textContent.trim());
  const label = labelRow ? labelRow.textContent.trim() : '';
  const items = fromLinks(block) || fromConfig(block);
  if (!items) {
    block.replaceChildren();
    return;
  }
  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', label || 'Pagination');
  if (label) {
    const heading = document.createElement('h2');
    heading.className = 'pagination-title';
    heading.textContent = label;
    nav.append(heading);
  }
  const ul = document.createElement('ul');
  ul.className = 'pagination-list';
  ul.append(...addGaps(items));
  nav.append(ul);
  block.replaceChildren(nav);
}
