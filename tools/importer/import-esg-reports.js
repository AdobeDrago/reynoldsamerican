/* eslint-disable */
/* global WebImporter */

// Import script for the "esg-reports" template (https://www.reynoldsamerican.com/esg-reports/).

import columnsCalloutParser from './parsers/columns-callout.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsCirclesParser from './parsers/cards-circles.js';
import cardsNewsParser from './parsers/cards-news.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "esg-reports",
  "urls": [
    "https://www.reynoldsamerican.com/esg-reports/"
  ],
  "representativeUrl": "https://www.reynoldsamerican.com/esg-reports/",
  "description": "Content page: esg-reports",
  "blocks": [
    {
      "name": "columns-callout",
      "instances": [
        "section.general-content.thr-special-second-column .inner.content-row"
      ]
    },
    {
      "name": "columns-media",
      "instances": [
        "section.general-content:not(.thr-special-second-column) .inner.content-row"
      ]
    },
    {
      "name": "cards-circles",
      "instances": [
        ".wp-block-columns:has(.wp-block-cover.clickable-cover)"
      ]
    },
    {
      "name": "cards-news",
      "instances": [
        "section.news-category-block .news-slider-wrapper"
      ]
    }
  ],
  "urlPattern": "/esg-reports/",
  "sections": [
    {
      "id": "rc1",
      "name": "Page title band",
      "selector": [
        "main.main > section.smallhero",
        "section.smallhero"
      ],
      "style": "dark, rainbow-bottom",
      "blocks": [],
      "defaultContent": [
        "section.smallhero .container > h1"
      ]
    },
    {
      "id": "rc2",
      "name": "Purpose statement",
      "selector": [
        "main.main > section.general-content.thr-special-second-column",
        "section.thr-special-second-column"
      ],
      "style": null,
      "blocks": [
        "columns-callout"
      ],
      "defaultContent": []
    },
    {
      "id": "rc3",
      "name": "Guidance and reporting",
      "selector": [
        "main.main > section.general-content.bg-gray:has(.content-row)",
        "main.main > section.general-content.bg-gray:nth-of-type(3)"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Five impact areas",
      "selector": [
        "main.main > section.general-content.bg-white:not(.thr-special-second-column):has(.content-row)",
        "main.main > section.general-content.bg-white:nth-of-type(4)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc5",
      "name": "Ambitions",
      "selector": [
        "main.main > section.general-content.bg-gray:not(:has(.content-row))",
        "main.main > section.general-content.bg-gray:nth-of-type(5)"
      ],
      "style": "light-grey, centered",
      "blocks": [],
      "defaultContent": [
        "section.general-content.bg-gray:not(:has(.content-row)) .inner > h2",
        "section.general-content.bg-gray:not(:has(.content-row)) .inner > p:has(img)"
      ]
    },
    {
      "id": "rc7",
      "name": "Discover more",
      "selector": [
        "main.main > section.ra-section.ra-section--contained",
        "section.ra-section.ra-section--bg-gray-100.ra-section--contained"
      ],
      "style": "light-grey, split",
      "blocks": [
        "cards-circles"
      ],
      "defaultContent": [
        "section.ra-section--contained .wp-block-column > p.wp-block-paragraph"
      ]
    },
    {
      "id": "rc8",
      "name": "Sustainability articles",
      "selector": [
        "main.main > section.news-category-block",
        "section.news-category-block.container"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block > h2.news-category-title",
        "section.news-category-block > .news-category-description"
      ]
    },
    {
      "id": "rc9",
      "name": "Closing rule",
      "selector": [
        "main.main > hr"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc10",
      "name": "Forward-looking statements disclaimer",
      "selector": [
        "main.main > section.general-content.bg-white:has(.inner > h6)",
        "main.main > section.general-content.bg-white:nth-of-type(8)"
      ],
      "style": "disclaimer",
      "blocks": [],
      "defaultContent": [
        "section.general-content.bg-white:has(.inner > h6) .inner > h6"
      ]
    }
  ]
};

const parsers = {
  'columns-callout': columnsCalloutParser,
  'columns-media': columnsMediaParser,
  'cards-circles': cardsCirclesParser,
  'cards-news': cardsNewsParser,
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
