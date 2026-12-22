/* eslint-disable */
/* global WebImporter */
// Import script for the "content-page" template (generated from tools/importer/page-templates.json).

import heroBannerParser from './parsers/hero-banner.js';
import carouselStatsParser from './parsers/carousel-stats.js';
import tabsGrantParser from './parsers/tabs-grant.js';
import cardsFoundationParser from './parsers/cards-foundation.js';
import cardsTopicParser from './parsers/cards-topic.js';
import carouselNewsParser from './parsers/carousel-news.js';
import cardsNewsParser from './parsers/cards-news.js';
import columnsMediaParser from './parsers/columns-media.js';
import cardsHighlightParser from './parsers/cards-highlight.js';
import columnsBenefitsParser from './parsers/columns-benefits.js';
import accordionFaqParser from './parsers/accordion-faq.js';
import columnsIntroParser from './parsers/columns-intro.js';
import cardsLeadershipParser from './parsers/cards-leadership.js';
import newsFilterParser from './parsers/news-filter.js';
import timelineParser from './parsers/timeline.js';
import embedVideoParser from './parsers/embed-video.js';
import carouselStewardshipParser from './parsers/carousel-stewardship.js';
import tableLegalParser from './parsers/table-legal.js';
import cardsImageOverlayParser from './parsers/cards-image-overlay.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';
import pageCorrectionsTransformer from './transformers/reynoldsamerican-page-corrections.js';

