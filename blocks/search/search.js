const PAGE_SIZE = 10;
const EXCERPT_WORDS = 55;
const DEFAULT_RESULTS_PATH = '/search';

/**
 * Splits the authored rows into a link (query index or form action) and text values.
 * Authors may omit or add cells, so everything is read defensively.
 * @param {Element} block
 * @returns {{ link: string|null, texts: string[] }}
 */
function readConfig(block) {
  const anchor = block.querySelector('a[href]');
  const texts = [];
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      if (cell.querySelector('a[href]')) return;
      const text = cell.textContent.trim();
      if (text) texts.push(text);
    });
  });
  return { link: anchor ? anchor.getAttribute('href') : null, texts };
}

/**
 * Reads the search term and the content-type filter from the URL.
 * Accepts ?q= (EDS) and ?s= (legacy WordPress); ?type= or ?post_type=.
 */
function readParams() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get('q') ?? params.get('s') ?? '').trim();
  const type = (params.get('type') ?? params.get('post_type') ?? '').trim().toLowerCase();
  const page = Math.max(1, parseInt(params.get('page'), 10) || 1);
  return {
    query, type, page, params,
  };
}

// drawn with a CSS mask (see search.css) so it can follow the button colour on hover
function searchIcon() {
  const icon = document.createElement('span');
  icon.classList.add('icon', 'icon-search');
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

/* ------------------------------------------------------------------ */
/* inline variant: compact box that submits to the results page        */
/* ------------------------------------------------------------------ */

function decorateInline(block, { link, texts }) {
  const placeholder = texts[0] || 'Search...';
  let action = DEFAULT_RESULTS_PATH;
  const hidden = new URLSearchParams();
  if (link) {
    try {
      const url = new URL(link, window.location.href);
      action = url.origin === window.location.origin ? url.pathname : url.href;
      url.searchParams.forEach((value, key) => {
        if (key !== 'q') hidden.set(key, value);
      });
    } catch (e) {
      // keep default action
    }
  }
  // default filter: news (the source searched post_type=news)
  if (!link) hidden.set('type', 'news');

  const form = document.createElement('form');
  form.className = 'search-form';
  form.action = action;
  form.method = 'get';
  form.setAttribute('role', 'search');

  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.className = 'search-input';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder);
  const { query } = readParams();
  if (query) input.value = query;

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'search-submit';
  button.setAttribute('aria-label', 'Search');
  button.append(searchIcon());

  form.append(input);
  hidden.forEach((value, key) => {
    const field = document.createElement('input');
    field.type = 'hidden';
    field.name = key;
    field.value = value;
    form.append(field);
  });
  form.append(button);

  block.replaceChildren(form);
}

/* ------------------------------------------------------------------ */
/* results variant: search page                                        */
/* ------------------------------------------------------------------ */

async function fetchIndex(source) {
  const all = [];
  let offset = 0;
  // follow sheet pagination (offset/limit/total) defensively
  for (let i = 0; i < 20; i += 1) {
    const url = new URL(source, window.location.href);
    if (offset) url.searchParams.set('offset', offset);
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(url);
    if (!resp.ok) break;
    // eslint-disable-next-line no-await-in-loop
    const json = await resp.json();
    const data = Array.isArray(json) ? json : (json && json.data) || [];
    all.push(...data);
    const total = json && Number(json.total);
    if (!data.length || !total || all.length >= total) break;
    offset = all.length;
  }
  return all;
}

function filterByType(data, type) {
  if (!type || type === 'any' || type === 'all') return data;
  const prefix = `/${type.replace(/^\/|\/$/g, '')}/`;
  return data.filter((item) => (item.path || '').startsWith(prefix));
}

function filterByQuery(data, query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return data;
  const inTitle = [];
  const inMeta = [];
  data.forEach((item) => {
    const title = (item.title || '').toLowerCase();
    const meta = `${title} ${item.description || ''} ${(item.path || '').split('/').pop()}`.toLowerCase();
    if (!terms.every((t) => meta.includes(t))) return;
    const idx = Math.min(...terms.map((t) => {
      const i = title.indexOf(t);
      return i < 0 ? Infinity : i;
    }));
    if (idx !== Infinity) inTitle.push({ idx, item });
    else inMeta.push({ idx: 0, item });
  });
  return [
    ...inTitle.sort((a, b) => a.idx - b.idx),
    ...inMeta,
  ].map(({ item }) => item);
}

function excerpt(text) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  return words.slice(0, EXCERPT_WORDS).join(' ');
}

