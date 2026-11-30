const sections = [
  ['overview', 'Overview'],
  ['contribution', 'My role'],
  ['process-title', 'Design process'],
  ['gallery', 'Project gallery'],
];

const root = document.getElementById('root');
let viewer;
let trigger;

function addCaseIndex() {
  const title = root.querySelector('.case-title');
  if (!title) return;

  const article = title.closest('.case-study');
  if (!article) return;
  const available = sections.filter(([id]) => article.querySelector('#' + id));
  const key = available.map(([id]) => id).join(' ');
  const existing = title.querySelector('.case-index');
  if (!key || existing?.dataset.sections === key) return;

  const nav = document.createElement('nav');
  nav.className = 'case-index';
  nav.dataset.sections = key;
  nav.setAttribute('aria-label', 'Project sections');
  for (const [id, label] of available) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      const heading = article.querySelector('#' + id);
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: 'start' });
    });
    nav.append(button);
  }
  if (existing) existing.replaceWith(nav);
  else title.append(nav);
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
  'innsaga': 'var(--innsaga-accent)',
  'chrysalis': '#f3f2f8',
  'the-secret-weapon': '#ff719e',
};

function addProjectMinimap(projects) {
  const header = root.querySelector('.site-header');
  if (!projects?.length || !header || header.querySelector('.project-minimap')) return;

  const nav = document.createElement('nav');
  nav.className = 'project-minimap wrap';
  nav.setAttribute('aria-label', 'Portfolio navigation');

  const list = document.createElement('ul');
  projects.forEach(({ slug, title }) => {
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
  });

  nav.append(list);
  header.append(nav);
}

