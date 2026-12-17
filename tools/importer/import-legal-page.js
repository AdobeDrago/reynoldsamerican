/* eslint-disable */
/* global WebImporter */
// Import script for the "legal-page" template (generated from tools/importer/page-templates.json).

import tableLegalParser from './parsers/table-legal.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "legal-page",
  "urls": [
    "https://www.reynoldsamerican.com/accessibility-statement/",
    "https://www.reynoldsamerican.com/ca-privacy-notice/",
    "https://www.reynoldsamerican.com/eeo-aa/",
    "https://www.reynoldsamerican.com/privacy-policy/"
  ],
  "description": "Long-form text page with a page title, rich text body and legal tables",
  "blocks": [
    {
      "name": "table-legal",
      "instances": [
        "main > figure.wp-block-table"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/ca-privacy-notice/": [
          "body > div > main > figure:nth-child(12)",
          "body > div > main > figure:nth-child(14)",
          "body > div > main > figure:nth-child(25)",
          "body > div > main > figure:nth-child(35)",
          "body > div > main > figure:nth-child(37)",
          "body > div > main > figure:nth-child(48)"
        ],
        "https://www.reynoldsamerican.com/privacy-policy/": [
          "body > div > main > figure:nth-child(28)",
          "body > div > main > figure:nth-child(38)"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "page",
      "name": "legal text",
      "selector": [
        "main > section.title-break",
        "main > h1.wp-block-heading"
      ],
      "style": null,
      "blocks": [
        "table-legal"
      ],
      "defaultContent": [
        "main > section.general-content",
        "main > h1",
        "main > h2",
        "main > p",
        "main > ul"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.reynoldsamerican.com/accessibility-statement/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/ca-privacy-notice/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/eeo-aa/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/privacy-policy/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ]
  }
};

const parsers = {
  'table-legal': tableLegalParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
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
// Section entries mark EVERY element their selectors match (this site repeats the same section shape
// many times on a page); the sections transformer then treats each marked element as its own section.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const targets = [];
    (section.selector || []).forEach((s) => {
      try { document.querySelectorAll(s).forEach((el) => { if (!el.hasAttribute('data-excat-section')) targets.push(el); }); } catch { /* invalid selector */ }
    });
    if (!targets.length) return section;
    targets.forEach((el) => el.setAttribute('data-excat-section', String(i)));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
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

    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    // Source URLs end with "/": /who-we-are/ is the document /who-we-are/index (same as the
    // pages already in this project), so the page keeps its URL on Edge Delivery.
    const { pathname } = new URL(params.originalURL);
    let rawPath = pathname.replace(/\.html?$/, '');
    if (rawPath === '' || rawPath === '/') rawPath = '/index';
    else if (rawPath.endsWith('/')) rawPath = `${rawPath}index`;
    const path = WebImporter.FileUtils.sanitizePath(rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