function renderResult(item) {
  const li = document.createElement('li');
  li.className = 'search-result';

  const h2 = document.createElement('h2');
  h2.className = 'search-result-title';
  const titleLink = document.createElement('a');
  titleLink.href = item.path;
  titleLink.textContent = item.title || item.path;
  h2.append(titleLink);
  li.append(h2);

  const p = document.createElement('p');
  p.className = 'search-result-excerpt';
  const text = excerpt(item.description);
  if (text) p.append(document.createTextNode(`${text} … `));
  const more = document.createElement('a');
  more.href = item.path;
  more.className = 'search-result-more';
  more.textContent = 'Continued';
  more.setAttribute('aria-label', `Continued: ${item.title || item.path}`);
  p.append(more);
  li.append(p);
  return li;
}

/**
 * Builds the list of page numbers to show: first, last, current +/- 1, with gaps.
 */
function pageItems(current, total) {
  const items = [];
  let lastShown = 0;
  for (let n = 1; n <= total; n += 1) {
    if (n === 1 || n === total || Math.abs(n - current) <= 1) {
      if (lastShown && n - lastShown > 1) items.push('gap');
      items.push(n);
      lastShown = n;
    }
  }
  return items;
}

function pageUrl(params, n) {
  const next = new URLSearchParams(params);
  if (n > 1) next.set('page', n);
  else next.delete('page');
  const qs = next.toString();
  return `${window.location.pathname}${qs ? `?${qs}` : ''}`;
}

function renderPagination(params, current, total) {
  const nav = document.createElement('nav');
  nav.className = 'search-pagination';
  nav.setAttribute('aria-label', 'Search results pages');
  if (total <= 1) return nav;

  const add = (label, n, cls) => {
    const a = document.createElement('a');
    a.href = pageUrl(params, n);
    a.textContent = label;
    a.className = cls;
    nav.append(a);
  };

  if (current > 1) add('Previous', current - 1, 'search-pagination-prev');
  pageItems(current, total).forEach((n) => {
    if (n === 'gap') {
      const gap = document.createElement('span');
      gap.className = 'search-pagination-gap';
      gap.textContent = '…';
      nav.append(gap);
    } else if (n === current) {
      const span = document.createElement('span');
      span.className = 'search-pagination-current';
      span.setAttribute('aria-current', 'page');
      span.textContent = n;
      nav.append(span);
    } else {
      add(String(n), n, 'search-pagination-page');
    }
  });
  if (current < total) add('Next', current + 1, 'search-pagination-next');
  // separate the inline items with spaces, like the source's "1 2 … 16 Next"
  [...nav.children].slice(1).forEach((item) => item.before(' '));
  return nav;
}

async function decorateResults(block, { link, texts }) {
  const source = link || `${window.hlx?.codeBasePath || ''}/query-index.json`;
  const placeholder = texts[0] || 'Search …';
  const buttonLabel = texts[1] || 'Search';
  const { query, type, page } = readParams();

  // normalise legacy params so pagination links use ?q= / ?type=
  const linkParams = new URLSearchParams();
  if (query) linkParams.set('q', query);
  if (type) linkParams.set('type', type);

  const form = document.createElement('form');
  form.className = 'search-form';
  form.method = 'get';
  form.action = window.location.pathname;
  form.setAttribute('role', 'search');

  const input = document.createElement('input');
  input.type = 'search';
  input.name = 'q';
  input.className = 'search-input';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder);
  input.value = query;
  form.append(input);

  if (type) {
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = 'type';
    hidden.value = type;
    form.append(hidden);
  }

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'search-submit';
  button.textContent = buttonLabel;
  form.append(button);

  const results = document.createElement('ul');
  results.className = 'search-results';
  results.setAttribute('aria-live', 'polite');

  block.replaceChildren(form, results);

  let data = [];
  try {
    data = await fetchIndex(source);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('search: failed to load index', source, e);
  }

  const currentPath = window.location.pathname.replace(/\/$/, '');
  const candidates = data.filter((item) => item && item.path && item.title
    && item.path.replace(/\/$/, '') !== currentPath
    && !/^\/(nav|footer)(\/|$)/.test(item.path));
  const matches = filterByQuery(filterByType(candidates, type), query);

  if (!matches.length) {
    const li = document.createElement('li');
    li.className = 'search-no-results';
    li.textContent = 'Sorry, no results were found.';
    results.append(li);
    return;
  }

  const totalPages = Math.ceil(matches.length / PAGE_SIZE);
  const current = Math.min(page, totalPages);
  matches
    .slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
    .forEach((item) => results.append(renderResult(item)));

  block.append(renderPagination(linkParams, current, totalPages));
}

export default async function decorate(block) {
  const config = readConfig(block);
  if (block.classList.contains('inline')) {
    decorateInline(block, config);
    return;
  }
  // `results` and the bare block both render the results page
  await decorateResults(block, config);
}
