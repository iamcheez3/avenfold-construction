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
