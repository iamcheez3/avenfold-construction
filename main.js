const menu = document.querySelector('.menu');
const nav = document.querySelector('#site-nav');
const mobile = matchMedia('(max-width: 560px)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? '−' : '+';
  nav.classList.toggle('is-open', open);
}

function syncMenu() {
  menu.hidden = !mobile.matches;
  setMenu(false);
}

document.body.classList.add('has-menu');
syncMenu();
mobile.addEventListener('change', syncMenu);
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add('is-visible');
      observer.unobserve(target);
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('[data-reveal]').forEach((element) => {
    element.classList.add('will-reveal');
    observer.observe(element);
  });
}

const dialog = document.querySelector('#project-dialog');
if (typeof dialog.showModal === 'function') {
  document.querySelectorAll('.project-open').forEach((button) => {
    button.hidden = false;
    button.addEventListener('click', () => {
      const project = button.closest('.project');
      const image = project.querySelector('img').cloneNode();
      image.removeAttribute('loading');
      dialog.querySelector('.dialog-image').replaceChildren(image);
      dialog.querySelector('#dialog-title').textContent = project.querySelector('h3').textContent;
      dialog.querySelector('.dialog-category').textContent = project.querySelector('.eyebrow').textContent;
      dialog.querySelector('.dialog-description').textContent = project.querySelector('.project-description').textContent;
      dialog.showModal();
    });
  });
  dialog.addEventListener('click', (event) => {
    if (!event.composedPath().includes(dialog.querySelector('.dialog-shell'))) dialog.close();
  });
}

const brief = document.querySelector('#brief');
brief.hidden = false;
brief.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(brief);
  const notes = data.get('notes').trim();
  if (!notes) {
    brief.querySelector('textarea').focus();
    brief.querySelector('.form-status').textContent = 'Add a few details about your project.';
    return;
  }

  const content = ['AVENFOLD CONSTRUCTION', 'Project brief', '', data.get('type'), '', notes, ''].join('\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'avenfold-project-brief.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  brief.querySelector('.form-status').textContent = 'Your brief is ready to share.';
});

const buildStage = document.querySelector('.build-stage');
const buildOptions = document.querySelector('.build-options');
const buildControls = document.querySelector('.build-controls');
const buildDescription = document.querySelector('.build-description');
const buildPlay = document.querySelector('.build-play');
const buildProgress = document.querySelector('#build-progress');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const buildDescriptions = {
  house: 'An exposed timber frame becomes a finished home with stone, oak cladding, and broad glazed openings.',
  renovation: 'An interior stripped back to the studs becomes a living room with oak joinery, warm plaster, and a stone fireplace.',
  office: 'Concrete slabs and columns give way to a glazed office with a landscaped street entrance.',
  apartment: 'An exposed concrete frame gains a stone facade, glass balconies, and planted terraces.'
};
let animationFrame = 0;
let selection = 0;
let galleryViewer;
const gallerySurface = document.querySelector('.build-model');
const galleryMeta = document.querySelector('.build-stage-meta');
const phaseLabel = document.querySelector('.build-phase');

function showBuildProgress(value) {
  buildProgress.value = Math.round(value);
  buildStage.style.setProperty('--progress', value + '%');
  buildStage.toggleAttribute('data-edge', value === 0 || value === 100);
  if (galleryViewer && gallerySurface.classList.contains('has-model')) {
    galleryViewer.setProgress(value / 100);
    const renovating = buildOptions.querySelector('[aria-pressed="true"]').dataset.build === 'renovation';
    const phase = value < 23 ? (renovating ? 'Existing shell' : 'Foundation') :
      value < 46 ? 'Structure' : value < 73 ? (renovating ? 'Fit-out' : 'Enclosure') : 'Finishes';
    if (phaseLabel.textContent !== phase) phaseLabel.textContent = phase;
  }
}

function stopBuildAnimation() {
  cancelAnimationFrame(animationFrame);
  animationFrame = 0;
  buildPlay.firstChild.nodeValue = 'Play transformation ';
  buildPlay.querySelector('span').textContent = '▶';
}

