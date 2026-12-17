/* eslint-disable */
/* global WebImporter */

/**
 * Reynolds American sections transformer.
 *
 * Every element matched by any selector of any template section is its own
 * section (document order, de-duplicated, outermost match wins; for an element
 * matched by several entries the first entry in template order wins).
 *
 * beforeTransform (reverse order, while parser targets still exist):
 *   insert <hr> before every non-first section; styled ones get a temporary
 *   data-excat-section-id. A styled first section gets a temporary marked <hr>.
 *   "Break-only" sections (main > hr, main > div.wp-block-spacer) never become
 *   sections: they are removed when redundant, otherwise turned into a plain <hr>.
 *
 * afterTransform (reverse order): add Section Metadata (style) after each
 * marker's section content, drop empty styled sections, remove markers and the
 * first section's temporary <hr>, collapse duplicate breaks.
 */

const MARKER = 'data-excat-section-id';
const FIRST_MARKER = 'data-excat-section-first';
const BREAK_ONLY = (el) => el.tagName === 'HR'
  || (el.tagName === 'DIV' && el.classList.contains('wp-block-spacer'));

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch (e) {
    return [];
  }
}

function collectSections(document, sections) {
  const owner = new Map(); // element -> section entry (first entry wins)
  sections.forEach((section) => {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    selectors.filter(Boolean).forEach((selector) => {
      safeQueryAll(document, selector).forEach((el) => {
        if (!owner.has(el)) owner.set(el, section);
      });
    });
  });
  const all = [...owner.keys()];
  // Document order.
  all.sort((a, b) => {
    if (a === b) return 0;
    // eslint-disable-next-line no-bitwise
    return a.compareDocumentPosition(b) & 4 ? -1 : 1;
  });
  // Skip elements nested inside another matched element.
  const kept = all.filter((el) => !all.some((other) => other !== el && other.contains(el)));
  return kept.map((el) => ({ el, section: owner.get(el) }));
}

function hasContent(node) {
  if (!node) return false;
  if (node.nodeType === 3) return node.textContent.trim().length > 0;
  if (node.nodeType !== 1) return false;
  if (/^(IMG|PICTURE|VIDEO|IFRAME|TABLE|SVG)$/i.test(node.tagName)) return true;
  if (node.querySelector && node.querySelector('img, picture, video, iframe, table')) return true;
  return node.textContent.trim().length > 0;
}

function isBreak(node) {
  return node && node.nodeType === 1 && node.tagName === 'HR';
}

function nextElement(node) {
  let n = node.nextElementSibling;
  while (n && n.tagName === 'SCRIPT') n = n.nextElementSibling;
  return n;
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const template = (payload && payload.template) || {};
  const sections = Array.isArray(template.sections) ? template.sections : [];
  if (sections.length < 2) return;

  if (hookName === 'beforeTransform') {
    const matched = collectSections(document, sections);
    const breakOnly = matched.filter((m) => BREAK_ONLY(m.el));
    const real = matched.filter((m) => !BREAK_ONLY(m.el));
    const realEls = new Set(real.map((m) => m.el));

    // Walk real sections in reverse and insert breaks.
    for (let i = real.length - 1; i >= 0; i -= 1) {
      const { el, section } = real[i];
      if (!el.parentNode) continue;
      const styled = !!(section.style && String(section.style).trim());
      if (i === 0) {
        if (styled) {
          const hr = document.createElement('hr');
          hr.setAttribute(MARKER, section.id);
          hr.setAttribute(FIRST_MARKER, 'true');
          el.parentNode.insertBefore(hr, el);
        }
        continue;
      }
      const hr = document.createElement('hr');
      if (styled) hr.setAttribute(MARKER, section.id);
      el.parentNode.insertBefore(hr, el);
    }

    // Break-only elements: keep a plain break only when it separates loose
    // content that is not already the start of a matched section.
    breakOnly.forEach(({ el }) => {
      if (!el.parentNode) return;
      let next = nextElement(el);
      while (next && BREAK_ONLY(next) && !next.hasAttribute(MARKER) && !realEls.has(next)) {
        next = nextElement(next);
      }
      const prev = el.previousElementSibling;
      const redundant = !next // nothing after it
        || isBreak(next) // an inserted section break follows
        || realEls.has(next)
        || !prev // nothing before it
        || isBreak(prev);
      if (redundant) {
        el.remove();
      } else {
        el.replaceWith(document.createElement('hr'));
      }
    });
  }

  if (hookName === 'afterTransform') {
    const byId = new Map(sections.map((s) => [s.id, s]));
    const markers = safeQueryAll(document, `hr[${MARKER}]`);

    for (let i = markers.length - 1; i >= 0; i -= 1) {
      const marker = markers[i];
      if (!marker.parentNode) continue;
      const section = byId.get(marker.getAttribute(MARKER));
      const isFirst = marker.hasAttribute(FIRST_MARKER);

      // Section content: siblings after the marker up to the next break.
      const content = [];
      let n = marker.nextSibling;
      while (n && !isBreak(n)) {
        content.push(n);
        n = n.nextSibling;
      }
      const nonEmpty = content.some(hasContent);

      if (section && section.style && nonEmpty) {
        const meta = WebImporter.Blocks.createBlock(document, {
          name: 'Section Metadata',
          cells: { style: section.style },
        });
        const last = content[content.length - 1];
        if (last && last.parentNode) {
          last.parentNode.insertBefore(meta, last.nextSibling);
        } else {
          marker.parentNode.insertBefore(meta, marker.nextSibling);
        }
      }

      if (isFirst || !nonEmpty) {
        // First section's temporary break, or an empty styled section: drop it.
        content.forEach((c) => { if (c.nodeType === 1 && !hasContent(c)) c.remove(); });
        marker.remove();
      } else {
        marker.removeAttribute(MARKER);
      }
    }

    // Collapse redundant breaks: leading, trailing, or consecutive <hr>.
    const root = document.querySelector('main') || element;
    safeQueryAll(root, 'hr').forEach((hr) => {
      if (!hr.parentNode) return;
      let prev = hr.previousSibling;
      while (prev && prev.nodeType !== 1 && !hasContent(prev)) prev = prev.previousSibling;
      if (!prev || isBreak(prev)) {
        if (!prev && hr.parentNode !== root) return; // nested wrapper start, keep
        hr.remove();
      }
    });
    const lastEl = root.lastElementChild;
    if (lastEl && isBreak(lastEl)) lastEl.remove();
  }
}