function syncMinimap() {
  const route = window.location.hash.split('?')[0].replace(/\/+$/, '');
  for (const link of root.querySelectorAll('.project-minimap a')) {
    if (link.hash === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

function updateFantomeCard() {
  const label = root.querySelector('.card a[href$="/le-fantome-decleau"] .action');
  const text = label?.firstChild;
  if (text?.nodeType === 3 && text.nodeValue.trim() !== 'View Project') {
    text.nodeValue = 'View Project ';
  }
}

const homeTileLayout = [
  [-2, 2, 18, 'wall'],
  [15, 20, 4, 'outline'],
  [22, 6, 8, 'solid'],
  [34, 20, 6, 'outline'],
  [48, 3, 10, 'outline'],
  [53, 26, 20, 'wall'],
  [64, 46, 5, 'outline'],
  [75, 12, 6, 'outline'],
  [87, 30, 20, 'wall'],
  [97, 7, 7, 'solid'],
  [5, 65, 8, 'outline'],
  [43, 74, 5, 'outline'],
  [52, 65, 10, 'solid'],
  [68, 72, 12, 'wall'],
  [78, 82, 5, 'outline'],
  [93, 66, 9, 'solid'],
];

function addHomeTiles() {
  const intro = root.querySelector('.home-intro');
  if (!intro || intro.querySelector('.home-tiles')) return;

  const background = document.createElement('div');
  background.className = 'home-tiles';
  background.setAttribute('aria-hidden', 'true');
  for (const [x, y, width, variant] of homeTileLayout) {
    const tile = document.createElement('span');
    tile.className = 'home-tile home-tile-' + variant;
    tile.style.setProperty('--tile-x', x + '%');
    tile.style.setProperty('--tile-y', y + '%');
    tile.style.setProperty('--tile-width', width + '%');
    background.append(tile);
  }
  intro.prepend(background);
}

const arenaPillars = [
  [-2, 4, 18, 8, ''],
  [12, 57, 10, -25, ''],
  [24, 21, 6, 3, 'broken'],
  [82, 57, 7, -9, 'broken'],
  [89, 2, 17, -8, ''],
];

function addArenaSea() {
  const title = root.querySelector('.case-title');
  if (!title) return;
  const existing = title.querySelector('.arena-sea');
  const arena = root.querySelector('.project-featured-image[src$="/arena-isometric-render.png"]');
  if (!arena) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const scene = document.createElement('div');
  scene.className = 'arena-sea';
  scene.setAttribute('aria-hidden', 'true');
  for (const [x, y, width, angle, variant] of arenaPillars) {
    const pillar = document.createElement('span');
    pillar.className = variant ? 'arena-pillar arena-pillar-' + variant : 'arena-pillar';
    pillar.style.setProperty('--pillar-x', x + '%');
    pillar.style.setProperty('--pillar-y', y + '%');
    pillar.style.setProperty('--pillar-width', width + '%');
    pillar.style.setProperty('--pillar-angle', angle + 'deg');
    scene.append(pillar);
  }
  for (const className of ['arena-temple', 'arena-water arena-water-back', 'arena-water arena-water-front']) {
    const shape = document.createElement('span');
    shape.className = className;
    scene.append(shape);
  }
  title.prepend(scene);
}

function addFantomeCity() {
  const title = root.querySelector('.case-title');
  if (!title) return;
  const existing = title.querySelector('.fantome-city');
  if (!root.querySelector('.trailer iframe[src$="/iEEJjo7ekoY"]')) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const city = document.createElement('div');
  city.className = 'fantome-city';
  city.setAttribute('aria-hidden', 'true');
  for (const className of [
    'fantome-pipe fantome-pipe-left',
    'fantome-pipe fantome-pipe-right',
    'fantome-pipe fantome-pipe-distant',
    'fantome-gas fantome-gas-high',
    'fantome-gas fantome-gas-back',
    'fantome-lamp',
    'fantome-gas fantome-gas-front',
  ]) {
    const shape = document.createElement('span');
    shape.className = className;
    city.append(shape);
  }
  title.prepend(city);
}

function addInnSagaDecor() {
  const title = root.querySelector('.case-title');
  const trailer = root.querySelector('.trailer:has(iframe[src$="/DT-SwXcJyGc"])');
  if (!title || !trailer) {
    root.querySelectorAll('.innsaga-fire, .innsaga-interior').forEach(element => element.remove());
    return;
  }
  if (!title.querySelector('.innsaga-interior')) {
    const interior = document.createElement('div');
    interior.className = 'innsaga-interior';
    interior.setAttribute('aria-hidden', 'true');
    for (const shape of [
      'arch innsaga-arch-left', 'arch innsaga-arch-left-small',
      'arch innsaga-arch-right', 'arch innsaga-arch-right-small',
      'frame innsaga-frame-left', 'frame innsaga-frame-right',
      'shelves', 'benches',
    ]) {
      const piece = document.createElement('span');
      piece.className = 'innsaga-' + shape;
      interior.append(piece);
    }
    title.prepend(interior);
  }
  if (!trailer.querySelector('.innsaga-fire')) {
    const frame = document.createElement('div');
    frame.className = 'innsaga-fire';
    frame.setAttribute('aria-hidden', 'true');
    for (const position of ['top-left', 'top-right', 'side-left', 'side-right', 'upper-left', 'upper-right', 'upper-edge']) {
      const cluster = document.createElement('span');
      cluster.className = 'innsaga-fire-cluster innsaga-fire-' + position;
      cluster.innerHTML = '<i class="innsaga-flame"></i><i class="innsaga-ember"></i><i class="innsaga-ember"></i>';
      frame.append(cluster);
    }
    trailer.prepend(frame);
  }
}

const chrysalisIslands = [
  [-9, 0, 22, 'ledge'],
  [86, 2, 22, 'ledge'],
  [11, 19, 13, 'distant'],
  [77, 14, 14, 'distant'],
  [-6, 48, 28, 'main'],
  [79, 45, 28, 'spirit'],
  [14, 69, 10, 'distant'],
  [75, 70, 10, 'distant'],
  [23, 45, 6, 'distant'],
];

function addChrysalisIslands() {
  const title = root.querySelector('.case-title');
  if (!title) return;
  const existing = title.querySelector('.chrysalis-islands');
  if (!root.querySelector('.project-featured-image[src$="/chrysalis.jpg"]')) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const scene = document.createElement('div');
  scene.className = 'chrysalis-islands';
  scene.setAttribute('aria-hidden', 'true');
  for (const [x, y, width, variant] of chrysalisIslands) {
    const island = document.createElement('span');
    island.className = 'chrysalis-island chrysalis-island-' + variant;
    island.style.setProperty('--island-x', x + '%');
    island.style.setProperty('--island-y', y + '%');
    island.style.setProperty('--island-width', width + '%');
    if (variant !== 'ledge') {
      const totem = document.createElement('i');
      totem.className = 'chrysalis-totem';
      island.append(totem);
      if (variant === 'spirit') {
        const echo = document.createElement('i');
        echo.className = 'chrysalis-totem chrysalis-totem-echo';
        island.append(echo);
      }
    }
    scene.append(island);
  }
  title.prepend(scene);
}

function addSecretWeaponCards() {
  const title = root.querySelector('.case-title');
  if (!title) return;
  const existing = title.querySelector('.secret-weapon-cards');
  if (!root.querySelector('.project-featured-image[src$="/the-secret-weapon.jpg"]')) {
    existing?.remove();
    return;
  }
  if (existing) return;

  const scene = document.createElement('div');
  scene.className = 'secret-weapon-cards';
  scene.setAttribute('aria-hidden', 'true');
  const cards = [
    [-0.32, 5, 0.72, -24, 'back'], [-0.42, 18, 1.03, -13, 'face'],
    [-0.35, 38, 1.24, 10, 'back'], [-0.29, 59, 1.38, 23, 'face'],
    [0.09, 9, 0.58, -28, 'back'], [0.24, 7, 0.61, -12, 'face'],
    [0.40, 8, 0.63, 13, 'back'], [0.03, 42, 0.49, -30, 'back'],
    [0.15, 41, 0.52, -15, 'face'], [0.28, 40, 0.55, 10, 'back'],
    [0.43, 62, 0.67, 25, 'reversed'],
  ];
  for (const [offset, y, size, angle, side] of cards) {
    const card = document.createElement('span');
    card.className = 'secret-weapon-card secret-weapon-card-' + side;
    const edge = offset < 0 ? 'left' : 'right';
    card.style[edge] = `calc(var(--card-unit) * ${offset})`;
    card.style.top = y + '%';
    card.style.width = `calc(var(--card-unit) * ${size})`;
    card.style.rotate = angle + 'deg';
    scene.append(card);
  }
  title.prepend(scene);
}

function enhanceProject() {
  addSecretWeaponCards();
  addHomeTiles();
  addChrysalisIslands();
  addInnSagaDecor();
  addArenaSea();
  addFantomeCity();
  addProjectMinimap(projectOrder);
  syncMinimap();
  updateFantomeCard();
  addAboutSection();
  addCaseIndex();
  addProjectPagination();
  const role = root.querySelector('.case-title .role');
  if (role && projectOrder) {
    const slug = window.location.hash.split('?')[0].split('/').at(-1);
    const project = projectOrder.find(entry => entry.slug === slug);
    if (project && role.textContent !== project.role) role.textContent = project.role;
  }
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
  window.addEventListener('hashchange', () => {
    syncMinimap();
    if (viewer?.open) viewer.close();
  });
}
