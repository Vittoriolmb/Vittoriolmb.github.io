const sections = [
  ['overview', 'Overview'],
  ['contribution', 'My role'],
  ['process-title', 'Design process'],
];

const root = document.getElementById('root');
let viewer;
let trigger;

function addCaseIndex() {
  const title = root.querySelector('.case-title');
  if (!title) return;

  const index = title.querySelector('.case-index');
  if (!root.querySelector('.design-process')) {
    index?.remove();
    return;
  }

  if (!index) {
    const nav = document.createElement('nav');
    nav.className = 'case-index';
    nav.setAttribute('aria-label', 'Case study sections');
    for (const [id, label] of sections) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => {
        const heading = document.getElementById(id);
        if (!heading) return;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({ block: 'start' });
      });
      nav.append(button);
    }
    title.append(nav);
  }

  if (typeof HTMLDialogElement.prototype.showModal === 'function') {
    root.querySelectorAll('.design-process figure a:not([data-map-viewer])').forEach(link => {
      link.dataset.mapViewer = '';
      const image = link.querySelector('img');
      if (image?.alt) link.setAttribute('aria-label', 'Enlarge: ' + image.alt);
    });
  }
}

function createViewer() {
  const dialog = document.createElement('dialog');
  dialog.className = 'map-viewer';
  dialog.setAttribute('aria-label', 'Enlarged project image');
  dialog.innerHTML = '<button type="button" autofocus>Close image</button><img alt=""><p></p>';
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    trigger?.focus({ preventScroll: true });
    trigger = undefined;
    dialog.querySelector('img').removeAttribute('src');
  });
  document.body.append(dialog);
  return dialog;
}

if (root) {
  new MutationObserver(addCaseIndex).observe(root, { childList: true, subtree: true });
  addCaseIndex();
  root.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target.closest('a[data-map-viewer]');
    const image = link?.querySelector('img');
    if (!image) return;

    viewer ??= createViewer();
    trigger = link;
    const enlarged = viewer.querySelector('img');
    enlarged.src = link.href;
    enlarged.alt = image.alt;
    const caption = viewer.querySelector('p');
    caption.textContent = link.closest('figure').querySelector('figcaption')?.textContent || '';
    caption.hidden = !caption.textContent;
    viewer.showModal();
    event.preventDefault();
  });
  window.addEventListener('hashchange', () => { if (viewer?.open) viewer.close(); });
}
