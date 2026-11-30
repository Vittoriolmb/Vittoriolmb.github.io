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
  const neighbors = index >= 0 ? [projectOrder[index - 1], projectOrder[index + 1]] : [];
  const [previous, next] = neighbors;
  const existing = article.querySelector('.project-pagination');
  const key = [slug, previous?.slug, next?.slug].join(':');

  if (existing?.dataset.projectKey === key) {
    if (article.lastElementChild !== existing) article.append(existing);
    return;
  }

  const nav = document.createElement('nav');
  nav.className = 'project-pagination';
  nav.dataset.projectKey = key;
  nav.setAttribute('aria-label', 'Project navigation');

  function addLink(position, href, text, title) {
    const link = document.createElement('a');
    link.className = 'pagination-' + position;
    link.href = href;
    link.textContent = text;
    if (title) link.setAttribute('aria-label', text + ': ' + title);
    nav.append(link);
  }

  if (previous) addLink('previous', '#/portfolio/' + previous.slug, '← Previous project', previous.title);
  addLink('home', '#/', 'Back to home');
  if (next) addLink('next', '#/portfolio/' + next.slug, 'Next project →', next.title);

  existing?.remove();
  article.append(nav);
}

function addAboutSection() {
  const work = root.querySelector('section[aria-labelledby="work-title"]');
  const existing = root.querySelector('.home-about');
  if (!work) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const about = document.createElement('section');
  about.className = 'home-about';
  about.setAttribute('aria-labelledby', 'about-title');
  about.innerHTML = `
    <h2 id="about-title">About</h2>
    <p>I’m Vittorio Lambiase, a gameplay and level designer based in Italy. I studied Game Design at Event Horizon School in Bologna, where I specialized in level design during my final year.</p>
    <p>I’m drawn to levels that reward curiosity, especially when something you learn makes you see a familiar space differently. I enjoy building layouts and puzzles in Unity and Unreal Engine and using playtest feedback to refine how players find their way through them.</p>
  `;
  work.after(about);
}

function addMapAnnotations() {
  if (!projectOrder) return;
  const slug = window.location.hash.split('?')[0].split('/').at(-1);
  const media = projectOrder.find(project => project.slug === slug)?.media;
  if (!media) return;

  for (const link of root.querySelectorAll('.design-process figure > a')) {
    const figure = link.closest('figure');
    const filename = new URL(link.href).pathname.split('/').at(-1);
    const notes = media.find(image => image.file === filename)?.annotations;
    if (!notes || figure.querySelector('.map-annotation-list')) continue;

    const list = document.createElement('ol');
    list.className = 'map-annotation-list';
    for (const [index, note] of notes.entries()) {
      const marker = document.createElement('span');
      marker.className = 'map-annotation-marker';
      marker.style.left = note.x + '%';
      marker.style.top = note.y + '%';
      marker.setAttribute('aria-hidden', 'true');
      marker.textContent = index + 1;
      link.append(marker);

      const item = document.createElement('li');
      const title = document.createElement('strong');
      title.textContent = note.title;
      item.append(title, ' ' + note.text);
      list.append(item);
    }
    link.classList.add('annotated-map');
    figure.append(list);
  }
}

function enhanceProject() {
  addAboutSection();
  addMapAnnotations();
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
      enhanceProject();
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
