/* eslint-disable */
/* global WebImporter */

// Import script for the "news-listing" template (https://www.reynoldsamerican.com/news-category/press-releases/).

import cardsJumpMenuParser from './parsers/cards-jump-menu.js';
import searchInlineParser from './parsers/search-inline.js';
import cardsNewsGridParser from './parsers/cards-news-grid.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "news-listing",
  "urls": [
    "https://www.reynoldsamerican.com/news-category/press-releases/"
  ],
  "representativeUrl": "https://www.reynoldsamerican.com/news-category/press-releases/",
  "description": "To be named in naming step",
  "blocks": [
    {
      "name": "cards-jump-menu",
      "instances": [
        "div.news-filter-form > form.news-category-dropdown",
        "form.news-category-dropdown"
      ]
    },
    {
      "name": "search-inline",
      "instances": [
        "div.news-filter-form > form.news-search-form",
        "form.news-search-form"
      ]
    },
    {
      "name": "cards-news-grid",
      "instances": [
        "div.news-articles-grid",
        "main.main > div.news-articles-grid.container"
      ]
    }
  ],
  "urlPattern": "/news-category/*",
  "sections": [
    {
      "id": "rc1",
      "name": "Category title band",
      "selector": [
        "main.main > header.news-category-header",
        "header.news-category-header"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "header.news-category-header > h1.archive-title",
        "header.news-category-header > a",
        "header.news-category-header > div.taxonomy-description"
      ]
    },
    {
      "id": "rc2",
      "name": "Category jump menu and news search",
      "selector": [
        "main.main > div.news-filter-form",
        "div.news-filter-form"
      ],
      "style": "centered",
      "blocks": [
        "cards-jump-menu",
        "search-inline"
      ],
      "defaultContent": []
    },
    {
      "id": "rc3",
      "name": "Press Releases article grid (page 1)",
      "selector": [
        "main.main > div.news-articles-grid",
        "div.news-articles-grid"
      ],
      "style": null,
      "blocks": [
        "cards-news-grid"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Pagination",
      "selector": [
        "main.main > div.pagination-container",
        "div.pagination-container"
      ],
      "style": "pagination, centered",
      "blocks": [],
      "defaultContent": [
        "div.pagination-container nav.pagination .nav-links"
      ]
    }
  ]
};

const parsers = {
  'cards-jump-menu': cardsJumpMenuParser,
  'search-inline': searchInlineParser,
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
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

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
    WebImporter.rules.createMetadata(main, document);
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
