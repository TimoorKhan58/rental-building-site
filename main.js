/* All content and enquiry links are usable before these controls initialize. */
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-navigation');
const mobile = window.matchMedia('(max-width: 42rem)');

function setMenu(open, restoreFocus = false) {
  toggle.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobile.matches && !open;
  if (restoreFocus) toggle.focus();
}

function syncMenu() {
  const focusWasInMenu = navigation.contains(document.activeElement);
  toggle.hidden = !mobile.matches;
  setMenu(false, mobile.matches && focusWasInMenu);
}

syncMenu();
mobile.addEventListener('change', syncMenu);
toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false, true);
  }
});

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const target = document.getElementById(anchor.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    if (toggle.getAttribute('aria-expanded') === 'true') setMenu(false);
    if (location.hash !== anchor.hash) history.pushState(null, '', anchor.hash);
    const focusTarget = target.id === 'main' ? target : target.querySelector('h1, h2') || target;
    focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
    target.scrollIntoView();
  });
});

const filters = document.querySelector('.filters');
if (filters) {
  const buttons = [...filters.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-category]')];
  const status = document.querySelector('#filter-status');

  function applyFilter(value) {
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === value));
    for (const card of cards) card.hidden = value !== 'all' && card.dataset.category !== value;
    const count = cards.filter((card) => !card.hidden).length;
    status.textContent = `Showing ${count} rental ${count === 1 ? 'type' : 'types'}.`;
  }

  const params = new URLSearchParams(location.search);
  const requested = (params.get('unit') || params.get('filter') || '').toLowerCase();
  const hasFilter = buttons.some((button) => button.dataset.filter === requested);
  applyFilter(hasFilter ? requested : 'all');
  filters.hidden = false;
  if (hasFilter && requested !== 'all' && !location.hash) {
    document.querySelector('.unit-comparison').scrollIntoView();
  }

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button) applyFilter(button.dataset.filter);
  });
}

const viewingOptions = document.querySelector('.viewing-options');
if (viewingOptions) {
  const whatsapp = document.querySelector('#contact a[data-enquiry]');
  const choices = [...viewingOptions.querySelectorAll('[data-viewing-href]')];

  viewingOptions.hidden = false;
  viewingOptions.addEventListener('click', (event) => {
    const selected = event.target.closest('button[data-viewing-href]');
    if (!selected) return;
    for (const choice of choices) choice.setAttribute('aria-pressed', String(choice === selected));
    whatsapp.href = selected.dataset.viewingHref;
    whatsapp.dataset.unit = selected.dataset.viewingUnit;
  });
}
