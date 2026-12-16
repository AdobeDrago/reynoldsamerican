/* eslint-disable */
/* global WebImporter */

// Import script for the "article" template (https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/).

import cardsAuthorParser from './parsers/cards-author.js';
import cardsNewsGridParser from './parsers/cards-news-grid.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "article",
  "urls": [
    "https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/",
    "https://www.reynoldsamerican.com/news/velo-nicotine-pouches-receive-u-s-fda-marketing-authorization/"
  ],
  "representativeUrl": "https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/",
  "description": "To be named in naming step",
  "blocks": [
    {
      "name": "cards-author",
      "instances": [
        "div.news-content-wrapper > aside.news-author",
        "aside.news-author"
      ]
    },
    {
      "name": "cards-news-grid",
      "instances": [
        "section.related-news > div.related-news-row",
        "div.related-news-row"
      ]
    }
  ],
  "urlPattern": "/news/*",
  "sections": [
    {
      "id": "rc1-a",
      "name": "Back link and featured image",
      "selector": [
        "article.news-article > div.back-link",
        "main.main > article.news-article"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "article.news-article > div.back-link",
        "article.news-article > div.news-featured-image"
      ]
    },
    {
      "id": "rc1-b",
      "name": "Article body with author aside",
      "selector": [
        "article.news-article > div.news-content-wrapper",
        "div.news-content-wrapper"
      ],
      "style": "split",
      "blocks": [
        "cards-author"
      ],
      "defaultContent": [
        "div.news-main-content > div.news-meta",
        "div.news-main-content > h1.news-title",
        "div.news-entry-content > :not(hr.wp-block-separator ~ *):not(hr.wp-block-separator):not(.wp-block-spacer)"
      ]
    },
    {
      "id": "rc1-c",
      "name": "Press release boilerplate and media contact",
      "selector": [
        "div.news-entry-content > [data-excat-after-hr]",
        "article.news-article > a"
      ],
      "style": "boilerplate",
      "blocks": [],
      "defaultContent": [
        "div.news-entry-content > hr.wp-block-separator ~ p",
        "article.news-article > a"
      ]
    },
    {
      "id": "rc2",
      "name": "Latest Articles",
      "selector": [
        "main.main > section.related-news",
        "section.related-news"
      ],
      "style": null,
      "blocks": [
        "cards-news-grid"
      ],
      "defaultContent": [
        "section.related-news > h2.related-news-title"
      ]
    }
  ]
};

const parsers = {
  'cards-author': cardsAuthorParser,
  'cards-news-grid': cardsNewsGridParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (reynoldsamerican-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

// Article page metadata (migration-work/analysis/article/authoring-analysis.json "metadata"):
// Template, Publication Date, Read Time, Author, Author Title, Category, read from each page's DOM.
const clean = (s) => (s || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

function toIsoDate(value) {
  const text = clean(value);
  const iso = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const m = text.match(/([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})/);
  if (m) {
    const month = MONTHS.findIndex((name) => name.startsWith(m[1].toLowerCase().slice(0, 3)));
    if (month >= 0) return `${m[3]}-${String(month + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`;
  }
  return text;
}

// JSON-LD (Yoast @graph) datePublished. Only readable in preprocess: the importer removes <script>.
function findDatePublished(document) {
  const nodes = [];
  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const data = JSON.parse(script.textContent);
      (Array.isArray(data) ? data : [data]).forEach((d) => {
        if (d && Array.isArray(d['@graph'])) nodes.push(...d['@graph']);
        else if (d) nodes.push(d);
      });
    } catch (e) { /* ignore malformed JSON-LD */ }
  });
  const isArticle = (n) => [].concat(n['@type'] || []).some((t) => /Article/i.test(t));
  const node = nodes.find((n) => n && n.datePublished && isArticle(n)) || nodes.find((n) => n && n.datePublished);
  if (node) return node.datePublished;
  const meta = document.querySelector('meta[property="article:published_time"]');
  return meta ? meta.getAttribute('content') : '';
}

function collectArticleMetadata(document, params) {
  const article = document.querySelector('article.news-article');
  const text = (selector) => {
    const el = article && article.querySelector(selector);
    return el ? clean(el.textContent) : '';
  };
  const categories = article
    ? [...article.classList].map((c) => (c.match(/^news_category-(.+)$/) || [])[1]).filter(Boolean)
    : [];
  return {
    Template: 'article',
    'Publication Date': toIsoDate(params.articleDatePublished || text('.news-main-content .news-meta .news-date')),
    'Read Time': text('.news-main-content .news-meta .news-read-time'),
    Author: text('aside.news-author .author-name'),
    'Author Title': text('aside.news-author .author-title'),
    Category: categories.join(', '),
  };
}

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

// Source URLs end with "/" (WordPress permalinks, and the nav links use them), so
// /who-we-are/ -> /who-we-are/index; the root / -> /index.
function documentPath(originalURL) {
  const { pathname } = new URL(originalURL);
  const rawPath = pathname.endsWith('/')
    ? `${pathname}index`
    : pathname.replace(/\.html?$/, '');
  return WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);
}

export default {
  preprocess: (payload) => {
    // JSON-LD is removed with the <script> elements before transform: read the publication date now.
    payload.params.articleDatePublished = findDatePublished(payload.document);
    // The importer removes <hr> before transform: mark the element after the boilerplate separator
    // so the boilerplate section (and the author aside move) can still find where it starts.
    payload.document.querySelectorAll('div.news-entry-content > hr.wp-block-separator').forEach((hr) => {
      const next = hr.nextElementSibling;
      if (next) next.setAttribute('data-excat-after-hr', '');
    });
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    // Read the article metadata before the parsers replace the byline and author aside.
    const articleMetadata = collectArticleMetadata(document, params);

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    const metadata = WebImporter.Blocks.getMetadata(document);
    Object.entries(articleMetadata).forEach(([key, value]) => { if (value) metadata[key] = value; });
    main.append(WebImporter.Blocks.getMetadataBlock(document, metadata));
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const path = documentPath(params.originalURL);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