const PAGE_TEMPLATE = {
  "name": "content-page",
  "urls": [
    "https://www.reynoldsamerican.com/american-snuff-trust/",
    "https://www.reynoldsamerican.com/besupplier-partnership-platform/",
    "https://www.reynoldsamerican.com/beyond-nicotine/",
    "https://www.reynoldsamerican.com/building-brands/",
    "https://www.reynoldsamerican.com/careers/",
    "https://www.reynoldsamerican.com/environment/",
    "https://www.reynoldsamerican.com/esg-reports/",
    "https://www.reynoldsamerican.com/growing-a-smokeless-america/",
    "https://www.reynoldsamerican.com/leadership/",
    "https://www.reynoldsamerican.com/media-center/",
    "https://www.reynoldsamerican.com/our-commitment-to-underage-access-prevention/",
    "https://www.reynoldsamerican.com/our-history/",
    "https://www.reynoldsamerican.com/our-responsibility/",
    "https://www.reynoldsamerican.com/our-values/",
    "https://www.reynoldsamerican.com/product-stewardship/",
    "https://www.reynoldsamerican.com/reducing-harm/",
    "https://www.reynoldsamerican.com/responsible-marketing/",
    "https://www.reynoldsamerican.com/responsible-nicotine-regulation/",
    "https://www.reynoldsamerican.com/retailer-compliance/",
    "https://www.reynoldsamerican.com/reynolds-foundation/",
    "https://www.reynoldsamerican.com/santa-fe-foundation/",
    "https://www.reynoldsamerican.com/societal-impact/",
    "https://www.reynoldsamerican.com/the-latest-facts/",
    "https://www.reynoldsamerican.com/thriving-communities/",
    "https://www.reynoldsamerican.com/who-we-are/",
    "https://www.reynoldsamerican.com/world-class-science/"
  ],
  "description": "Section landing page with hero banner, media-and-text columns, card grids and a discover-more topic band",
  "blocks": [
    {
      "name": "hero-banner",
      "instances": [
        "main > section.hero.gradient-with-image",
        "main > div.wp-block-cover.has-parallax"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/american-snuff-trust/": [
          "body > div > main > section.hero.gradient-with-image"
        ],
        "https://www.reynoldsamerican.com/careers/": [
          "body > div > main > div.wp-block-cover.is-light.has-parallax"
        ],
        "https://www.reynoldsamerican.com/growing-a-smokeless-america/": [
          "body > div > main > div.wp-block-cover.has-parallax"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "body > div > main > section.hero.gradient-with-image"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > section.hero.gradient-with-image"
        ]
      }
    },
    {
      "name": "carousel-stats",
      "instances": [
        "main > div.tc-hero-slider"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/american-snuff-trust/": [
          "body > div > main > div.tc-hero-slider"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "body > div > main > div.tc-hero-slider"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > div.tc-hero-slider"
        ]
      }
    },
    {
      "name": "tabs-grant",
      "instances": [
        "main > div.tabbed-data > div > div.tabset"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/american-snuff-trust/": [
          "body > div > main > div.tabbed-data > div > div.tabset"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "body > div > main > div.tabbed-data > div > div.tabset"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > div.tabbed-data > div > div.tabset"
        ]
      }
    },
    {
      "name": "cards-foundation",
      "instances": [
        "main > div.foundation-giving > div > div.row"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/american-snuff-trust/": [
          "body > div > main > div.foundation-giving > div > div.row"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "body > div > main > div.foundation-giving > div > div.row"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > div.foundation-giving > div > div.row"
        ],
        "https://www.reynoldsamerican.com/thriving-communities/": [
          "body > div > main > div.foundation-giving > div > div.row"
        ]
      }
    },
    {
      "name": "cards-topic",
      "instances": [
        "main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/american-snuff-trust/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/besupplier-partnership-platform/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/beyond-nicotine/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/building-brands/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/careers/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-medium.ra-section--pb-medium.ra-section--narrow"
        ],
        "https://www.reynoldsamerican.com/environment/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/esg-reports/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/growing-a-smokeless-america/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/leadership/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-medium.ra-section--pb-medium.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/media-center/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/our-history/": [
          "body > div > main > div > section"
        ],
        "https://www.reynoldsamerican.com/our-responsibility/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/our-values/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/product-stewardship/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/reducing-harm/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/societal-impact/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/thriving-communities/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/who-we-are/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ],
        "https://www.reynoldsamerican.com/world-class-science/": [
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-none.ra-section--pb-none.ra-section--contained"
        ]
      }
    },
    {
      "name": "carousel-news",
      "instances": [
        "main section.news-category-block > div.news-slider-wrapper",
        "main > section > div.news-slider-wrapper"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/our-history/": [
          "body > div > main > div > div.wp-block-group.anniversary__intro.is-layout-flow.wp-block-group-is-layout-flow > div.video-carousel"
        ],
        "https://www.reynoldsamerican.com/american-snuff-trust/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/besupplier-partnership-platform/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/beyond-nicotine/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/building-brands/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/environment/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/esg-reports/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/growing-a-smokeless-america/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/leadership/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/media-center/": [
          "body > div > main > section:nth-child(5) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(7) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(9) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(11) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(13) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(15) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(17) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(19) > div.news-slider-wrapper",
          "body > div > main > section:nth-child(21) > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/our-commitment-to-underage-access-prevention/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/our-responsibility/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/our-values/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/product-stewardship/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/reducing-harm/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/responsible-marketing/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/responsible-nicotine-regulation/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/retailer-compliance/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/societal-impact/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/the-latest-facts/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/thriving-communities/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/who-we-are/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ],
        "https://www.reynoldsamerican.com/world-class-science/": [
          "body > div > main > section.news-category-block.container > div.news-slider-wrapper"
        ]
      }
    },
    {
      "name": "cards-news",
      "instances": [
        "main > section.featured-articles-block > div"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/media-center/": [
          "body > div > main > section.featured-articles-block > div"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "main > div.wp-block-media-text.has-background",
        "main > div.uap-marketing-principles > div > div.card-five"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/careers/": [
          "body > div > main > div.wp-block-media-text.is-stacked-on-mobile.has-gray-100-background-color.has-background",
          "body > div > main > section.ra-section.ra-section--pt-small.ra-section--pb-small.ra-section--narrow > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-7387b849.wp-block-columns-is-layout-flex",
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-medium.ra-section--pb-medium.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-7387b849.wp-block-columns-is-layout-flex",
          "body > div > main > section.ra-section.ra-section--pt-small.ra-section--pb-medium.ra-section--narrow > div > div > section"
        ],
        "https://www.reynoldsamerican.com/environment/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section:nth-child(5)",
          "body > div > main > section:nth-child(6)",
          "body > div > main > section:nth-child(7)"
        ],
        "https://www.reynoldsamerican.com/esg-reports/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section:nth-child(4)"
        ],
        "https://www.reynoldsamerican.com/growing-a-smokeless-america/": [
          "body > div > main > section:nth-child(6)",
          "body > div > main > section:nth-child(7)",
          "body > div > main > section:nth-child(8)",
          "body > div > main > section:nth-child(9)",
          "body > div > main > section:nth-child(10)"
        ],
        "https://www.reynoldsamerican.com/media-center/": [
          "body > div > main > section.general-content.bg-white"
        ],
        "https://www.reynoldsamerican.com/our-commitment-to-underage-access-prevention/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section.ra-section.ra-section--pt-none.ra-section--pb-none.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-8f4f1671.wp-block-columns-is-layout-flex"
        ],
        "https://www.reynoldsamerican.com/our-history/": [
          "body > div > main > div > div.wp-block-group.anniversary__intro.is-layout-flow.wp-block-group-is-layout-flow > section:nth-child(1)",
          "body > div > main > div > div.wp-block-group.anniversary__intro.is-layout-flow.wp-block-group-is-layout-flow > section:nth-child(3)",
          "body > div > main > div > div.wp-block-group.anniversary__intro.is-layout-flow.wp-block-group-is-layout-flow > section:nth-child(4)",
          "body > div > main > div > div.wp-block-group.anniversary__intro.is-layout-flow.wp-block-group-is-layout-flow > section:nth-child(5)"
        ],
        "https://www.reynoldsamerican.com/product-stewardship/": [
          "body > div > main > section.general-content.bg-gray"
        ],
        "https://www.reynoldsamerican.com/responsible-marketing/": [
          "body > div > main > div.uap-marketing-principles > div > div.card-five",
          "body > div > main > section.ra-section.ra-section--pt-none.ra-section--pb-none.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-8f4f1671.wp-block-columns-is-layout-flex"
        ],
        "https://www.reynoldsamerican.com/responsible-nicotine-regulation/": [
          "body > div > main > section:nth-child(4) > div > div > table > tbody > tr:nth-child(1)",
          "body > div > main > section:nth-child(4) > div > div > table > tbody > tr:nth-child(2)",
          "body > div > main > section:nth-child(4) > div > div > table > tbody > tr:nth-child(3)",
          "body > div > main > section.ra-section.ra-section--pt-none.ra-section--pb-none.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-8f4f1671.wp-block-columns-is-layout-flex"
        ],
        "https://www.reynoldsamerican.com/retailer-compliance/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section:nth-child(4)",
          "body > div > main > section.ra-section.ra-section--pt-none.ra-section--pb-none.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-8f4f1671.wp-block-columns-is-layout-flex"
        ],
        "https://www.reynoldsamerican.com/reynolds-foundation/": [
          "#grant-category-columns",
          "body > div > main > section:nth-child(8) > div > div > div"
        ],
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "body > div > main > section:nth-child(9) > div > div > div"
        ],
        "https://www.reynoldsamerican.com/societal-impact/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section:nth-child(5)",
          "body > div > main > section:nth-child(6)",
          "body > div > main > section:nth-child(7)"
        ],
        "https://www.reynoldsamerican.com/the-latest-facts/": [
          "body > div > main > section:nth-child(3)",
          "body > div > main > section:nth-child(4)",
          "body > div > main > section.ra-section.ra-section--pt-none.ra-section--pb-none.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-8f4f1671.wp-block-columns-is-layout-flex"
        ],
        "https://www.reynoldsamerican.com/world-class-science/": [
          "body > div > main > section.general-content.bg-gray",
          "body > div > main > section:nth-child(4)"
        ]
      }
    },
    {
      "name": "cards-highlight",
      "instances": [
        "main > div.circle-image-columns",
        "main > div.uap-marketing-principles > div > div.top-row",
        "main > div.uap-two-column-grid",
        "main > section.two-column-cta > div"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/careers/": [
          "body > div > main > section:nth-child(5)",
          "body > div > main > section.ra-section.ra-section--bg-gray-100.ra-section--pt-small.ra-section--pb-small.ra-section--contained > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-7387b849.wp-block-columns-is-layout-flex"
        ],
        "https://www.reynoldsamerican.com/growing-a-smokeless-america/": [
          "body > div > main > section:nth-child(5)"
        ],
        "https://www.reynoldsamerican.com/media-center/": [
          "body > div > main > section.two-column-cta > div"
        ],
        "https://www.reynoldsamerican.com/responsible-marketing/": [
          "body > div > main > div.uap-marketing-principles > div > div.top-row",
          "body > div > main > div.uap-two-column-grid"
        ],
        "https://www.reynoldsamerican.com/responsible-nicotine-regulation/": [
          "body > div > main > div.circle-image-columns"
        ],
        "https://www.reynoldsamerican.com/thriving-communities/": [
          "body > div > main > div.circle-image-columns.has-custom-css.wp-custom-css-27d9bc82",
          "#tc-giving-columns"
        ]
      }
    },
    {
      "name": "columns-benefits",
      "instances": [],
      "pageInstances": {
        "https://www.reynoldsamerican.com/careers/": [
          "body > div > main > section:nth-child(9) > div > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-7387b849.wp-block-columns-is-layout-flex > div > div.wp-block-columns.is-layout-flex.wp-container-core-columns-is-layout-7387b849.wp-block-columns-is-layout-flex"
        ]
      }
    },
    {
      "name": "accordion-faq",
      "instances": [
        "main div.accordion:not(.mobile-tabs-accordion) > div.container > div.accordion-row"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/careers/": [
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(1)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(2)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(3)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(4)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(5)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(6)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(7)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(8)",
          "body > div > main > section:nth-child(18) > div > div > div.accordion > div > div:nth-child(9)"
        ],
        "https://www.reynoldsamerican.com/media-center/": [
          "body > div > main > div.accordion > div > div:nth-child(1)",
          "body > div > main > div.accordion > div > div:nth-child(2)",
          "body > div > main > div.accordion > div > div:nth-child(3)"
        ]
      }
    },
    {
      "name": "columns-intro",
      "instances": [
        "main > section.general-content.bg-white.thr-special-second-column"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/environment/": [
          "body > div > main > section.general-content.bg-white.thr-special-second-column"
        ],
        "https://www.reynoldsamerican.com/esg-reports/": [
          "body > div > main > section.general-content.bg-white.thr-special-second-column"
        ],
        "https://www.reynoldsamerican.com/product-stewardship/": [
          "body > div > main > section.general-content.bg-white.thr-special-second-column"
        ],
        "https://www.reynoldsamerican.com/reducing-harm/": [
          "body > div > main > section.general-content.bg-white.thr-special-second-column"
        ],
        "https://www.reynoldsamerican.com/societal-impact/": [
          "body > div > main > section.general-content.bg-white.thr-special-second-column"
        ]
      }
    },
    {
      "name": "cards-leadership",
      "instances": [
        "main > section.leadership-section"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/leadership/": [
          "body > div > main > section.leadership-section"
        ]
      }
    },
    {
      "name": "news-filter",
      "instances": [],
      "pageInstances": {
        "https://www.reynoldsamerican.com/media-center/": [
          "#news-category-dropdown"
        ]
      }
    },
    {
      "name": "timeline",
      "instances": [
        "main div.anniversary__subnav",
        "main div.anniversary__intro div.video-slide-nav > ul"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/our-history/": [
          "body > div > main > div > div.fixed-on-scroll > div.anniversary__subnav",
          "body > div > main > div > div.wp-block-group.anniversary__intro.is-layout-flow.wp-block-group-is-layout-flow > div > div > div.video-slide-nav > ul",
          "#establishing-the-foundation",
          "#growth-expansion-progression",
          "#transforming-in-a-new-era"
        ]
      }
    },
    {
      "name": "embed-video",
      "instances": [],
      "pageInstances": {
        "https://www.reynoldsamerican.com/our-values/": [
          "body > div > main > section.ra-section.ra-section--pt-small.ra-section--pb-small.ra-section--narrow"
        ]
      }
    },
    {
      "name": "carousel-stewardship",
      "instances": [
        "main > div.ei-footer-slideshow > div > div.ei-footer-slideshow-container"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/product-stewardship/": [
          "body > div > main > div.ei-footer-slideshow > div > div.ei-footer-slideshow-container.slick-initialized.slick-slider"
        ]
      }
    },
    {
      "name": "table-legal",
      "instances": [
        "main > section.general-content.bg-white.no-padding.container.dark > div > div > table"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/retailer-compliance/": [
          "body > div > main > section.general-content.bg-white.no-padding.container.dark > div > div > table"
        ]
      }
    },
    {
      "name": "cards-image-overlay",
      "instances": [],
      "pageInstances": {
        "https://www.reynoldsamerican.com/santa-fe-foundation/": [
          "#grant-images"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "page-title",
      "name": "page title",
      "selector": [
        "main > section.smallhero"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": [
        "main > section.smallhero > div.container"
      ]
    },
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "main > section.hero.gradient-with-image",
        "main > div.wp-block-cover"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "stats-slider",
      "name": "stats slider",
      "selector": [
        "main > div.tc-hero-slider"
      ],
      "style": "light-blue",
      "blocks": [
        "carousel-stats"
      ],
      "defaultContent": []
    },
    {
      "id": "content-white",
      "name": "general content",
      "selector": [
        "main > section.general-content.bg-white",
        "main > section.title-break",
        "main > section.leadership-section",
        "main > section.featured-articles-block",
        "main > section.two-column-cta",
        "main > p.wp-block-paragraph",
        "main > p",
        "main > figure.wp-block-image",
        "main > div.wp-block-cover.is-light",
        "main > div.uap-marketing-principles",
        "main > div.uap-two-column-grid",
        "main > div.circle-image-columns:not(.has-custom-css)",
        "main > div.ei-footer-slideshow-nav"
      ],
      "style": null,
      "blocks": [
        "columns-media",
        "columns-intro",
        "table-legal",
        "cards-leadership",
        "cards-news",
        "cards-highlight",
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "content-grey",
      "name": "general content grey",
      "selector": [
        "main > section.general-content.bg-gray",
        "main > div.wp-block-media-text.has-gray-100-background-color",
        "main > div.risk-continuum-graph",
        "main > div.circle-image-columns.has-custom-css"
      ],
      "style": "light-grey",
      "blocks": [
        "columns-media",
        "cards-highlight"
      ],
      "defaultContent": []
    },
    {
      "id": "image-band",
      "name": "image with content",
      "selector": [
        "main > section.image-with-general-content"
      ],
      "style": "grey",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "ra-grey",
      "name": "grey band",
      "selector": [
        "main > section.ra-section.ra-section--bg-gray-100",
        "main > div.anniversary > section.ra-section.ra-section--bg-gray-100"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-topic",
        "columns-media",
        "cards-highlight"
      ],
      "defaultContent": []
    },
    {
      "id": "ra-white",
      "name": "white band",
      "selector": [
        "main > section.ra-section:not(.ra-section--bg-gray-100):not(.ra-section--bg-brand):not(.ra-section--bg-brand-light)"
      ],
      "style": null,
      "blocks": [
        "columns-media",
        "embed-video",
        "columns-benefits",
        "cards-news"
      ],
      "defaultContent": []
    },
    {
      "id": "ra-brand",
      "name": "brand band",
      "selector": [
        "main > section.ra-section.ra-section--bg-brand"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "ra-brand-light",
      "name": "brand light band",
      "selector": [
        "main > section.ra-section.ra-section--bg-brand-light",
        "main > div.esg-highlighted-text"
      ],
      "style": "brand-blue",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "tabs",
      "name": "tabs",
      "selector": [
        "main > div.tabbed-data"
      ],
      "style": null,
      "blocks": [
        "tabs-grant"
      ],
      "defaultContent": [
        "main > div.tabbed-data > div > h2"
      ]
    },
    {
      "id": "foundation",
      "name": "foundation giving",
      "selector": [
        "main > div.foundation-giving"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-foundation"
      ],
      "defaultContent": [
        "main > div.foundation-giving > div > h2"
      ]
    },
    {
      "id": "faq",
      "name": "faq",
      "selector": [
        "main > div.accordion",
        "main div.accordion:not(.mobile-tabs-accordion) > div.container > div.accordion-row"
      ],
      "style": "light-grey",
      "blocks": [
        "accordion-faq"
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
      "id": "stewardship-slides",
      "name": "stewardship slides",
      "selector": [
        "main > div.ei-footer-slideshow"
      ],
      "style": "dark",
      "blocks": [
        "carousel-stewardship"
      ],
      "defaultContent": []
    },
    {
      "id": "foundation-ids",
      "name": "foundation sections",
      "selector": [
        "#charitable-giving-headline",
        "#grant-categories",
        "#reynolds-philanthropic-headline",
        "#societal-impact",
        "#tc-giving-columns"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-highlight",
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "id-sections",
      "name": "named sections",
      "selector": [
        "#grant-category-columns",
        "#grant-images",
        "#growing-america",
        "#history",
        "#hundred-m-gifted",
        "#mission",
        "#news-category-dropdown"
      ],
      "style": null,
      "blocks": [
        "columns-media",
        "cards-image-overlay",
        "news-filter"
      ],
      "defaultContent": []
    },
    {
      "id": "history-intro",
      "name": "history intro",
      "selector": [
        "main div.anniversary > div.anniversary__subhero",
        "main div.anniversary > div.anniversary__timeline-intro"
      ],
      "style": "dark",
      "blocks": [],
      "defaultContent": []
    },
    {
      "id": "history-content",
      "name": "history content",
      "selector": [
        "main div.anniversary > div.anniversary__disclaimer",
        "main div.anniversary__intro > div.video-carousel",
        "main div.anniversary__intro > section.media-text",
        "main div.anniversary div.anniversary__subnav",
        "#establishing-the-foundation",
        "#transforming-in-a-new-era"
      ],
      "style": null,
      "blocks": [
        "timeline",
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "history-era-grey",
      "name": "history era grey",
      "selector": [
        "#growth-expansion-progression"
      ],
      "style": "light-grey",
      "blocks": [
        "timeline"
      ],
      "defaultContent": []
    },
    {
      "id": "divider",
      "name": "rainbow divider",
      "selector": [
        "main > div.rainbow-divider-dynamic",
        "main div.anniversary__color-break"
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
    "https://www.reynoldsamerican.com/american-snuff-trust/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/besupplier-partnership-platform/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/beyond-nicotine/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/building-brands/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/careers/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/environment/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/esg-reports/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/growing-a-smokeless-america/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/leadership/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal",
      "div.grid > div:nth-child(3)",
      "div.grid > div:nth-child(4)",
      "div.grid > div:nth-child(5)",
      "div.grid > div:nth-child(6)",
      "div.grid > div:nth-child(7)",
      "div.grid > div:nth-child(8)",
      "div.grid > div:nth-child(9)",
      "div.grid > div:nth-child(10)",
      "div.grid > div:nth-child(11)",
      "div.modal-box-container"
    ],
    "https://www.reynoldsamerican.com/media-center/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/our-commitment-to-underage-access-prevention/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/our-history/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal",
      "#image-modal",
      "#text-modal",
      "#tns1-item3 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns1-item3 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns1-item8 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
      "#tns1-item8 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#tns1-item14 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns1-item14 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns1-item19 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns1-item19 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns1-item22 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns1-item22 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns1-item23 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
      "#tns1-item23 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#tns1-item36 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns1-item36 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item3 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
      "#tns2-item3 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#tns2-item5 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item5 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item10 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
      "#tns2-item10 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#tns2-item14 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item14 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item15 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item15 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item18 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item18 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item19 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item19 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item21 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
      "#tns2-item21 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#tns2-item25 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > a:nth-child(1)",
      "#tns2-item25 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(2) > div:nth-child(1)",
      "#tns2-item27 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item27 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item28 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item28 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item29 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item29 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item32 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item32 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item37 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item37 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns2-item40 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns2-item40 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "#tns3-item5 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > a:nth-child(1)",
      "#tns3-item5 > div:nth-child(1) > div:nth-child(1) > div:nth-child(1) > div:nth-child(3) > div:nth-child(1)",
      "a.read-more-modal-btn",
      "div.read-more-modal-content"
    ],
    "https://www.reynoldsamerican.com/our-responsibility/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/our-values/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/product-stewardship/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "main.main > dialog:nth-child(5)",
      "main.main > dialog:nth-child(5)",
      "main.main > dialog:nth-child(7)",
      "dialog.ei-modal-popup",
      "div.video-modal",
      "div.ei-modals.gray",
      "div.ei-modals.white"
    ],
    "https://www.reynoldsamerican.com/reducing-harm/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/responsible-marketing/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/responsible-nicotine-regulation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/retailer-compliance/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/reynolds-foundation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/santa-fe-foundation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/societal-impact/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/the-latest-facts/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/thriving-communities/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/who-we-are/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/world-class-science/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ]
  }
};

const parsers = {
  'hero-banner': heroBannerParser,
  'carousel-stats': carouselStatsParser,
  'tabs-grant': tabsGrantParser,
  'cards-foundation': cardsFoundationParser,
  'cards-topic': cardsTopicParser,
  'carousel-news': carouselNewsParser,
  'cards-news': cardsNewsParser,
  'columns-media': columnsMediaParser,
  'cards-highlight': cardsHighlightParser,
  'columns-benefits': columnsBenefitsParser,
  'accordion-faq': accordionFaqParser,
  'columns-intro': columnsIntroParser,
  'cards-leadership': cardsLeadershipParser,
  'news-filter': newsFilterParser,
  'timeline': timelineParser,
  'embed-video': embedVideoParser,
  'carousel-stewardship': carouselStewardshipParser,
  'table-legal': tableLegalParser,
  'cards-image-overlay': cardsImageOverlayParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [pageCorrectionsTransformer];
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
