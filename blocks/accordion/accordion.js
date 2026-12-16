/*
 * Accordion Block
 * Based on https://www.aem.live/developer/block-collection/accordion
 * Each row: question/label cell | answer/body cell.
 */

function addFaqSchema(items) {
  if (!items.length) return;
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(schema);
  document.head.append(script);
}

export default function decorate(block) {
  const isFaq = block.classList.contains('faq');
  const faqItems = [];

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (!cells.length || !row.textContent.trim()) {
      row.remove();
      return;
    }

    // decorate accordion item label
    const label = cells[0];
    const summary = document.createElement('summary');
    summary.className = 'accordion-item-label';
    // unwrap a single paragraph/heading so the summary holds inline content
    const only = label.children.length === 1 ? label.firstElementChild : null;
    if (only && /^(P|H[1-6])$/.test(only.tagName)) {
      summary.append(...only.childNodes);
    } else {
      summary.append(...label.childNodes);
    }

    // decorate accordion item body (merge any extra cells into the body)
    const body = cells[1] || document.createElement('div');
    body.className = 'accordion-item-body';
    cells.slice(2).forEach((extra) => body.append(...extra.childNodes));

    if (isFaq) {
      // question text and plus/minus circle sit side by side in the summary
      const question = document.createElement('span');
      question.className = 'accordion-item-question';
      question.append(...summary.childNodes);
      const icon = document.createElement('span');
      icon.className = 'accordion-item-icon';
      icon.setAttribute('aria-hidden', 'true');
      summary.append(question, icon);
    }

    const details = document.createElement('details');
    details.className = 'accordion-item';
    details.append(summary, body);
    row.replaceWith(details);

    if (isFaq) {
      faqItems.push({
        question: summary.textContent.trim(),
        answer: body.textContent.trim(),
      });
    }
  });

  if (isFaq) addFaqSchema(faqItems.filter((i) => i.question && i.answer));
}
