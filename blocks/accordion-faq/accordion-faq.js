function animateToggle(details, body) {
  let anim = null;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  return (e) => {
    if (reducedMotion.matches) return;
    e.preventDefault();
    if (anim) anim.cancel();

    if (details.open) {
      const startHeight = `${body.offsetHeight}px`;
      anim = body.animate(
        [
          { height: startHeight, opacity: 1, marginTop: '20px' },
          {
            height: '0px',
            opacity: 0,
            marginTop: '0px',
            paddingBottom: '0px',
          },
        ],
        { duration: 350, easing: 'ease-in-out' },
      );
      anim.onfinish = () => {
        details.open = false;
        anim = null;
      };
    } else {
      details.open = true;
      const endHeight = `${body.offsetHeight}px`;
      anim = body.animate(
        [
          {
            height: '0px',
            opacity: 0,
            marginTop: '0px',
            paddingBottom: '0px',
          },
          { height: endHeight, opacity: 1, marginTop: '20px' },
        ],
        { duration: 350, easing: 'ease-in-out' },
      );
      anim.onfinish = () => {
        anim = null;
      };
    }
  };
}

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

    summary.addEventListener('click', animateToggle(details, body));
    details.append(summary, body);
    return details;
  });
  block.replaceChildren(...items);
}
