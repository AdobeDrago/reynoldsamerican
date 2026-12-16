/* eslint-disable */
/* global WebImporter */

// Import script for the "reducing-harm" template (https://www.reynoldsamerican.com/reducing-harm/).

import columnsCalloutParser from './parsers/columns-callout.js';
import cardsRiskContinuumParser from './parsers/cards-risk-continuum.js';
import cardsCirclesParser from './parsers/cards-circles.js';
import cardsNewsParser from './parsers/cards-news.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "reducing-harm",
  "urls": [
    "https://www.reynoldsamerican.com/reducing-harm/"
  ],
  "representativeUrl": "https://www.reynoldsamerican.com/reducing-harm/",
  "description": "Content page: reducing-harm",
  "blocks": [
    {
      "name": "columns-callout",
      "instances": [
        "section.general-content.thr-special-second-column .inner.content-row"
      ]
    },
    {
      "name": "cards-risk-continuum",
      "instances": [
        "main.main > div.risk-continuum-graph",
        "div.risk-continuum-graph"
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
  "urlPattern": "/reducing-harm/",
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
        "section.smallhero h1"
      ]
    },
    {
      "id": "rc2",
      "name": "THR opportunity statement",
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
      "name": "THR highlighted statement",
      "selector": [
        "main.main > div.esg-highlighted-text",
        "div.esg-highlighted-text"
      ],
      "style": "blue, centered",
      "blocks": [],
      "defaultContent": [
        "div.esg-highlighted-text > .container > p"
      ]
    },
    {
      "id": "rc4",
      "name": "Empowering Adult Smoker Choice",
      "selector": [
        "main.main > section.general-content.empowering-adult-smoker-choice",
        "section.empowering-adult-smoker-choice"
      ],
      "style": "light-grey",
      "blocks": [],
      "defaultContent": [
        "section.empowering-adult-smoker-choice .inner > h2",
        "section.empowering-adult-smoker-choice .inner > p"
      ]
    },
    {
      "id": "rc5",
      "name": "The Risk Continuum intro",
      "selector": [
        "main.main > section.general-content.bg-gray:not(.empowering-adult-smoker-choice)",
        "main.main > section.general-content.bg-gray:nth-of-type(4)"
      ],
      "style": "light-grey",
      "blocks": [],
      "defaultContent": [
        "section.general-content.bg-gray:not(.empowering-adult-smoker-choice) .inner > h2",
        "section.general-content.bg-gray:not(.empowering-adult-smoker-choice) .inner > p"
      ]
    },
    {
      "id": "rc6",
      "name": "Risk continuum graph with product pop-ups",
      "selector": [
        "main.main > div.risk-continuum-graph",
        "div.risk-continuum-graph"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-risk-continuum"
      ],
      "defaultContent": []
    },
    {
      "id": "rc8",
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
      "id": "rc9",
      "name": "Building a Smokeless World articles",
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
      "id": "rc10",
      "name": "Closing rule",
      "selector": [
        "main.main > hr"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    }
  ]
};

const parsers = {
  'columns-callout': columnsCalloutParser,
  'cards-risk-continuum': cardsRiskContinuumParser,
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
    // Charts hosted as DA media (rasterised from the source's inline SVG) keep their /media-da/
    // path: adjustImageUrls resolves it against the source origin, where it does not exist.
    main.querySelectorAll('img[src*="/media-da/"]').forEach((img) => {
      img.setAttribute('src', new URL(img.getAttribute('src'), url).pathname);
    });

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
