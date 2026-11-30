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
  const opener = document.createElement('button');
  opener.type = 'button';
  opener.className = 'cv-open';
  opener.textContent = 'View my CV';
  opener.setAttribute('aria-haspopup', 'dialog');

  const cv = document.createElement('dialog');
  cv.className = 'cv-dialog';
  cv.setAttribute('aria-label', 'Vittorio Lambiase CV');
  cv.innerHTML = '<div class="cv-toolbar"><a class="action">Download PDF</a><button type="button" class="cv-close" autofocus>Close</button></div><div class="cv-content"></div>';
  const pdf = new URL('../../assets/Vittorio_Lambiase_CV.pdf', import.meta.url);
  const download = cv.querySelector('a');
  download.href = pdf.href;
  download.download = 'Vittorio_Lambiase_CV.pdf';

  cv.querySelector('button').addEventListener('click', () => cv.close());
  closeOnBackdrop(cv);
  cv.addEventListener('close', () => opener.focus({ preventScroll: true }));
  opener.addEventListener('click', () => {
    const content = cv.querySelector('.cv-content');
    if (!content.childElementCount) {
      const inlinePdf = navigator.pdfViewerEnabled && !window.matchMedia('(max-width: 650px)').matches;
      const preview = document.createElement(inlinePdf ? 'iframe' : 'img');
      if (inlinePdf) {
        preview.title = 'Vittorio Lambiase CV';
        preview.src = pdf.href;
      } else {
        preview.alt = 'Preview of Vittorio Lambiase’s CV. Download the PDF for selectable text.';
        preview.width = 1275;
        preview.height = 1650;
        preview.src = new URL('../../assets/vittorio-lambiase-cv-preview.webp', import.meta.url).href;
      }
      content.append(preview);
    }
    cv.showModal();
  });
  about.append(opener, cv);
  work.after(about);
}

const minimapColors = {
  'isometric-tactical-rpg-arena': '#ae9dff',
  'le-fantome-decleau': '#b6f44a',
  'innsaga': '#ff8c42',
  'chrysalis': '#f3f2f8',
  'the-secret-weapon': '#ff719e',
};

function addProjectMinimap(projects) {
  if (!projects.length) return;
  const nav = document.createElement('nav');
  nav.className = 'project-minimap';
  nav.setAttribute('aria-label', 'Projects');

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'minimap-toggle';
  toggle.textContent = 'Projects';
  toggle.setAttribute('aria-controls', 'minimap-projects');

  const list = document.createElement('ul');
  list.id = 'minimap-projects';
  const links = projects.map(({ slug, title }) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = '#/portfolio/' + slug;
    link.style.setProperty('--minimap-color', minimapColors[slug] ?? 'var(--accent)');

    const marker = document.createElement('span');
    marker.className = 'minimap-marker';
    marker.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'minimap-label';
    label.textContent = title;
    link.append(marker, label);
    item.append(link);
    list.append(item);
    link.addEventListener('click', () => setOpen(false));
    return link;
  });

  function setOpen(open) {
    nav.dataset.open = String(open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  function highlightProject() {
    const hash = window.location.hash.split('?')[0];
    links.forEach(link => {
      if (link.hash === hash) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    setOpen(false);
  }

  toggle.addEventListener('click', () => setOpen(nav.dataset.open !== 'true'));
  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || nav.dataset.open !== 'true') return;
    setOpen(false);
    toggle.focus();
  });
  nav.append(toggle, list);
  document.body.append(nav);
  window.addEventListener('hashchange', highlightProject);
  highlightProject();
}

function updateFantomeCard() {
  const label = root.querySelector('.card a[href$="/le-fantome-decleau"] .action');
  const text = label?.firstChild;
  if (text?.nodeType === 3 && text.nodeValue.trim() !== 'View Project') {
    text.nodeValue = 'View Project ';
  }
}

function enhanceProject() {
  updateFantomeCard();
  addAboutSection();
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

function closeOnBackdrop(dialog) {
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
}

function createViewer() {
  const dialog = document.createElement('dialog');
  dialog.className = 'map-viewer';
  dialog.setAttribute('aria-label', 'Enlarged project image');
  dialog.innerHTML = '<button type="button" autofocus>Close image</button><img alt=""><p></p>';
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  closeOnBackdrop(dialog);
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
      addProjectMinimap(projects);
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
