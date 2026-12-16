/* eslint-disable */
/* global WebImporter */

/**
 * Reynolds American section transformer.
 *
 * Uses payload.template.sections (tools/importer/page-templates.json).
 * beforeTransform: resolves every section element first (so inserted <hr>s
 * cannot shift :nth-of-type / "+ hr" selectors), then inserts a section break
 * before each non-first section. Sections whose selector resolves to a source
 * <hr> (the "rule" sections and the article boilerplate separator) reuse that
 * <hr> as their break instead of getting a second one.
 * afterTransform: appends a "Section Metadata" table (style and, where the
 * analysis records one, anchor) at the end of every styled section, i.e. just
 * before the next section break in document order.
 *
 * Must run after the cleanup transformer (header/footer removed first).
 */

const MARKER = 'data-excat-section-id';

/**
 * Extra Section Metadata keys recorded in the page analyses that are not part
 * of page-templates.json (migration-work/analysis/our-history/authoring-analysis.json).
 * The cards (subnav) links target these ids (#growing-america, ...).
 */
const EXTRA_METADATA = {
  'our-history': {
    rc4: { anchor: 'growing-america' },
    rc10: { anchor: 'establishing-the-foundation' },
    rc11: { anchor: 'growth-expansion-progression' },
    rc12: { anchor: 'transforming-in-a-new-era' },
  },
};

function findSectionElement(root, section, used) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    let matches = [];
    try {
      matches = [...root.querySelectorAll(sel)];
    } catch (e) {
      continue;
    }
    const el = matches.find((m) => !used.has(m));
    if (el) return el;
  }
  return null;
}

function sectionCells(templateName, section) {
  const cells = {};
  if (section.style) cells.style = section.style;
  const extra = { ...((EXTRA_METADATA[templateName] || {})[section.id] || {}) };
  if (section.anchor) extra.anchor = section.anchor;
  if (section.sectionMetadata && typeof section.sectionMetadata === 'object') {
    Object.entries(section.sectionMetadata).forEach(([k, v]) => {
      if (k !== 'style' && v) extra[k] = v;
    });
  }
  Object.assign(cells, extra);
  return Object.keys(cells).length ? cells : null;
}

/** First <hr> after `node` in document order (excluding `node` itself). */
function nextHr(document, node) {
  const all = document.querySelectorAll('hr');
  for (const hr of all) {
    if (hr === node) continue;
    // eslint-disable-next-line no-bitwise
    if (node.compareDocumentPosition(hr) & 4 /* DOCUMENT_POSITION_FOLLOWING */) {
      if (!node.contains(hr)) return hr;
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = (template && template.sections) || [];
  if (sections.length < 2 && !(sections.length === 1 && sections[0].style)) return;
  const document = element.ownerDocument || payload.document;
  const templateName = template.name;

  if (hookName === 'beforeTransform') {
    const used = new Set();
    const resolved = sections.map((section) => {
      const el = findSectionElement(element, section, used);
      if (el) used.add(el);
      return { section, el };
    });

    // The importer strips source <hr> elements before transform, so "rule" sections (an <hr> on
    // the source) are not found. Recreate each one as an empty section right after the previous
    // section's element; it then carries only its Section Metadata (style: rule).
    resolved.forEach((r, i) => {
      if (r.el || !/(^|,\s*)rule(\s*,|$)/.test(r.section.style || '')) return;
      const prev = resolved.slice(0, i).reverse().find((p) => p.el);
      if (!prev) return;
      const placeholder = document.createElement('div');
      placeholder.setAttribute('data-excat-rule', r.section.id);
      prev.el.after(placeholder);
      r.el = placeholder;
      used.add(placeholder);
    });

    let firstFound = true;
    const plan = resolved.map((r) => {
      const isFirst = r.el && firstFound;
      if (r.el) firstFound = false;
      return { ...r, isFirst };
    });

    // Insert in reverse so earlier insertions never disturb later references.
    for (let i = plan.length - 1; i >= 0; i -= 1) {
      const { section, el, isFirst } = plan[i];
      if (!el) continue;
      const cells = sectionCells(templateName, section);

      if (el.tagName === 'HR') {
        // Source <hr> is itself the section break.
        if (cells) el.setAttribute(MARKER, section.id);
        continue;
      }

      if (isFirst) {
        // First section: no break; a temporary marker only if it carries metadata.
        if (cells) {
          const hr = document.createElement('hr');
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute('data-excat-section-first', 'true');
          el.before(hr);
        }
        continue;
      }

      // Reuse an existing, non-section <hr> directly in front of the element.
      let hr = el.previousElementSibling;
      if (!hr || hr.tagName !== 'HR' || used.has(hr) || hr.hasAttribute(MARKER)) {
        hr = document.createElement('hr');
        el.before(hr);
      }
      if (cells) hr.setAttribute(MARKER, section.id);
    }
  }

  if (hookName === 'afterTransform') {
    const byId = {};
    sections.forEach((s) => { byId[s.id] = s; });
    const markers = [...element.querySelectorAll(`hr[${MARKER}]`)].reverse();

    markers.forEach((marker) => {
      const section = byId[marker.getAttribute(MARKER)];
      const cells = section && sectionCells(templateName, section);
      if (cells) {
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells,
        });
        const next = nextHr(document, marker);
        if (next) {
          next.before(meta);
        } else {
          element.append(meta);
        }
      }
      if (marker.getAttribute('data-excat-section-first') === 'true') {
        marker.remove();
      } else {
        marker.removeAttribute(MARKER);
      }
    });
  }
}
