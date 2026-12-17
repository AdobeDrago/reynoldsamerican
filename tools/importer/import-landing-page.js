/* eslint-disable */
/* global WebImporter */
// Import script for the "landing-page" template (generated from tools/importer/page-templates.json).

import heroBannerParser from './parsers/hero-banner.js';
import columnsMediaParser from './parsers/columns-media.js';
import carouselNewsParser from './parsers/carousel-news.js';
import cardsHighlightParser from './parsers/cards-highlight.js';
import cardsTopicParser from './parsers/cards-topic.js';
import embedVideoParser from './parsers/embed-video.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "landing-page",
  "urls": [
    "https://www.reynoldsamerican.com/",
    "https://www.reynoldsamerican.com/contact/",
    "https://www.reynoldsamerican.com/growing-tomorrow/"
  ],
  "description": "Landing page with full-width hero banner, multi-block feature sections, card grids and a news carousel",
  "blocks": [
    {
      "name": "hero-banner",
      "instances": [
        "main > section.hero.padding-bottom",
        "main > section.hero.growing-tomorrow"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/": [
          "body > div > main > div:nth-child(1) > div.wp-block-cover__image-background.wp-image-4600.size-full.has-parallax",
          "body > div > main > div:nth-child(3) > div.wp-block-cover__image-background.wp-image-4153.size-full.has-parallax",
          "body > div > main > section.grid > div.grid-section"
        ],
        "https://www.reynoldsamerican.com/contact/": [
          "body > div > main > section.hero.padding-bottom"
        ],
        "https://www.reynoldsamerican.com/growing-tomorrow/": [
          "body > div > main > section.hero.growing-tomorrow"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "main > section.columns.growing-tomorrow",
        "main > section.image-with-general-content.growing-tomorrow"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/": [
          "body > div > main > section.columns.growing-tomorrow"
        ],
        "https://www.reynoldsamerican.com/contact/": [
          "body > div > main > section.general-content.bg-white.padding-bottom"
        ],
        "https://www.reynoldsamerican.com/growing-tomorrow/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section:nth-child(4)",
          "body > div > main > section:nth-child(5)",
          "body > div > main > section:nth-child(6)",
          "body > div > main > section:nth-child(7)",
          "body > div > main > section.adhoc-news.has-bg-color-dark_blue"
        ]
      }
    },
    {
      "name": "carousel-news",
      "instances": [
        "main section.news-category-block > div.news-slider-wrapper"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ]
      }
    },
    {
      "name": "cards-highlight",
      "instances": [
        "main > div.esg-3-columns",
        "main > section.two-column-cta > div"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/contact/": [
          "body > div > main > div.esg-3-columns",
          "body > div > main > section.two-column-cta > div"
        ]
      }
    },
    {
      "name": "cards-topic",
      "instances": [
        "main > section.ra-section.ra-section--bg-gray-100"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/contact/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/growing-tomorrow/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-medium.ra-section--pb-medium.ra-section--contained"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [
        "#gt-content-video > div.container > div > div"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/growing-tomorrow/": [
          "#gt-content-video > div.container > div > div"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "main > section.hero",
        "main > div.wp-block-cover"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "video",
      "name": "video",
      "selector": [
        "#gt-content-video"
      ],
      "style": "grey",
      "blocks": [
        "embed-video"
      ],
      "defaultContent": []
    },
    {
      "id": "feature-grey",
      "name": "feature columns",
      "selector": [
        "main > section.image-with-general-content.growing-tomorrow",
        "main > section.columns.growing-tomorrow",
        "#gt-learn-more"
      ],
      "style": "grey",
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "content-white",
      "name": "content",
      "selector": [
        "main > section.general-content.bg-white",
        "main > div.esg-3-columns",
        "main > section.two-column-cta",
        "main > section.grid"
      ],
      "style": null,
      "blocks": [
        "cards-highlight",
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "adhoc-news",
      "name": "news band",
      "selector": [
        "main > section.adhoc-news"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "ra-grey",
      "name": "grey band",
      "selector": [
        "main > section.ra-section.ra-section--bg-gray-100"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-topic"
      ],
      "defaultContent": []
    },
    {
      "id": "news",
      "name": "news",
      "selector": [
        "main > section.news-category-block"
      ],
      "style": null,
      "blocks": [
        "carousel-news"
      ],
      "defaultContent": [
        "main > section.news-category-block > h2",
        "main > section.news-category-block > div.news-category-description"
      ]
    },
    {
      "id": "divider",
      "name": "rainbow divider",
      "selector": [
        "main > div.rainbow-divider-dynamic"
      ],
      "style": "rainbow",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rule",
      "name": "rule",
      "selector": [
        "main > hr",
        "main > div.wp-block-spacer"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.reynoldsamerican.com/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/contact/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/growing-tomorrow/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ]
  }
};

const parsers = {
  'hero-banner': heroBannerParser,
  'columns-media': columnsMediaParser,
  'carousel-news': carouselNewsParser,
  'cards-highlight': cardsHighlightParser,
  'cards-topic': cardsTopicParser,
  'embed-video': embedVideoParser,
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
