/**
 * risk-continuum: interactive Risk Continuum chart from the Reducing Harm page.
 *
 * Authored: first row (required) with two image-only cells (desktop graph
 * SVG | mobile graph SVG), followed by one row per product (icon |
 * heading + text). The SVGs must keep their button group IDs
 * (btn_1-btn_4 desktop, mobile_btn_1-mobile_btn_4 mobile) so the "+"
 * buttons open the product dialogs built from the product rows, in
 * authored order.
 * @param {Element} block
 */
const BUTTON_MAP = [
  ['btn_1', 'mobile_btn_4'],
  ['btn_3', 'mobile_btn_3'],
  ['btn_2', 'mobile_btn_2'],
  ['btn_4', 'mobile_btn_1'],
];

async function fetchSvgText(url) {
  if (!url) return '';
  try {
    const resp = await fetch(url);
    if (!resp.ok) return '';
    const text = await resp.text();
    return text.includes('<svg') ? text : '';
  } catch {
    return '';
  }
}

function isImageOnlyCell(cell) {
  return Boolean(cell.querySelector('picture, img')) && !cell.textContent.trim();
}

/* first row: desktop graph | mobile graph, images only */
function isGraphRow(row) {
  const cells = [...row.children];
  return cells.length === 2 && cells.every(isImageOnlyCell);
}

function graphRowUrls(row) {
  return [...row.children].map((cell) => cell.querySelector('img')?.src || '');
}

function buildDialog(row, index) {
  const cells = [...row.children];
  const mediaCell = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
  const textCell = cells.find((c) => c !== mediaCell) || cells[0];

  const dialog = document.createElement('dialog');
  dialog.className = 'risk-continuum-dialog';
  dialog.id = `risk-continuum-dialog-${index + 1}`;

  const heading = textCell?.querySelector('h1, h2, h3, h4, h5, h6');
  const titleText = heading ? heading.textContent.trim() : `Product ${index + 1}`;
  const h2 = document.createElement('h2');
  h2.textContent = titleText;
  if (heading) heading.remove();

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'risk-continuum-close';
  closeBtn.setAttribute('aria-label', 'Close dialog');
  closeBtn.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true" focusable="false"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  closeBtn.addEventListener('click', () => dialog.close());

  const dialogRow = document.createElement('div');
  dialogRow.className = 'risk-continuum-dialog-row';

  if (mediaCell) {
    const img = mediaCell.querySelector('img');
    if (img) {
      // lazy images inside a closed dialog do not load reliably when it opens
      img.loading = 'eager';
      dialogRow.append(img);
    }
  }

  const content = document.createElement('div');
  content.className = 'risk-continuum-dialog-content';
  if (textCell) {
    content.append(...textCell.childNodes);
  }
  dialogRow.append(content);

  dialog.append(h2, dialogRow, closeBtn);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });

  return { dialog, titleText };
}

function wireGraphButtons(container, dialogs) {
  BUTTON_MAP.forEach((ids, index) => {
    const entry = dialogs[index];
    if (!entry) return;
    const { dialog, titleText } = entry;
    ids.forEach((id) => {
      const btn = container.querySelector(`#${id}`);
      if (!btn) return;
      btn.setAttribute('role', 'button');
      btn.setAttribute('tabindex', '0');
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-label', `Learn more about ${titleText}`);
      const openDialog = () => {
        if (typeof dialog.showModal === 'function') {
          dialog.showModal();
        } else {
          dialog.setAttribute('open', '');
        }
      };
      btn.addEventListener('click', openDialog);
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDialog();
        }
      });
    });
  });
}

export default async function decorate(block) {
  const rows = [...block.children];
  const hasGraphRow = rows.length > 1 && isGraphRow(rows[0]);
  if (!hasGraphRow) return;
  const productRows = rows.slice(1);
  const [desktopUrl, mobileUrl] = graphRowUrls(rows[0]);

  const dialogs = productRows.map((row, i) => buildDialog(row, i));

  const [desktopSvg, mobileSvg] = await Promise.all([
    fetchSvgText(desktopUrl),
    fetchSvgText(mobileUrl),
  ]);

  block.textContent = '';

  const graphWrap = document.createElement('div');
  graphWrap.className = 'risk-continuum-graph';

  const srDesc = document.createElement('p');
  srDesc.className = 'risk-continuum-sr-only';
  srDesc.textContent = 'Risk Continuum chart comparing combustible products (cigarettes, cigars, pipes) at higher risk with non-combustible products (smokeless tobacco, tobacco heating products, e-cigarettes, nicotine pouches) at potentially reduced risk. Select any plus button to read product details.';

  const desktopWrap = document.createElement('div');
  desktopWrap.className = 'risk-continuum-desktop';
  desktopWrap.innerHTML = desktopSvg;

  const mobileWrap = document.createElement('div');
  mobileWrap.className = 'risk-continuum-mobile';
  mobileWrap.innerHTML = mobileSvg;

  graphWrap.append(srDesc, desktopWrap, mobileWrap);
  block.append(graphWrap);

  dialogs.forEach(({ dialog }) => block.append(dialog));
  wireGraphButtons(graphWrap, dialogs);
}
