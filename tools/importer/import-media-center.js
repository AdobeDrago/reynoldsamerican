/* eslint-disable */
/* global WebImporter */

// Import script for the "media-center" template (https://www.reynoldsamerican.com/media-center/).

import columnsPanelsParser from './parsers/columns-panels.js';
import cardsJumpMenuParser from './parsers/cards-jump-menu.js';
import searchInlineParser from './parsers/search-inline.js';
import cardsFeaturedParser from './parsers/cards-featured.js';
import cardsNewsParser from './parsers/cards-news.js';
import cardsSocialParser from './parsers/cards-social.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import cardsCirclesParser from './parsers/cards-circles.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "media-center",
  "urls": [
    "https://www.reynoldsamerican.com/media-center/"
  ],
  "representativeUrl": "https://www.reynoldsamerican.com/media-center/",
  "description": "Content page: media-center",
  "blocks": [
    {
      "name": "columns-panels",
      "instances": [
        "section.two-column-cta > .cta-columns"
      ]
    },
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
      "name": "cards-featured",
      "instances": [
        "section.featured-articles-block > .featured-articles-container"
      ]
    },
    {
      "name": "cards-news",
      "instances": [
        "section.news-category-block .news-slider-wrapper"
      ]
    },
    {
      "name": "cards-social",
      "instances": [
        "main.main > section.general-content.bg-white .inner > div"
      ]
    },
    {
      "name": "accordion-faq",
      "instances": [
        "main.main > div.accordion",
        "div.accordion"
      ]
    },
    {
      "name": "cards-circles",
      "instances": [
        ".wp-block-columns:has(.wp-block-cover.clickable-cover)"
      ]
    }
  ],
  "urlPattern": "/media-center/",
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
      "name": "Media Inquiries",
      "selector": [
        "main.main > section.two-column-cta",
        "section.two-column-cta"
      ],
      "style": null,
      "blocks": [
        "columns-panels"
      ],
      "defaultContent": [
        "section.two-column-cta > h2.cta-title"
      ]
    },
    {
      "id": "rc3",
      "name": "Category jump menu and news search",
      "selector": [
        "#news-category-dropdown",
        "main.main > div.news-filter-form"
      ],
      "style": "centered",
      "blocks": [
        "cards-jump-menu",
        "search-inline"
      ],
      "defaultContent": []
    },
    {
      "id": "rc4",
      "name": "Latest Updates",
      "selector": [
        "main.main > section.featured-articles-block",
        "section.featured-articles-block"
      ],
      "style": null,
      "blocks": [
        "cards-featured"
      ],
      "defaultContent": [
        "section.featured-articles-block > h2.cta-title"
      ]
    },
    {
      "id": "rc5",
      "name": "Press Releases articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/press-releases/'])",
        "main.main > section.news-category-block.container:nth-of-type(4)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/press-releases/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/press-releases/']) > .news-category-description"
      ]
    },
    {
      "id": "rc6",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/press-releases/']) + hr",
        "main.main > hr:nth-of-type(1)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc7",
      "name": "For The Record articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/for-the-record/'])",
        "main.main > section.news-category-block.container:nth-of-type(5)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/for-the-record/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/for-the-record/']) > .news-category-description"
      ]
    },
    {
      "id": "rc8",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/for-the-record/']) + hr",
        "main.main > hr:nth-of-type(2)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc9",
      "name": "Features articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/features/'])",
        "main.main > section.news-category-block.container:nth-of-type(6)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/features/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/features/']) > .news-category-description"
      ]
    },
    {
      "id": "rc10",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/features/']) + hr",
        "main.main > hr:nth-of-type(3)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc11",
      "name": "Building a Smokeless World articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/building-a-smokeless-world/'])",
        "main.main > section.news-category-block.container:nth-of-type(7)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/building-a-smokeless-world/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/building-a-smokeless-world/']) > .news-category-description"
      ]
    },
    {
      "id": "rc12",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/building-a-smokeless-world/']) + hr",
        "main.main > hr:nth-of-type(4)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc13",
      "name": "Growing Community articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-community/'])",
        "main.main > section.news-category-block.container:nth-of-type(8)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-community/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-community/']) > .news-category-description"
      ]
    },
    {
      "id": "rc14",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-community/']) + hr",
        "main.main > hr:nth-of-type(5)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc15",
      "name": "Growing Responsibly articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-responsibly/'])",
        "main.main > section.news-category-block.container:nth-of-type(9)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-responsibly/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-responsibly/']) > .news-category-description"
      ]
    },
    {
      "id": "rc16",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-responsibly/']) + hr",
        "main.main > hr:nth-of-type(6)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc17",
      "name": "Growing Innovation articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-innovation/'])",
        "main.main > section.news-category-block.container:nth-of-type(10)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-innovation/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-innovation/']) > .news-category-description"
      ]
    },
    {
      "id": "rc18",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-innovation/']) + hr",
        "main.main > hr:nth-of-type(7)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc19",
      "name": "Growing Careers articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-careers/'])",
        "main.main > section.news-category-block.container:nth-of-type(11)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-careers/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-careers/']) > .news-category-description"
      ]
    },
    {
      "id": "rc20",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-careers/']) + hr",
        "main.main > hr:nth-of-type(8)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc21",
      "name": "Growing Performance articles",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-performance/'])",
        "main.main > section.news-category-block.container:nth-of-type(12)"
      ],
      "style": "news",
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-performance/']) > h2.news-category-title",
        "section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-performance/']) > .news-category-description"
      ]
    },
    {
      "id": "rc22",
      "name": "Rule",
      "selector": [
        "main.main > section.news-category-block:has(> h2.news-category-title a[href*='/news-category/growing-performance/']) + hr",
        "main.main > hr:nth-of-type(9)"
      ],
      "style": "rule",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "rc23",
      "name": "Social links",
      "selector": [
        "main.main > section.general-content.bg-white",
        "section.general-content.bg-white:not(.no-padding):not(.thr-special-second-column)"
      ],
      "style": "centered",
      "blocks": [
        "cards-social"
      ],
      "defaultContent": []
    },
    {
      "id": "rc24",
      "name": "FAQ",
      "selector": [
        "main.main > div.accordion",
        "div.accordion"
      ],
      "style": null,
      "blocks": [
        "accordion-faq"
      ],
      "defaultContent": []
    },
    {
      "id": "rc28",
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
    }
  ]
};

const parsers = {
  'columns-panels': columnsPanelsParser,
  'cards-jump-menu': cardsJumpMenuParser,
  'search-inline': searchInlineParser,
  'cards-featured': cardsFeaturedParser,
  'cards-news': cardsNewsParser,
  'cards-social': cardsSocialParser,
  'accordion-faq': accordionFaqParser,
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
