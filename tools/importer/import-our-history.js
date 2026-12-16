/* eslint-disable */
/* global WebImporter */

// Import script for the "our-history" template (https://www.reynoldsamerican.com/our-history/).

import cardsSubnavParser from './parsers/cards-subnav.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsVideosParser from './parsers/cards-videos.js';
import cardsTimelineParser from './parsers/cards-timeline.js';
import cardsCirclesParser from './parsers/cards-circles.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "our-history",
  "urls": [
    "https://www.reynoldsamerican.com/our-history/"
  ],
  "representativeUrl": "https://www.reynoldsamerican.com/our-history/",
  "description": "Content page: our-history",
  "blocks": [
    {
      "name": "cards-subnav",
      "instances": [
        ".anniversary__subnav .anniversary__period-list"
      ]
    },
    {
      "name": "columns-media",
      "instances": [
        "section.media-text .media-text__columns"
      ]
    },
    {
      "name": "cards-videos",
      "instances": [
        "div.video-carousel .video-stories-slideshow"
      ]
    },
    {
      "name": "cards-timeline",
      "instances": [
        ".anniversary__period > .container > .anniversary__period-bottom"
      ]
    },
    {
      "name": "cards-circles",
      "instances": [
        ".wp-block-columns:has(.wp-block-cover.clickable-cover)"
      ]
    }
  ],
  "urlPattern": "/our-history/",
  "sections": [
    {
      "id": "rc1",
      "name": "Page title band",
      "selector": [
        "div.anniversary > div.anniversary__subhero",
        ".anniversary__subhero"
      ],
      "style": "dark, rainbow-bottom",
      "blocks": [],
      "defaultContent": [
        ".anniversary__subhero .container > h1"
      ]
    },
    {
      "id": "rc3",
      "name": "Sticky period sub-navigation",
      "selector": [
        "div.anniversary > div.fixed-on-scroll > div.anniversary__subnav",
        ".anniversary__subnav"
      ],
      "style": null,
      "blocks": [
        "cards-subnav"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Growing America intro (video)",
      "selector": [
        "section#growing-america.media-text",
        "#growing-america"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc5",
      "name": "Growing America video stories carousel",
      "selector": [
        "div.anniversary__intro > div.video-carousel",
        "div.video-carousel.bg-white"
      ],
      "style": null,
      "blocks": [
        "cards-videos"
      ],
      "defaultContent": []
    },
    {
      "id": "rc6",
      "name": "N.C. economy (text beside image)",
      "selector": [
        "div.anniversary__intro > section.media-text:nth-of-type(2)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc7",
      "name": "N.C. manufacturing (text beside image)",
      "selector": [
        "div.anniversary__intro > section.media-text:nth-of-type(3)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc8",
      "name": "N.C. job growth (text beside image)",
      "selector": [
        "div.anniversary__intro > section.media-text:nth-of-type(4)"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "rc9",
      "name": "Timeline title band",
      "selector": [
        "div.anniversary > div.anniversary__timeline-intro",
        ".anniversary__timeline-intro"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": [
        ".anniversary__timeline-intro .container > h2"
      ]
    },
    {
      "id": "rc10",
      "name": "Timeline period 1850 – 1918",
      "selector": [
        "#establishing-the-foundation.anniversary__period",
        "#establishing-the-foundation"
      ],
      "style": null,
      "blocks": [
        "cards-timeline"
      ],
      "defaultContent": [
        "#establishing-the-foundation .anniversary__period-top > .years",
        "#establishing-the-foundation .anniversary__period-top > .label"
      ]
    },
    {
      "id": "rc11",
      "name": "Timeline period 1918 – 1975",
      "selector": [
        "#growth-expansion-progression.anniversary__period",
        "#growth-expansion-progression"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-timeline"
      ],
      "defaultContent": [
        "#growth-expansion-progression .anniversary__period-top > .years",
        "#growth-expansion-progression .anniversary__period-top > .label"
      ]
    },
    {
      "id": "rc12",
      "name": "Timeline period 1975 – Today",
      "selector": [
        "#transforming-in-a-new-era.anniversary__period",
        "#transforming-in-a-new-era"
      ],
      "style": null,
      "blocks": [
        "cards-timeline"
      ],
      "defaultContent": [
        "#transforming-in-a-new-era .anniversary__period-top > .years",
        "#transforming-in-a-new-era .anniversary__period-top > .label"
      ]
    },
    {
      "id": "rc13",
      "name": "Informational disclaimer",
      "selector": [
        "div.anniversary > div.anniversary__disclaimer",
        ".anniversary__disclaimer"
      ],
      "style": "rainbow-bottom",
      "blocks": [],
      "defaultContent": [
        ".anniversary__disclaimer-inner > p"
      ]
    },
    {
      "id": "rc15",
      "name": "Discover more",
      "selector": [
        "div.anniversary > section.ra-section.ra-section--contained",
        "section.ra-section.ra-section--bg-gray-100.ra-section--contained"
      ],
      "style": "light-grey, split",
      "blocks": [
        "cards-circles"
      ],
      "defaultContent": [
        "section.ra-section--contained .wp-block-column > p.wp-block-paragraph"
      ]
    }
  ]
};

const parsers = {
  'cards-subnav': cardsSubnavParser,
  'columns-media': columnsMediaParser,
  'cards-videos': cardsVideosParser,
  'cards-timeline': cardsTimelineParser,
  'cards-circles': cardsCirclesParser,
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
