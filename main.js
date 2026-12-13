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

  const finder = document.querySelector('.finder');
  const reset = document.querySelector('#reset-search');
  const comparison = document.querySelector('#comparison');
  const type = finder.elements.unit;
  const budget = finder.elements.budget;

  function applyFilter(value, persist = true) {
    type.value = value;
    if (persist) {
      const url = new URL(location.href);
      url.searchParams.delete('filter');
      if (value === 'all') url.searchParams.delete('unit');
      else url.searchParams.set('unit', value);
      if (budget.value) url.searchParams.set('budget', budget.value);
      else url.searchParams.delete('budget');
      url.hash = 'comparison';
      history.replaceState(null, '', url);
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === value));
    for (const card of cards) {
      card.hidden = (value !== 'all' && card.dataset.category !== value) ||
        (budget.value !== '' && Number(card.dataset.min) > Number(budget.value));
    }
    const count = cards.filter(card => !card.hidden).length;
    const limit = budget.value ? ' starting at or below ' + budget.selectedOptions[0].textContent : '';
    status.textContent = count
      ? count + ' rental ' + (count === 1 ? 'type' : 'types') + limit + '. Rents are indicative.'
      : 'No matching spaces' + limit + '. Try another type or increase your budget.';
    reset.hidden = !budget.value && value === 'all';
  }

  const params = new URLSearchParams(location.search);
  const requested = (params.get('unit') || params.get('filter') || '').toLowerCase();
  budget.value = params.get('budget') || '';
  if (budget.selectedIndex < 0) budget.value = '';
  applyFilter(buttons.some(button => button.dataset.filter === requested) ? requested : 'all', false);
  filters.hidden = finder.hidden = false;
  if (type.value !== 'all' && !location.hash) comparison.scrollIntoView();
  finder.addEventListener('submit', event => {
    event.preventDefault();
    applyFilter(type.value);
    comparison.focus({ preventScroll:true });
    comparison.scrollIntoView();
  });
  reset.addEventListener('click', () => {
    budget.value = '';
    applyFilter('all');
    buttons[0].focus();
  });
  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-filter]');
    if (button) applyFilter(button.dataset.filter);
  });
}

const whatsapp = document.querySelector('#contact a[data-enquiry]');
if (whatsapp) {
  const preference = document.querySelector('.preference');
  const input = preference.querySelector('input');
  const choices = [...document.querySelectorAll('[data-viewing-href]')];
  const initial = whatsapp.href;
  function updateEnquiry() {
    const choice = choices.find(button => button.getAttribute('aria-pressed') === 'true');
    const url = new URL(choice?.dataset.viewingHref || initial);
    if (input.value.trim()) url.searchParams.set('text', url.searchParams.get('text') + ' My preferred time is ' + input.value.trim() + '.');
    whatsapp.href = url.href;
    if (choice) whatsapp.dataset.unit = choice.dataset.viewingUnit;
  }
  preference.hidden = false;
  input.addEventListener('input', updateEnquiry);
  if (choices.length) document.querySelector('.viewing-options').hidden = false;
  choices.forEach(button => button.addEventListener('click', () => {
    choices.forEach(el => el.setAttribute('aria-pressed', String(el === button)));
    updateEnquiry();
  }));
}

const slides = document.querySelector('.slides');
if (slides) {
  const options = [...slides.querySelectorAll('[aria-pressed]')];
  const heading = document.querySelector('#home-title');
  const lead = document.querySelector('.hero .hero-lead');
  const link = document.querySelector('.hero-actions a');
  const photo = document.querySelector('#gallery img');
  const original = [heading, lead, link, photo].map(el => el.cloneNode(true));
  let current = 0;
  function show(index) {
    current = (index + options.length) % options.length;
    const active = options[current];
    options.forEach(el => el.setAttribute('aria-pressed', String(el === active)));
    const { image, alt, link: route, copy } = active.dataset;
    const label = active.dataset.label;
    heading.firstChild.textContent = image ? label + ' for rent ' : original[0].firstChild.textContent;
    lead.textContent = copy || original[1].textContent;
    link.href = route || original[2].getAttribute('href');
    link.textContent = image ? 'Explore ' + label.toLowerCase() : original[2].textContent;
    photo.srcset = image ? '/assets/media/' + image + '-800.webp 800w' : original[3].srcset;
    photo.alt = alt || original[3].alt;
  }
  slides.firstElementChild.onclick = () => show(current - 1);
  slides.lastElementChild.onclick = () => show(current + 1);
  options.forEach((el, i) => el.onclick = () => show(i));
  let start;
  const hero = slides.closest('.hero');
  hero.addEventListener('touchstart', event => { start = event.touches[0]; }, { passive:true });
  hero.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = start.clientX - end.clientX;
    if (Math.abs(dx) > Math.max(55, 2 * Math.abs(start.clientY - end.clientY))) show(current + Math.sign(dx));
    start = null;
  });
  slides.hidden = false;
}

const planner = document.querySelector('.planner');
if (planner) {
  const choice = planner.querySelector('select');
  const charges = [...planner.querySelectorAll('input')];
  const total = planner.querySelector('output');
  const link = planner.querySelector('[data-enquiry]');
  const selected = new URLSearchParams(location.search).get('space');
  if ([...choice.options].some(option => option.value === selected)) choice.value = selected;
  const amount = new Intl.NumberFormat('en-PK');
  function estimate() {
    const option = choice.selectedOptions[0];
    const range = extra => 'PKR ' + [option.dataset.low, option.dataset.high]
      .map(value => amount.format(Number(value) + extra)).join('–');
    planner.querySelector('#monthly').textContent = 'First month: ' + range(0);
    const invalid = charges.some(input => !input.validity.valid);
    total.textContent = invalid ? 'Enter whole amounts from 0 to 999,999,999.' :
      range(charges.reduce((sum, input) => sum + Number(input.value), 0));
    const url = new URL(link.href);
    url.searchParams.set('text', 'Hi City Center, could you confirm the rent, deposit, advance and other charges for a ' + option.textContent.toLowerCase() + ' in C1 Markaz, B-17?');
    link.href = url.href;
    link.dataset.unit = choice.value;
  }
  planner.addEventListener('input', estimate);
  planner.addEventListener('change', estimate);
  estimate();
  planner.hidden = false;
}