buildOptions.hidden = buildControls.hidden = false;
buildProgress.addEventListener('input', () => {
  stopBuildAnimation();
  showBuildProgress(Number(buildProgress.value));
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches && animationFrame) {
    stopBuildAnimation();
    showBuildProgress(100);
  }
});
function playBuild() {
  if (animationFrame) {
    stopBuildAnimation();
    return;
  }
  if (reducedMotion.matches) {
    showBuildProgress(Number(buildProgress.value) === 100 ? 0 : 100);
    return;
  }

  showBuildProgress(0);
  buildPlay.firstChild.nodeValue = 'Pause transformation ';
  buildPlay.querySelector('span').textContent = 'Ⅱ';
  const start = performance.now();
  function animateBuild(now) {
    const fraction = Math.min((now - start) / (galleryViewer ? 6200 : 3000), 1);
    showBuildProgress(100 * (fraction * fraction * (3 - 2 * fraction)));
    if (fraction < 1) animationFrame = requestAnimationFrame(animateBuild);
    else stopBuildAnimation();
  }
  animationFrame = requestAnimationFrame(animateBuild);
}
buildPlay.addEventListener('click', playBuild);

buildOptions.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-build]');
  if (!button) return;

  const currentSelection = ++selection;
  const { build } = button.dataset;
  if (galleryViewer && gallerySurface.classList.contains('has-model')) {
    activateBuild(button, build);
    const name = button.firstChild.textContent.trim();
    gallerySurface.setAttribute('aria-label', '3D architectural model: ' + name);
    galleryViewer.setModel(build);
    buildStage.querySelector('.build-before').src = './assets/' + build + '-started.webp';
    const finished = buildStage.querySelector('.build-after');
    finished.src = './assets/' + build + '-finished.webp';
    finished.alt = name + ', finished';
    showBuildProgress(100);
    if (!reducedMotion.matches) playBuild();
    return;
  }
  buildDescription.textContent = 'Loading preview…';
  const before = new Image();
  const after = new Image();
  before.src = './assets/' + build + '-started.webp';
  after.src = './assets/' + build + '-finished.webp';
  try {
    await Promise.all([before.decode(), after.decode()]);
  } catch {
    if (currentSelection === selection) buildDescription.textContent = 'This view could not load. Select the project to retry.';
    return;
  }
  if (currentSelection !== selection) return;

  activateBuild(button, build);
  before.className = 'build-before';
  before.alt = '';
  after.className = 'build-after';
  after.alt = 'Completed ' + button.firstChild.textContent.trim().toLowerCase() + ' beside its construction-stage view';
  buildStage.querySelector('.build-before').replaceWith(before);
  buildStage.querySelector('.build-after').replaceWith(after);
  showBuildProgress(52);
});

function activateBuild(button, build) {
  stopBuildAnimation();
  for (const option of buildOptions.querySelectorAll('button')) {
    option.setAttribute('aria-pressed', String(option === button));
  }
  buildDescription.textContent = buildDescriptions[build];
}

async function enableArchitecture() {
  if (!window.WebGL2RenderingContext) return;
  const { mountArchitecture } = await import('./architecture-view.js');
  const heroSurface = document.querySelector('.hero-model');
  const heroViewer = mountArchitecture(heroSurface, { hero: true });

  if (heroViewer && !reducedMotion.matches) {
    const start = performance.now();
    function introduceModel(now) {
      const time = Math.min((now - start) / 4650, 1);
      if (reducedMotion.matches || heroSurface.getBoundingClientRect().bottom < 0) {
        heroViewer.setProgress(1);
        return;
      }
      heroViewer.setProgress(0.33 + 0.67 * time);
      if (time < 1) requestAnimationFrame(introduceModel);
    }
    requestAnimationFrame(introduceModel);
  }

  function prepareGallery() {
    galleryViewer = mountArchitecture(gallerySurface);
    if (!galleryViewer) return;
    const active = buildOptions.querySelector('[aria-pressed="true"]');
    galleryViewer.setModel(active.dataset.build);
    gallerySurface.setAttribute('aria-label', '3D architectural model: ' + active.firstChild.textContent.trim());
    galleryMeta.hidden = false;
    showBuildProgress(100);
    galleryMeta.addEventListener('click', (event) => {
      const turn = event.target.closest('button[data-turn]');
      if (turn) galleryViewer.rotate(Number(turn.dataset.turn) * 0.26);
    });
  }

  if (!('IntersectionObserver' in window)) {
    prepareGallery();
    return;
  }
  const galleryObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      if (galleryViewer && animationFrame) stopBuildAnimation();
      return;
    }
    if (galleryViewer) return;
    prepareGallery();
    if (galleryViewer && !reducedMotion.matches) playBuild();
    if (!galleryViewer) galleryObserver.disconnect();
  }, { threshold: 0.36 });
  galleryObserver.observe(buildStage);
}

enableArchitecture().catch(() => {
  // The existing image comparison stays available if the 3D module cannot render.
});
