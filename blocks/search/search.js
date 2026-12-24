const PAGE_SIZE = 10;
const MAX_EXCERPT_WORDS = 55;

let cachedIndex = null;
let cachedIndexUrl = '';

function getSearchParams() {
  const params = new URLSearchParams(window.location.search);
  const query = (params.get('s') ?? params.get('q') ?? '').trim();
  const rawPage = Number.parseInt(params.get('page') || '1', 10);
  const page = Number.isNaN(rawPage) || rawPage < 1 ? 1 : rawPage;
  // `/?s` with no term lists everything, as the source (WordPress) does
  const browseAll = !query && params.has('s');
  return { query, page, browseAll };
}

function buildSearchUrl(query, page, browseAll = false) {
  const url = new URL(window.location.href);
  url.searchParams.delete('q');
  if (query || browseAll) {
    url.searchParams.set('s', query);
  } else {
    url.searchParams.delete('s');
  }
  if (page > 1) {
    url.searchParams.set('page', String(page));
  } else {
    url.searchParams.delete('page');
  }
  return url;
}

async function fetchIndex(indexUrl) {
  if (cachedIndex && cachedIndexUrl === indexUrl) {
    return cachedIndex;
  }
  const resp = await fetch(indexUrl);
  if (!resp.ok) return [];
  const json = await resp.json();
  cachedIndex = Array.isArray(json.data) ? json.data : [];
  cachedIndexUrl = indexUrl;
  return cachedIndex;
}

function scoreEntry(item, terms) {
  const title = (item.title || '').toLowerCase();
  const description = (item.description || '').toLowerCase();
  const path = (item.path || '').toLowerCase();
  return terms.reduce((score, term) => {
    if (title.includes(term)) return score + 100;
    if (description.includes(term)) return score + 10;
    if (path.includes(term)) return score + 1;
    return score;
  }, 0);
}

function filterEntries(entries, query, browseAll = false) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length && !browseAll) return [];
  return entries
    .filter((item) => {
      const path = (item.path || '').toLowerCase();
      if (path === '/search' || path === '/search/') return false;
      const haystack = `${item.title || ''} ${item.description || ''} ${path}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    })
    .sort((a, b) => {
      const scoreDiff = scoreEntry(b, terms) - scoreEntry(a, terms);
      if (scoreDiff !== 0) return scoreDiff;
      return (Number(b.lastModified) || 0) - (Number(a.lastModified) || 0);
    });
}

function buildPageList(current, total) {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  if (current > 3) pages.push('…');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  if (current < total - 2) pages.push('…');
  pages.push(total);
  return pages;
}

function createResultArticle(item) {
  const article = document.createElement('article');
  article.className = 'search-result';

  const h2 = document.createElement('h2');
  const link = document.createElement('a');
  link.href = item.path || '/';
  link.textContent = item.title || item.path || '';
  h2.append(link);
  article.append(h2);

  const summary = document.createElement('div');
  summary.className = 'search-summary';
  const desc = (item.description || '').trim();
  if (desc) {
    const p = document.createElement('p');
    const words = desc.split(/\s+/);
    if (words.length > MAX_EXCERPT_WORDS) {
      const excerpt = words.slice(0, MAX_EXCERPT_WORDS).join(' ');
      const more = document.createElement('a');
      more.href = item.path || '/';
      more.textContent = 'Continued';
      p.append(`${excerpt} … `, more);
    } else {
      p.textContent = desc;
    }
    summary.append(p);
  }
  article.append(summary);

  return article;
}

function createPaginationNav(query, current, total, onNavigate, browseAll = false) {
  if (total <= 1) return null;

  const nav = document.createElement('nav');
  nav.className = 'search-pagination';
  nav.setAttribute('aria-label', 'Posts pagination');

  const makeLink = (label, targetPage, className) => {
    const a = document.createElement('a');
    a.className = className;
    a.href = buildSearchUrl(query, targetPage, browseAll).toString();
    a.textContent = label;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      onNavigate(query, targetPage, browseAll);
    });
    return a;
  };

  if (current > 1) {
    nav.append(makeLink('Previous', current - 1, 'search-page-link search-page-prev'));
  }

  buildPageList(current, total).forEach((entry) => {
    if (entry === '…') {
      const dots = document.createElement('span');
      dots.className = 'search-page-dots';
      dots.textContent = '…';
      nav.append(dots);
    } else if (entry === current) {
      const span = document.createElement('span');
      span.className = 'search-page-current';
      span.setAttribute('aria-current', 'page');
      span.textContent = String(entry);
      nav.append(span);
    } else {
      nav.append(makeLink(String(entry), entry, 'search-page-link'));
    }
  });

  if (current < total) {
    nav.append(makeLink('Next', current + 1, 'search-page-link search-page-next'));
  }

  return nav;
}

function readBlockConfig(block) {
  const rows = [...block.children];
  const link = rows[0]?.querySelector('a');
  const indexUrl = link ? link.getAttribute('href') : '/query-index.json';
  const placeholder = rows[1]?.textContent.trim() || 'Search …';
  const submitLabel = rows[2]?.textContent.trim() || 'Search';
  return { indexUrl, placeholder, submitLabel };
}

export default async function decorate(block) {
  const { indexUrl, placeholder, submitLabel } = readBlockConfig(block);
  block.textContent = '';

  const form = document.createElement('form');
  form.className = 'search-form';
  form.setAttribute('role', 'search');
  form.method = 'get';
  form.action = window.location.pathname;

  const label = document.createElement('label');
  label.className = 'search-label';

  const srText = document.createElement('span');
  srText.className = 'search-sr-only';
  srText.textContent = 'Search for:';

  const input = document.createElement('input');
  input.type = 'search';
  input.name = 's';
  input.className = 'search-field';
  input.placeholder = placeholder;

  label.append(srText, input);

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'search-submit';
  submit.textContent = submitLabel;

  form.append(label, submit);

  const resultsContainer = document.createElement('div');
  resultsContainer.className = 'search-results';

  block.append(form, resultsContainer);

  async function render(query, page, pushHistory = false, browseAll = false) {
    input.value = query;
    if (pushHistory) {
      window.history.pushState({}, '', buildSearchUrl(query, page, browseAll));
    }

    resultsContainer.textContent = '';
    if (!query && !browseAll) return;

    const entries = await fetchIndex(indexUrl);
    const matches = filterEntries(entries, query, browseAll);

    if (!matches.length) {
      const empty = document.createElement('div');
      empty.className = 'search-empty';
      empty.textContent = 'Sorry, no results were found.';
      resultsContainer.append(empty);
      return;
    }

    const totalPages = Math.ceil(matches.length / PAGE_SIZE);
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;
    const slice = matches.slice(start, start + PAGE_SIZE);

    slice.forEach((item) => {
      resultsContainer.append(createResultArticle(item));
    });

    const pagination = createPaginationNav(query, safePage, totalPages, (q, p, all) => {
      render(q, p, true, all);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, browseAll);
    if (pagination) {
      resultsContainer.append(pagination);
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    render(input.value.trim(), 1, true, true);
  });

  window.addEventListener('popstate', () => {
    const { query, page, browseAll } = getSearchParams();
    render(query, page, false, browseAll);
  });

  const initial = getSearchParams();
  await render(initial.query, initial.page, false, initial.browseAll);
}
