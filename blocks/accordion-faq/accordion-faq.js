/**
 * accordion-faq: expandable question/answer bars.
 * Each row: question | answer. A row with only one cell becomes a question with no body.
 * @param {Element} block
 */
export default function decorate(block) {
  const items = [...block.children].map((row) => {
    const [labelCell, bodyCell] = [...row.children];
    const details = document.createElement('details');
    details.className = 'accordion-faq-item';

    const summary = document.createElement('summary');
    summary.className = 'accordion-faq-item-label';
    const label = document.createElement('span');
    label.className = 'accordion-faq-item-title';
    if (labelCell) label.append(...labelCell.childNodes);
    const icon = document.createElement('span');
    icon.className = 'accordion-faq-item-icon';
    icon.setAttribute('aria-hidden', 'true');
    summary.append(label, icon);

    const body = document.createElement('div');
    body.className = 'accordion-faq-item-body';
    if (bodyCell) body.append(...bodyCell.childNodes);

    details.append(summary, body);
    return details;
  });
  block.replaceChildren(...items);
}
