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

}

let projectOrder;

function addProjectPagination() {
  const article = root.querySelector('.case-study');
  if (!article) return;

  const slug = window.location.hash.split('?')[0].split('/').at(-1);
  const index = projectOrder?.findIndex(project => project.slug === slug) ?? -1;
  const next = index >= 0 ? projectOrder[index + 1] : null;
  const previous = article.querySelector('.project-pagination');
  const key = slug + ':' + (next?.slug ?? '');
  if (previous?.dataset.projectKey === key) return;

  const nav = document.createElement('nav');
  nav.className = 'project-pagination';
  nav.dataset.projectKey = key;
  nav.setAttribute('aria-label', 'Project navigation');

  if (next) {
    const nextLink = document.createElement('a');
    nextLink.href = '#/portfolio/' + next.slug;
    nextLink.textContent = 'Next project: ' + next.title + ' →';
    nav.append(nextLink);
  }

  const home = document.createElement('a');
  home.href = '#/';
  home.textContent = 'Back to home';
  nav.append(home);

  if (previous) previous.replaceWith(nav);
  else article.append(nav);
}

function enhanceProject() {
  addCaseIndex();
  addProjectPagination();
  if (typeof window.HTMLDialogElement?.prototype.showModal !== 'function') return;

  const imageTargets = '.case-study figure a, .case-study .project-featured-image';
  for (const target of root.querySelectorAll(imageTargets)) {
    const isCover = target.matches('img');
    const image = isCover ? target : target.querySelector('img');
    if (!image) continue;
    target.dataset.mapViewer = '';
    target.setAttribute('aria-label', 'Enlarge: ' + image.alt);
    if (isCover) {
      target.tabIndex = 0;
      target.setAttribute('role', 'button');
    }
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

function openImage(target) {
  const image = target.matches('img') ? target : target.querySelector('img');
  if (!image) return false;

  viewer ??= createViewer();
  trigger = target;
  const enlarged = viewer.querySelector('img');
  enlarged.src = target.href || image.currentSrc || image.src;
  enlarged.alt = image.alt;
  const caption = viewer.querySelector('p');
  caption.textContent = target.closest('figure')?.querySelector('figcaption')?.textContent || '';
  caption.hidden = !caption.textContent;
  viewer.showModal();
  return true;
}

if (root) {
  new MutationObserver(enhanceProject).observe(root, { childList: true, subtree: true });
  enhanceProject();
  fetch(new URL('./projects.json', import.meta.url))
    .then(response => {
      if (!response.ok) throw new Error('Project list unavailable');
      return response.json();
    })
    .then(projects => {
      projectOrder = projects;
      addProjectPagination();
    })
    .catch(() => {});

  root.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target.closest('[data-map-viewer]');
    if (target && openImage(target)) event.preventDefault();
  });
  root.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target.closest('img[data-map-viewer]');
    if (target && openImage(target)) event.preventDefault();
  });
  window.addEventListener('hashchange', () => { if (viewer?.open) viewer.close(); });
}
