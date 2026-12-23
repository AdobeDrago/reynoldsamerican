/* eslint-disable */
/* global WebImporter */
// Persisted content edits (excat-persist-content-edit). Page corrections run on the page body for
// their URL; fragment corrections run on a fragment the import splits out, whichever page writes it.
// Keep `export default` the only export: the transformer save hook loads this file as a classic script.

// Section helpers for page corrections: the importer's body holds sections separated by
// top-level <hr>; blocks (and Section Metadata) are <table>s whose first row names them.
const tableName = (t) => (t.querySelector('tr')?.textContent || '').trim().toLowerCase();
// Flat list of the page's content in document order: plain wrapper elements (div, section,
// article, main, header, span) carry no content of their own in the import, so their children
// are lifted; blocks (<table>), section breaks (<hr>) and content elements are kept as they are.
const WRAPPERS = ['DIV', 'SECTION', 'ARTICLE', 'MAIN', 'HEADER', 'ASIDE', 'NAV'];
const flatten = (node, out = []) => {
  [...node.childNodes].forEach((n) => {
    if (n.nodeType === 1 && WRAPPERS.includes(n.tagName)) flatten(n, out);
    else if (n.nodeType === 1 || (n.nodeType === 3 && n.textContent.trim())) out.push(n);
  });
  return out;
};
const splitSections = (root) => {
  const sections = [[]];
  flatten(root).forEach((el) => {
    if (el.tagName === 'HR') sections.push([]);
    else sections[sections.length - 1].push(el);
  });
  return sections;
};
const isMetadata = (el) => el.tagName === 'TABLE' && tableName(el) === 'section metadata';
const sectionText = (s) => s.filter((el) => !isMetadata(el)).map((el) => el.textContent).join(' ').replace(/\s+/g, ' ').trim();
const setStyle = (s, style, document) => setMetadata(s, style ? { style } : null, document);
// replaces the section's Section Metadata with these rows ({ style, id }); null drops it
const setMetadata = (s, cells, document) => {
  const kept = s.filter((el) => !isMetadata(el));
  if (cells) kept.push(WebImporter.Blocks.createBlock(document, { name: 'Section Metadata', cells }));
  return kept;
};
// block tables are named "columns-media (media-text)" or "Columns Media (media-text)": compare loosely
const norm = (t) => t.replace(/-/g, ' ').replace(/\s+/g, ' ');
const isBlock = (el, name) => el.tagName === 'TABLE' && norm(tableName(el)).startsWith(norm(name));
const hasBlock = (s, name) => s.some((el) => isBlock(el, name));
const writeSections = (main, sections, document) => {
  main.replaceChildren();
  sections.forEach((s, i) => {
    if (i) main.append(document.createElement('hr'));
    s.forEach((el) => main.append(el));
  });
};

const CORRECTIONS = {
  'https://www.reynoldsamerican.com/our-history': [
    // Match the source order and section bands: navy "Our History" title band; the timeline
    // block (built from the era subnav at the top) moves under the navy "Timeline" heading
    // band; the "Job Growth" section loses the navy style meant for that band; the empty
    // section left holding only a stray style is dropped.
    // Then: the era-legend bar gets its own section right under the title band (which drops
    // its colour strip, drawn by the bar); the intro row carries the #growing-america anchor
    // and the bar's 64px gap; the row under the video carousel has no top space; the
    // "Timeline" band is a heading band.
    (main, document) => {
      let sections = splitSections(main);
      const timelineIdx = sections.findIndex((s) => s.some((el) => el.tagName === 'TABLE' && tableName(el).startsWith('timeline')));
      const headingIdx = sections.findIndex((s) => sectionText(s) === 'Timeline');
      if (timelineIdx < 0 || headingIdx < 0) return;
      const timeline = sections[timelineIdx];
      sections = sections.map((s) => {
        const text = sectionText(s);
        if (s === timeline) return s;
        if (text === 'Our History') return setStyle(s, 'dark', document);
        if (text === 'Timeline') return setStyle(s, 'dark', document);
        if (text.includes('A History of Driving North Carolina Job Growth')) return setStyle(s, null, document);
        return s;
      }).filter((s) => s === timeline || sectionText(s) !== '');
      sections.splice(sections.indexOf(timeline), 1);
      const heading = sections.findIndex((s) => sectionText(s) === 'Timeline');
      sections.splice(heading + 1, 0, timeline);

      const legendSection = sections.find((s) => hasBlock(s, 'era-legend'));
      if (legendSection) {
        const legend = legendSection.find((el) => isBlock(el, 'era-legend'));
        sections = sections.map((s) => (s === legendSection ? s.filter((el) => el !== legend) : s))
          .filter((s) => sectionText(s) !== '' || s.some((el) => el.tagName === 'TABLE' && !isMetadata(el)));
        const title = sections.findIndex((s) => sectionText(s) === 'Our History');
        sections.splice(title + 1, 0, [legend]);
      }
      sections = sections.map((s) => {
        const text = sectionText(s);
        if (text === 'Our History') return setStyle(s, 'dark, no-rainbow', document);
        if (text === 'Timeline') return setStyle(s, 'dark, heading-band', document);
        return s;
      });
      const intro = sections.findIndex((s) => hasBlock(s, 'columns media (media-text)'));
      if (intro >= 0) sections[intro] = setMetadata(sections[intro], { style: 'space-top-s', id: 'growing-america' }, document);
      const carousel = sections.findIndex((s) => hasBlock(s, 'carousel news (video)'));
      if (carousel >= 0 && sections[carousel + 1] && hasBlock(sections[carousel + 1], 'columns media (media-text)')) {
        sections[carousel + 1] = setStyle(sections[carousel + 1], 'space-top-none', document);
      }
      writeSections(main, sections, document);
    },
  ],
};

const FRAGMENT_CORRECTIONS = {
  // '<fragment document path, e.g. fragments/authors/jane-doe>': [(fragment, document) => { ... }],
};

const pageKey = (u) => {
  try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
  catch { return u; }
};

// The fragment's document path as the import saves it: no `.`, empty or trailing segments.
const fragmentKey = (p) => String(p).replace(/\\/g, '/').replace(/\.plain\.html$/, '').split('/')
  .reduce((parts, part) => {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
    return parts;
  }, [])
  .join('/');

function applyCorrections(element, payload, pageCorrections, fragmentCorrections) {
  const { document, params } = payload || {};
  if (!document || !params) return;
  if (element === document.body) {
    if (!params.originalURL) return;
    (pageCorrections[pageKey(params.originalURL)] || []).forEach((fix) => fix(element, document));
    return;
  }
  const fragment = (params.fragments || []).find((f) => f.element === element);
  if (!fragment || typeof fragment.path !== 'string') return;
  (fragmentCorrections[fragmentKey(fragment.path)] || []).forEach((fix) => fix(element, document));
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  applyCorrections(element, payload, CORRECTIONS, FRAGMENT_CORRECTIONS);
}
