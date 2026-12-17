/* eslint-disable */
/* global WebImporter */
// Import script for the "news-article" template (generated from tools/importer/page-templates.json).

import columnsArticleParser from './parsers/columns-article.js';
import cardsNewsParser from './parsers/cards-news.js';
import cleanupTransformer from './transformers/reynoldsamerican-cleanup.js';
import sectionsTransformer from './transformers/reynoldsamerican-sections.js';

const PAGE_TEMPLATE = {
  "name": "news-article",
  "urls": [
    "https://www.reynoldsamerican.com/driving-progress-on-our-esg-goals/",
    "https://www.reynoldsamerican.com/how-value-based-leaders-empower-teams-and-strengthen-businesses/",
    "https://www.reynoldsamerican.com/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/",
    "https://www.reynoldsamerican.com/news/american-snuff-company-grows-clarksville-workforce/",
    "https://www.reynoldsamerican.com/news/american-snuff-company-memphis-pas-2060-carbon-neutrality-declaration-of-achievement/",
    "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement-2/",
    "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement/",
    "https://www.reynoldsamerican.com/news/american-snuff-company-taylor-brothers-pas-2060-carbon-neutrality-declaration-of-achievement/",
    "https://www.reynoldsamerican.com/news/bat-working-on-potential-covid-19-vaccine-through-us-bio-tech-subsidiary/",
    "https://www.reynoldsamerican.com/news/big-brothers-big-sisters-bowl-for-kids-sake/",
    "https://www.reynoldsamerican.com/news/ceo-david-waterfield-discusses-reynolds-next-chapter-in-custom-content-from-wsj/",
    "https://www.reynoldsamerican.com/news/driving-progress-on-our-esg-goals/",
    "https://www.reynoldsamerican.com/news/empowering-responsible-vapor-product-disposal/",
    "https://www.reynoldsamerican.com/news/fda-accepts-and-files-modified-risk-tobacco-product-applications-for-camel-snus/",
    "https://www.reynoldsamerican.com/news/forsyth-tech-reynolds-american-launch-future-ready-workforce-alliance/",
    "https://www.reynoldsamerican.com/news/fortune-brand-studio-interview-the-global-bat-group-leads-the-charge-for-a-smokeless-world/",
    "https://www.reynoldsamerican.com/news/fostering-transparent-collaboration-to-reduce-tobacco-harm/",
    "https://www.reynoldsamerican.com/news/growing-tomorrow-reynolds-american-commits-to-invest-3-2-billion-by-2030-to-grow-u-s-manufacturing-and-innovation/",
    "https://www.reynoldsamerican.com/news/growth-momentum-continues-reynolds-adds-200-manufacturing-positions-to-power-smokeless-transformation/",
    "https://www.reynoldsamerican.com/news/how-reynolds-is-growing-the-triads-manufacturing-workforce/",
    "https://www.reynoldsamerican.com/news/how-the-reynolds-american-organization-is-tackling-butt-litter/",
    "https://www.reynoldsamerican.com/news/how-value-based-leaders-empower-teams-and-strengthen-businesses/",
    "https://www.reynoldsamerican.com/news/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/",
    "https://www.reynoldsamerican.com/news/mayoral-proclamation-historic-marker-dedication-recognize-r-j-reynolds-tobacco-company-150th-anniversary/",
    "https://www.reynoldsamerican.com/news/new-research-supports-the-role-of-smokeless-product-alternatives-in-tobacco-harm-reduction/",
    "https://www.reynoldsamerican.com/news/news-brief-bat-named-in-dow-jones-sustainability-index-for-19th-consecutive-year/",
    "https://www.reynoldsamerican.com/news/news-brief-bat-progresses-covid-19-candidate-vaccine-into-phase-i-human-clinical-trials/",
    "https://www.reynoldsamerican.com/news/news-brief-bat-recognized-as-a-climate-leader-by-the-financial-times/",
    "https://www.reynoldsamerican.com/news/news-brief-bat-unveils-ambitious-new-environmental-targets-in-2020-esg-report/",
    "https://www.reynoldsamerican.com/news/our-unwavering-commitment-to-underage-access-prevention/",
    "https://www.reynoldsamerican.com/news/planting-trees-for-a-better-tomorrow/",
    "https://www.reynoldsamerican.com/news/podcast-collaborative-efforts-drive-decrease-in-underage-tobacco-use/",
    "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-clears-u-s-antitrust-hurdle/",
    "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-gains-japan-antitrust-approval/",
    "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-clarksville-tn-site/",
    "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-whitaker-park-site/",
    "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-finalizes-donation-of-whitaker-park-to-local-redevelopment-group/",
    "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-submits-modified-risk-tobacco-product-applications-for-camel-snus/",
    "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-makes-significant-step-on-tobacco-harm-reduction-fda-to-continue-its-evaluation-on-modified-risk-claims-for-camel-snus/",
    "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-announces-velo-expanding-emerging-modern-oral-portfolio-and-choice-for-adult-tobacco-consumers/",
    "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-completes-pmta-submission-for-age-gated-vuse-pro-e-cigarette-platform/",
    "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-expands-portfolio-with-introduction-of-sensa-a-zero-nicotine-option-for-adult-tobacco-and-vapor-consumers/",
    "https://www.reynoldsamerican.com/news/rai-board-declares-quarterly-cash-dividend-susan-cameron-elected-non-executive-chairman/",
    "https://www.reynoldsamerican.com/news/rai-continues-positive-business-momentum-in-the-first-quarter-of-2017/",
    "https://www.reynoldsamerican.com/news/rai-post-acquisition-leadership-team-announced/",
    "https://www.reynoldsamerican.com/news/rai-reports-strong-growth-in-fourth-quarter-and-full-year-2016-earnings/",
    "https://www.reynoldsamerican.com/news/rai-shareholders-approve-proposals-in-connection-with-proposed-acquisition-by-bat/",
    "https://www.reynoldsamerican.com/news/rai-to-release-1q17-results-on-may-3/",
    "https://www.reynoldsamerican.com/news/rai-to-release-4q16-results-on-feb-9/",
    "https://www.reynoldsamerican.com/news/reducing-emissions-in-operations/",
    "https://www.reynoldsamerican.com/news/reynolds-american-and-its-employees-donated-13-million-to-nonprofits-in-2016/",
    "https://www.reynoldsamerican.com/news/reynolds-american-announced-as-a-sponsor-of-truage/",
    "https://www.reynoldsamerican.com/news/reynolds-american-announces-entry-into-merger-agreement-with-british-american-tobacco/",
    "https://www.reynoldsamerican.com/news/reynolds-american-celebrates-families-with-announcement-of-new-parental-leave-policy/",
    "https://www.reynoldsamerican.com/news/reynolds-american-companies-file-complaint-challenging-pmta-rule/",
    "https://www.reynoldsamerican.com/news/reynolds-american-employees-commemorate-150th-anniversary-by-sealing-time-capsule-in-tobaccoville-nc/",
    "https://www.reynoldsamerican.com/news/reynolds-american-expands-manufacturing-workforce-at-american-snuff-company-in-clarksville/",
    "https://www.reynoldsamerican.com/news/reynolds-american-featured-in-politico-focus-when-tradition-meets-transformation/",
    "https://www.reynoldsamerican.com/news/reynolds-american-foundation-answers-call-to-support-american-red-cross-efforts-in-texas/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-appointment-of-wade-huckabee-as-svp-strategy-transformation/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-changes-in-u-s-manufacturing-operations/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-notice-of-special-meeting-of-shareholders/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-site-operations-expansion-at-asc-clarksville-facility/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-certified-as-a-great-place-to-work/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-executive-aaron-gwinner-wins-2021-cio-of-the-year-orbie-award/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-lauded-as-elite-8-top-category-winner-as-part-of-achievers-50-most-engaged-workplaces-in-north-america/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-named-as-one-of-the-best-workplaces-for-manufacturing-production-by-fortune-magazine/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-progresses-on-esg-journey-by-transitioning-to-hybrid-and-electric-vehicle-fleet/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/",
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-submits-premarket-tobacco-product-application-for-vuse-products/",
    "https://www.reynoldsamerican.com/news/reynolds-american-launch-of-3-2b-investment-in-future-ready-u-s-manufacturing-and-american-jobs-in-sponsored-content-from-semafor/",
    "https://www.reynoldsamerican.com/news/reynolds-american-named-a-2026-gold-employer-on-the-where-you-work-matters-list/",
    "https://www.reynoldsamerican.com/news/reynolds-american-organization-announces-appointment-of-dawn-marie-hutchinson-as-chief-information-officer/",
    "https://www.reynoldsamerican.com/news/reynolds-american-organization-collaborates-with-second-harvest-food-bank-and-happy-dirt-to-improve-food-insecurity-and-promote-farmer-livelihood/",
    "https://www.reynoldsamerican.com/news/reynolds-american-supports-expansion-of-fresh-food-access-and-farmer-livelihood-efforts-in-north-carolina/",
    "https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/",
    "https://www.reynoldsamerican.com/news/reynolds-announces-key-senior-leadership-appointments/",
    "https://www.reynoldsamerican.com/news/reynolds-announces-plans-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/",
    "https://www.reynoldsamerican.com/news/reynolds-announces-senior-leadership-appointments/",
    "https://www.reynoldsamerican.com/news/reynolds-announces-two-senior-leadership-appointments/",
    "https://www.reynoldsamerican.com/news/reynolds-breaks-ground-on-waterhub-facility-in-tobaccoville-n-c/",
    "https://www.reynoldsamerican.com/news/reynolds-completes-2020-pmta-submissions-with-vuse-alto-e-cigarette-applications/",
    "https://www.reynoldsamerican.com/news/reynolds-executive-aaron-gwinner-named-consumer-goods-technology-cio-of-the-year/",
    "https://www.reynoldsamerican.com/news/reynolds-executive-bernd-meyer-named-business-intelligence-group-sustainability-award-recipient/",
    "https://www.reynoldsamerican.com/news/reynolds-executive-wade-huckabee-named-2025-visionary-by-consumer-goods-technology/",
    "https://www.reynoldsamerican.com/news/reynolds-facilities-earn-alliance-for-water-stewardship-certification/",
    "https://www.reynoldsamerican.com/news/reynolds-files-lawsuit-in-california-to-protect-its-lawful-non-menthol-products/",
    "https://www.reynoldsamerican.com/news/reynolds-named-recipient-of-seal-business-sustainability-award-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/",
    "https://www.reynoldsamerican.com/news/reynolds-opens-advanced-water-recycling-facility-tobaccoville/",
    "https://www.reynoldsamerican.com/news/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/",
    "https://www.reynoldsamerican.com/news/reynolds-partners-with-custom-content-from-wsj-to-spotlight-innovation-and-sustainability/",
    "https://www.reynoldsamerican.com/news/reynolds-response-to-senator-wydens-request-for-comment/",
    "https://www.reynoldsamerican.com/news/reynolds-response-to-senators-request-for-comment/",
    "https://www.reynoldsamerican.com/news/reynolds-submits-comment-on-fda-draft-guidance-for-flavored-ends/",
    "https://www.reynoldsamerican.com/news/reynolds-submits-first-velo-dissolvable-nicotine-lozenge-premarket-tobacco-product-applications/",
    "https://www.reynoldsamerican.com/news/reynolds-submits-second-and-third-complete-premarket-tobacco-product-applications/",
    "https://www.reynoldsamerican.com/news/reynolds-tobaccoville-facility-earns-alliance-for-water-stewardship-certification/",
    "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-announces-major-recycling-milestone/",
    "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-donation-supports-establishment-of-hurricane-relief-partnership-for-carolina-sustainable-farms/",
    "https://www.reynoldsamerican.com/news/second-year-in-a-row-reynolds-american-certified-as-a-great-place-to-work/",
    "https://www.reynoldsamerican.com/news/stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification/",
    "https://www.reynoldsamerican.com/news/supporting-u-s-tobacco-farmers-to-thrive/",
    "https://www.reynoldsamerican.com/news/sustainable-farming-for-u-s-tobacco-farmers/",
    "https://www.reynoldsamerican.com/news/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/",
    "https://www.reynoldsamerican.com/news/the-path-to-tobacco-harm-reduction/",
    "https://www.reynoldsamerican.com/news/trade-marketing-team-helping-those-in-need/",
    "https://www.reynoldsamerican.com/news/urgent-voluntary-product-recall-of-vuse-vibe-power-units/",
    "https://www.reynoldsamerican.com/news/velo-nicotine-pouches-receive-u-s-fda-marketing-authorization/",
    "https://www.reynoldsamerican.com/news/velo-pouch-premarket-tobacco-applications-submitted-to-fda-for-review-by-reynolds/",
    "https://www.reynoldsamerican.com/news/vuse-premarket-tobacco-product-application-filed-for-substantive-review-by-the-fda/",
    "https://www.reynoldsamerican.com/our-unwavering-commitment-to-underage-access-prevention/",
    "https://www.reynoldsamerican.com/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/",
    "https://www.reynoldsamerican.com/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/",
    "https://www.reynoldsamerican.com/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/",
    "https://www.reynoldsamerican.com/the-path-to-tobacco-harm-reduction/"
  ],
  "description": "Article page with title, byline sidebar and rich text body, followed by a related news card list",
  "blocks": [
    {
      "name": "columns-article",
      "instances": [
        "main > article > div.news-content-wrapper"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/driving-progress-on-our-esg-goals/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/how-value-based-leaders-empower-teams-and-strengthen-businesses/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-grows-clarksville-workforce/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-memphis-pas-2060-carbon-neutrality-declaration-of-achievement/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement-2/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-taylor-brothers-pas-2060-carbon-neutrality-declaration-of-achievement/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/bat-working-on-potential-covid-19-vaccine-through-us-bio-tech-subsidiary/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/big-brothers-big-sisters-bowl-for-kids-sake/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/ceo-david-waterfield-discusses-reynolds-next-chapter-in-custom-content-from-wsj/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/driving-progress-on-our-esg-goals/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/empowering-responsible-vapor-product-disposal/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/fda-accepts-and-files-modified-risk-tobacco-product-applications-for-camel-snus/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/forsyth-tech-reynolds-american-launch-future-ready-workforce-alliance/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/fortune-brand-studio-interview-the-global-bat-group-leads-the-charge-for-a-smokeless-world/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/fostering-transparent-collaboration-to-reduce-tobacco-harm/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/growing-tomorrow-reynolds-american-commits-to-invest-3-2-billion-by-2030-to-grow-u-s-manufacturing-and-innovation/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/growth-momentum-continues-reynolds-adds-200-manufacturing-positions-to-power-smokeless-transformation/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/how-reynolds-is-growing-the-triads-manufacturing-workforce/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/how-the-reynolds-american-organization-is-tackling-butt-litter/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/how-value-based-leaders-empower-teams-and-strengthen-businesses/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/mayoral-proclamation-historic-marker-dedication-recognize-r-j-reynolds-tobacco-company-150th-anniversary/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/new-research-supports-the-role-of-smokeless-product-alternatives-in-tobacco-harm-reduction/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-named-in-dow-jones-sustainability-index-for-19th-consecutive-year/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-progresses-covid-19-candidate-vaccine-into-phase-i-human-clinical-trials/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-recognized-as-a-climate-leader-by-the-financial-times/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-unveils-ambitious-new-environmental-targets-in-2020-esg-report/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/our-unwavering-commitment-to-underage-access-prevention/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/planting-trees-for-a-better-tomorrow/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/podcast-collaborative-efforts-drive-decrease-in-underage-tobacco-use/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-clears-u-s-antitrust-hurdle/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-gains-japan-antitrust-approval/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-clarksville-tn-site/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-whitaker-park-site/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-finalizes-donation-of-whitaker-park-to-local-redevelopment-group/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-submits-modified-risk-tobacco-product-applications-for-camel-snus/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-makes-significant-step-on-tobacco-harm-reduction-fda-to-continue-its-evaluation-on-modified-risk-claims-for-camel-snus/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-announces-velo-expanding-emerging-modern-oral-portfolio-and-choice-for-adult-tobacco-consumers/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-completes-pmta-submission-for-age-gated-vuse-pro-e-cigarette-platform/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-expands-portfolio-with-introduction-of-sensa-a-zero-nicotine-option-for-adult-tobacco-and-vapor-consumers/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-board-declares-quarterly-cash-dividend-susan-cameron-elected-non-executive-chairman/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-continues-positive-business-momentum-in-the-first-quarter-of-2017/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-post-acquisition-leadership-team-announced/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-reports-strong-growth-in-fourth-quarter-and-full-year-2016-earnings/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-shareholders-approve-proposals-in-connection-with-proposed-acquisition-by-bat/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-to-release-1q17-results-on-may-3/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/rai-to-release-4q16-results-on-feb-9/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reducing-emissions-in-operations/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-and-its-employees-donated-13-million-to-nonprofits-in-2016/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-announced-as-a-sponsor-of-truage/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-announces-entry-into-merger-agreement-with-british-american-tobacco/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-celebrates-families-with-announcement-of-new-parental-leave-policy/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-companies-file-complaint-challenging-pmta-rule/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-employees-commemorate-150th-anniversary-by-sealing-time-capsule-in-tobaccoville-nc/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-expands-manufacturing-workforce-at-american-snuff-company-in-clarksville/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-featured-in-politico-focus-when-tradition-meets-transformation/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-foundation-answers-call-to-support-american-red-cross-efforts-in-texas/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-appointment-of-wade-huckabee-as-svp-strategy-transformation/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-changes-in-u-s-manufacturing-operations/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-notice-of-special-meeting-of-shareholders/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-site-operations-expansion-at-asc-clarksville-facility/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-certified-as-a-great-place-to-work/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-executive-aaron-gwinner-wins-2021-cio-of-the-year-orbie-award/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-lauded-as-elite-8-top-category-winner-as-part-of-achievers-50-most-engaged-workplaces-in-north-america/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-named-as-one-of-the-best-workplaces-for-manufacturing-production-by-fortune-magazine/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-progresses-on-esg-journey-by-transitioning-to-hybrid-and-electric-vehicle-fleet/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-submits-premarket-tobacco-product-application-for-vuse-products/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-launch-of-3-2b-investment-in-future-ready-u-s-manufacturing-and-american-jobs-in-sponsored-content-from-semafor/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-named-a-2026-gold-employer-on-the-where-you-work-matters-list/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-organization-announces-appointment-of-dawn-marie-hutchinson-as-chief-information-officer/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-organization-collaborates-with-second-harvest-food-bank-and-happy-dirt-to-improve-food-insecurity-and-promote-farmer-livelihood/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-supports-expansion-of-fresh-food-access-and-farmer-livelihood-efforts-in-north-carolina/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-key-senior-leadership-appointments/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-plans-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-senior-leadership-appointments/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-two-senior-leadership-appointments/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-breaks-ground-on-waterhub-facility-in-tobaccoville-n-c/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-completes-2020-pmta-submissions-with-vuse-alto-e-cigarette-applications/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-executive-aaron-gwinner-named-consumer-goods-technology-cio-of-the-year/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-executive-bernd-meyer-named-business-intelligence-group-sustainability-award-recipient/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-executive-wade-huckabee-named-2025-visionary-by-consumer-goods-technology/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-facilities-earn-alliance-for-water-stewardship-certification/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-files-lawsuit-in-california-to-protect-its-lawful-non-menthol-products/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-named-recipient-of-seal-business-sustainability-award-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-opens-advanced-water-recycling-facility-tobaccoville/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-partners-with-custom-content-from-wsj-to-spotlight-innovation-and-sustainability/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-response-to-senator-wydens-request-for-comment/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-response-to-senators-request-for-comment/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-submits-comment-on-fda-draft-guidance-for-flavored-ends/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-submits-first-velo-dissolvable-nicotine-lozenge-premarket-tobacco-product-applications/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-submits-second-and-third-complete-premarket-tobacco-product-applications/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-tobaccoville-facility-earns-alliance-for-water-stewardship-certification/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-announces-major-recycling-milestone/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-donation-supports-establishment-of-hurricane-relief-partnership-for-carolina-sustainable-farms/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/second-year-in-a-row-reynolds-american-certified-as-a-great-place-to-work/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/supporting-u-s-tobacco-farmers-to-thrive/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/sustainable-farming-for-u-s-tobacco-farmers/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/the-path-to-tobacco-harm-reduction/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/trade-marketing-team-helping-those-in-need/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/urgent-voluntary-product-recall-of-vuse-vibe-power-units/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/velo-nicotine-pouches-receive-u-s-fda-marketing-authorization/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/velo-pouch-premarket-tobacco-applications-submitted-to-fda-for-review-by-reynolds/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/news/vuse-premarket-tobacco-product-application-filed-for-substantive-review-by-the-fda/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/our-unwavering-commitment-to-underage-access-prevention/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/": [
          "body > div > main > article > div.news-content-wrapper"
        ],
        "https://www.reynoldsamerican.com/the-path-to-tobacco-harm-reduction/": [
          "body > div > main > article > div.news-content-wrapper"
        ]
      }
    },
    {
      "name": "cards-news",
      "instances": [
        "main > section.related-news > div"
      ],
      "pageInstances": {
        "https://www.reynoldsamerican.com/driving-progress-on-our-esg-goals/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/how-value-based-leaders-empower-teams-and-strengthen-businesses/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-grows-clarksville-workforce/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-memphis-pas-2060-carbon-neutrality-declaration-of-achievement/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement-2/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/american-snuff-company-taylor-brothers-pas-2060-carbon-neutrality-declaration-of-achievement/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/bat-working-on-potential-covid-19-vaccine-through-us-bio-tech-subsidiary/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/big-brothers-big-sisters-bowl-for-kids-sake/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/ceo-david-waterfield-discusses-reynolds-next-chapter-in-custom-content-from-wsj/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/driving-progress-on-our-esg-goals/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/empowering-responsible-vapor-product-disposal/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/fda-accepts-and-files-modified-risk-tobacco-product-applications-for-camel-snus/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/forsyth-tech-reynolds-american-launch-future-ready-workforce-alliance/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/fortune-brand-studio-interview-the-global-bat-group-leads-the-charge-for-a-smokeless-world/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/fostering-transparent-collaboration-to-reduce-tobacco-harm/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/growing-tomorrow-reynolds-american-commits-to-invest-3-2-billion-by-2030-to-grow-u-s-manufacturing-and-innovation/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/growth-momentum-continues-reynolds-adds-200-manufacturing-positions-to-power-smokeless-transformation/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/how-reynolds-is-growing-the-triads-manufacturing-workforce/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/how-the-reynolds-american-organization-is-tackling-butt-litter/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/how-value-based-leaders-empower-teams-and-strengthen-businesses/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/mayoral-proclamation-historic-marker-dedication-recognize-r-j-reynolds-tobacco-company-150th-anniversary/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/new-research-supports-the-role-of-smokeless-product-alternatives-in-tobacco-harm-reduction/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-named-in-dow-jones-sustainability-index-for-19th-consecutive-year/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-progresses-covid-19-candidate-vaccine-into-phase-i-human-clinical-trials/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-recognized-as-a-climate-leader-by-the-financial-times/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/news-brief-bat-unveils-ambitious-new-environmental-targets-in-2020-esg-report/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/our-unwavering-commitment-to-underage-access-prevention/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/planting-trees-for-a-better-tomorrow/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/podcast-collaborative-efforts-drive-decrease-in-underage-tobacco-use/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-clears-u-s-antitrust-hurdle/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-gains-japan-antitrust-approval/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-clarksville-tn-site/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-whitaker-park-site/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-finalizes-donation-of-whitaker-park-to-local-redevelopment-group/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-submits-modified-risk-tobacco-product-applications-for-camel-snus/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-makes-significant-step-on-tobacco-harm-reduction-fda-to-continue-its-evaluation-on-modified-risk-claims-for-camel-snus/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-announces-velo-expanding-emerging-modern-oral-portfolio-and-choice-for-adult-tobacco-consumers/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-completes-pmta-submission-for-age-gated-vuse-pro-e-cigarette-platform/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-expands-portfolio-with-introduction-of-sensa-a-zero-nicotine-option-for-adult-tobacco-and-vapor-consumers/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-board-declares-quarterly-cash-dividend-susan-cameron-elected-non-executive-chairman/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-continues-positive-business-momentum-in-the-first-quarter-of-2017/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-post-acquisition-leadership-team-announced/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-reports-strong-growth-in-fourth-quarter-and-full-year-2016-earnings/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-shareholders-approve-proposals-in-connection-with-proposed-acquisition-by-bat/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-to-release-1q17-results-on-may-3/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/rai-to-release-4q16-results-on-feb-9/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reducing-emissions-in-operations/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-and-its-employees-donated-13-million-to-nonprofits-in-2016/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-announced-as-a-sponsor-of-truage/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-announces-entry-into-merger-agreement-with-british-american-tobacco/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-celebrates-families-with-announcement-of-new-parental-leave-policy/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-companies-file-complaint-challenging-pmta-rule/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-employees-commemorate-150th-anniversary-by-sealing-time-capsule-in-tobaccoville-nc/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-expands-manufacturing-workforce-at-american-snuff-company-in-clarksville/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-featured-in-politico-focus-when-tradition-meets-transformation/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-foundation-answers-call-to-support-american-red-cross-efforts-in-texas/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-appointment-of-wade-huckabee-as-svp-strategy-transformation/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-changes-in-u-s-manufacturing-operations/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-notice-of-special-meeting-of-shareholders/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-site-operations-expansion-at-asc-clarksville-facility/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-certified-as-a-great-place-to-work/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-executive-aaron-gwinner-wins-2021-cio-of-the-year-orbie-award/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-lauded-as-elite-8-top-category-winner-as-part-of-achievers-50-most-engaged-workplaces-in-north-america/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-named-as-one-of-the-best-workplaces-for-manufacturing-production-by-fortune-magazine/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-progresses-on-esg-journey-by-transitioning-to-hybrid-and-electric-vehicle-fleet/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-inc-submits-premarket-tobacco-product-application-for-vuse-products/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-launch-of-3-2b-investment-in-future-ready-u-s-manufacturing-and-american-jobs-in-sponsored-content-from-semafor/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-named-a-2026-gold-employer-on-the-where-you-work-matters-list/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-organization-announces-appointment-of-dawn-marie-hutchinson-as-chief-information-officer/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-organization-collaborates-with-second-harvest-food-bank-and-happy-dirt-to-improve-food-insecurity-and-promote-farmer-livelihood/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-supports-expansion-of-fresh-food-access-and-farmer-livelihood-efforts-in-north-carolina/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-key-senior-leadership-appointments/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-plans-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-senior-leadership-appointments/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-announces-two-senior-leadership-appointments/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-breaks-ground-on-waterhub-facility-in-tobaccoville-n-c/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-completes-2020-pmta-submissions-with-vuse-alto-e-cigarette-applications/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-executive-aaron-gwinner-named-consumer-goods-technology-cio-of-the-year/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-executive-bernd-meyer-named-business-intelligence-group-sustainability-award-recipient/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-executive-wade-huckabee-named-2025-visionary-by-consumer-goods-technology/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-facilities-earn-alliance-for-water-stewardship-certification/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-files-lawsuit-in-california-to-protect-its-lawful-non-menthol-products/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-named-recipient-of-seal-business-sustainability-award-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-opens-advanced-water-recycling-facility-tobaccoville/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-partners-with-custom-content-from-wsj-to-spotlight-innovation-and-sustainability/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-response-to-senator-wydens-request-for-comment/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-response-to-senators-request-for-comment/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-submits-comment-on-fda-draft-guidance-for-flavored-ends/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-submits-first-velo-dissolvable-nicotine-lozenge-premarket-tobacco-product-applications/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-submits-second-and-third-complete-premarket-tobacco-product-applications/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/reynolds-tobaccoville-facility-earns-alliance-for-water-stewardship-certification/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-announces-major-recycling-milestone/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-donation-supports-establishment-of-hurricane-relief-partnership-for-carolina-sustainable-farms/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/second-year-in-a-row-reynolds-american-certified-as-a-great-place-to-work/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/supporting-u-s-tobacco-farmers-to-thrive/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/sustainable-farming-for-u-s-tobacco-farmers/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/the-path-to-tobacco-harm-reduction/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/trade-marketing-team-helping-those-in-need/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/urgent-voluntary-product-recall-of-vuse-vibe-power-units/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/velo-nicotine-pouches-receive-u-s-fda-marketing-authorization/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/velo-pouch-premarket-tobacco-applications-submitted-to-fda-for-review-by-reynolds/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/news/vuse-premarket-tobacco-product-application-filed-for-substantive-review-by-the-fda/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/our-unwavering-commitment-to-underage-access-prevention/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/": [
          "body > div > main > section > div"
        ],
        "https://www.reynoldsamerican.com/the-path-to-tobacco-harm-reduction/": [
          "body > div > main > section > div"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "article",
      "name": "article",
      "selector": [
        "main > article.news-article"
      ],
      "style": null,
      "blocks": [
        "columns-article"
      ],
      "defaultContent": []
    },
    {
      "id": "related-news",
      "name": "related news",
      "selector": [
        "main > section.related-news"
      ],
      "style": null,
      "blocks": [
        "cards-news"
      ],
      "defaultContent": [
        "main > section.related-news h2"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.reynoldsamerican.com/driving-progress-on-our-esg-goals/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/how-value-based-leaders-empower-teams-and-strengthen-businesses/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/american-snuff-company-grows-clarksville-workforce/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/american-snuff-company-memphis-pas-2060-carbon-neutrality-declaration-of-achievement/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement-2/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/american-snuff-company-pas-qualifying-explanation-statement-declaration-of-achievement/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/american-snuff-company-taylor-brothers-pas-2060-carbon-neutrality-declaration-of-achievement/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/bat-working-on-potential-covid-19-vaccine-through-us-bio-tech-subsidiary/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/big-brothers-big-sisters-bowl-for-kids-sake/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/ceo-david-waterfield-discusses-reynolds-next-chapter-in-custom-content-from-wsj/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/driving-progress-on-our-esg-goals/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/empowering-responsible-vapor-product-disposal/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/fda-accepts-and-files-modified-risk-tobacco-product-applications-for-camel-snus/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/forsyth-tech-reynolds-american-launch-future-ready-workforce-alliance/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/fortune-brand-studio-interview-the-global-bat-group-leads-the-charge-for-a-smokeless-world/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/fostering-transparent-collaboration-to-reduce-tobacco-harm/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/growing-tomorrow-reynolds-american-commits-to-invest-3-2-billion-by-2030-to-grow-u-s-manufacturing-and-innovation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/growth-momentum-continues-reynolds-adds-200-manufacturing-positions-to-power-smokeless-transformation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/how-reynolds-is-growing-the-triads-manufacturing-workforce/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/how-the-reynolds-american-organization-is-tackling-butt-litter/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/how-value-based-leaders-empower-teams-and-strengthen-businesses/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/leading-side-by-side-a-modern-approach-to-leadership-in-changing-times/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/mayoral-proclamation-historic-marker-dedication-recognize-r-j-reynolds-tobacco-company-150th-anniversary/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/new-research-supports-the-role-of-smokeless-product-alternatives-in-tobacco-harm-reduction/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/news-brief-bat-named-in-dow-jones-sustainability-index-for-19th-consecutive-year/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/news-brief-bat-progresses-covid-19-candidate-vaccine-into-phase-i-human-clinical-trials/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/news-brief-bat-recognized-as-a-climate-leader-by-the-financial-times/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/news-brief-bat-unveils-ambitious-new-environmental-targets-in-2020-esg-report/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/our-unwavering-commitment-to-underage-access-prevention/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/planting-trees-for-a-better-tomorrow/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/podcast-collaborative-efforts-drive-decrease-in-underage-tobacco-use/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-clears-u-s-antitrust-hurdle/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/proposed-bat-acquisition-of-rai-gains-japan-antitrust-approval/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-clarksville-tn-site/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/public-stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification-at-whitaker-park-site/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-finalizes-donation-of-whitaker-park-to-local-redevelopment-group/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-company-submits-modified-risk-tobacco-product-applications-for-camel-snus/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/r-j-reynolds-tobacco-makes-significant-step-on-tobacco-harm-reduction-fda-to-continue-its-evaluation-on-modified-risk-claims-for-camel-snus/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-announces-velo-expanding-emerging-modern-oral-portfolio-and-choice-for-adult-tobacco-consumers/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-completes-pmta-submission-for-age-gated-vuse-pro-e-cigarette-platform/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/r-j-reynolds-vapor-company-expands-portfolio-with-introduction-of-sensa-a-zero-nicotine-option-for-adult-tobacco-and-vapor-consumers/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-board-declares-quarterly-cash-dividend-susan-cameron-elected-non-executive-chairman/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-continues-positive-business-momentum-in-the-first-quarter-of-2017/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-post-acquisition-leadership-team-announced/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-reports-strong-growth-in-fourth-quarter-and-full-year-2016-earnings/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-shareholders-approve-proposals-in-connection-with-proposed-acquisition-by-bat/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-to-release-1q17-results-on-may-3/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/rai-to-release-4q16-results-on-feb-9/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reducing-emissions-in-operations/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-and-its-employees-donated-13-million-to-nonprofits-in-2016/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-announced-as-a-sponsor-of-truage/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-announces-entry-into-merger-agreement-with-british-american-tobacco/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-celebrates-families-with-announcement-of-new-parental-leave-policy/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-companies-file-complaint-challenging-pmta-rule/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-employees-commemorate-150th-anniversary-by-sealing-time-capsule-in-tobaccoville-nc/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-expands-manufacturing-workforce-at-american-snuff-company-in-clarksville/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-featured-in-politico-focus-when-tradition-meets-transformation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-foundation-answers-call-to-support-american-red-cross-efforts-in-texas/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-appointment-of-wade-huckabee-as-svp-strategy-transformation/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-changes-in-u-s-manufacturing-operations/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-notice-of-special-meeting-of-shareholders/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-announces-site-operations-expansion-at-asc-clarksville-facility/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-certified-as-a-great-place-to-work/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-executive-aaron-gwinner-wins-2021-cio-of-the-year-orbie-award/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-lauded-as-elite-8-top-category-winner-as-part-of-achievers-50-most-engaged-workplaces-in-north-america/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-named-as-one-of-the-best-workplaces-for-manufacturing-production-by-fortune-magazine/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-progresses-on-esg-journey-by-transitioning-to-hybrid-and-electric-vehicle-fleet/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-inc-submits-premarket-tobacco-product-application-for-vuse-products/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-launch-of-3-2b-investment-in-future-ready-u-s-manufacturing-and-american-jobs-in-sponsored-content-from-semafor/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-named-a-2026-gold-employer-on-the-where-you-work-matters-list/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-organization-announces-appointment-of-dawn-marie-hutchinson-as-chief-information-officer/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-organization-collaborates-with-second-harvest-food-bank-and-happy-dirt-to-improve-food-insecurity-and-promote-farmer-livelihood/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-supports-expansion-of-fresh-food-access-and-farmer-livelihood-efforts-in-north-carolina/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-american-unveils-50000-square-foot-mural-on-reynolds-boulevard/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-announces-key-senior-leadership-appointments/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-announces-plans-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-announces-senior-leadership-appointments/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-announces-two-senior-leadership-appointments/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-breaks-ground-on-waterhub-facility-in-tobaccoville-n-c/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-completes-2020-pmta-submissions-with-vuse-alto-e-cigarette-applications/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-executive-aaron-gwinner-named-consumer-goods-technology-cio-of-the-year/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-executive-bernd-meyer-named-business-intelligence-group-sustainability-award-recipient/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-executive-wade-huckabee-named-2025-visionary-by-consumer-goods-technology/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-facilities-earn-alliance-for-water-stewardship-certification/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-files-lawsuit-in-california-to-protect-its-lawful-non-menthol-products/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-named-recipient-of-seal-business-sustainability-award-for-advanced-water-recycling-facility-at-tobaccoville-n-c-plant/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-opens-advanced-water-recycling-facility-tobaccoville/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-partners-with-custom-content-from-wsj-to-spotlight-innovation-and-sustainability/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-response-to-senator-wydens-request-for-comment/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-response-to-senators-request-for-comment/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-submits-comment-on-fda-draft-guidance-for-flavored-ends/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-submits-first-velo-dissolvable-nicotine-lozenge-premarket-tobacco-product-applications/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-submits-second-and-third-complete-premarket-tobacco-product-applications/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/reynolds-tobaccoville-facility-earns-alliance-for-water-stewardship-certification/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-announces-major-recycling-milestone/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/santa-fe-natural-tobacco-company-donation-supports-establishment-of-hurricane-relief-partnership-for-carolina-sustainable-farms/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/second-year-in-a-row-reynolds-american-certified-as-a-great-place-to-work/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/stakeholder-announcement-reynolds-pursuing-alliance-for-water-stewardship-certification/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/supporting-u-s-tobacco-farmers-to-thrive/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/sustainable-farming-for-u-s-tobacco-farmers/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/the-path-to-tobacco-harm-reduction/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/trade-marketing-team-helping-those-in-need/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/urgent-voluntary-product-recall-of-vuse-vibe-power-units/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/velo-nicotine-pouches-receive-u-s-fda-marketing-authorization/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/velo-pouch-premarket-tobacco-applications-submitted-to-fda-for-review-by-reynolds/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/news/vuse-premarket-tobacco-product-application-filed-for-substantive-review-by-the-fda/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/our-unwavering-commitment-to-underage-access-prevention/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/reynolds-american-inc-publishes-opinion-piece-in-washington-post-on-solutions-to-building-a-smokeless-world/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/reynolds-packaging-team-featured-for-sustainable-innovation-in-packaging-digest/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/sustained-and-lasting-changes-to-adult-consumer-behavior-offer-the-greatest-hope-for-making-cigarettes-obsolete/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ],
    "https://www.reynoldsamerican.com/the-path-to-tobacco-harm-reduction/": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk",
      "div.video-modal"
    ]
  }
};

const parsers = {
  'columns-article': columnsArticleParser,
  'cards-news': cardsNewsParser,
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
