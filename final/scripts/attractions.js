// Attractions page: filtering, sorting, saved places, a details modal, and the food list.

import { initNav } from './nav.js';
import { getJSON, escapeHTML } from './utils.js';
import { loadItem, saveItem } from './storage.js';
import { CATEGORIES, attractionCard, attractionImage, foodCard } from './cards.js';

const filters = document.querySelector('#filters');
const grid = document.querySelector('#attractions-grid');
const countText = document.querySelector('#results-count');
const categorySelect = document.querySelector('#category');
const sortSelect = document.querySelector('#sort');
const searchInput = document.querySelector('#search');
const savedOnlyBox = document.querySelector('#saved-only');
const dialog = document.querySelector('#detail-dialog');
const dialogContent = document.querySelector('#detail-content');

// Page state. The category, sort order, and saved places are restored from localStorage.
const state = {
  items: [],
  category: loadItem('category', 'all'),
  sort: loadItem('sort', 'name'),
  query: '',
  onlySaved: loadItem('only-saved', false),
  saved: new Set(loadItem('saved', []))
};

let lastTrigger = null;

function buildCategoryOptions() {
  const counts = state.items.reduce((totals, item) => {
    totals[item.category] = (totals[item.category] ?? 0) + 1;
    return totals;
  }, {});

  const options = Object.entries(CATEGORIES).map(
    ([key, { label }]) => `<option value="${key}">${label} (${counts[key] ?? 0})</option>`
  );

  categorySelect.innerHTML = `<option value="all">All categories (${state.items.length})</option>${options.join('')}`;

  if (state.category !== 'all' && !(state.category in CATEGORIES)) {
    state.category = 'all';
  }
  categorySelect.value = state.category;
}

function visibleItems() {
  const query = state.query.trim().toLowerCase();

  return state.items
    .filter((item) => state.category === 'all' || item.category === state.category)
    .filter((item) => !state.onlySaved || state.saved.has(item.id))
    .filter(
      (item) =>
        !query || [item.name, item.town, item.bestFor, item.summary].some((text) => text.toLowerCase().includes(query))
    )
    .sort((a, b) => a[state.sort].localeCompare(b[state.sort]) || a.name.localeCompare(b.name));
}

function updateCount(shown) {
  countText.textContent = `Showing ${shown} of ${state.items.length} attractions. ${state.saved.size} saved.`;
}

function render() {
  const items = visibleItems();

  grid.innerHTML = items.length
    ? items.map((item) => attractionCard(item, { actions: true, saved: state.saved.has(item.id) })).join('')
    : '<li class="message">No attractions match your filters. Try a different search or category.</li>';

  updateCount(items.length);
}

function openDetails(item, trigger) {
  const category = CATEGORIES[item.category];
  lastTrigger = trigger;

  dialogContent.innerHTML = `
    ${attractionImage(item, { lazy: false })}
    <h2 id="detail-title">${escapeHTML(item.name)}</h2>
    <p><span class="badge">${category.label}</span></p>
    <dl class="meta">
      <dt>Town</dt><dd>${escapeHTML(item.town)}</dd>
      <dt>Best for</dt><dd>${escapeHTML(item.bestFor)}</dd>
      <dt>Good to know</dt><dd>${escapeHTML(item.fact)}</dd>
    </dl>
    <p>${escapeHTML(item.details)}</p>
    <form method="dialog"><button class="btn" type="submit">Close</button></form>`;

  document.body.classList.add('modal-open');
  dialog.showModal();
}

function toggleSaved(item, button) {
  if (state.saved.has(item.id)) {
    state.saved.delete(item.id);
  } else {
    state.saved.add(item.id);
  }
  saveItem('saved', [...state.saved]);

  if (state.onlySaved) {
    // The card may disappear from the list, so redraw and move focus somewhere stable.
    render();
    countText.focus();
  } else {
    button.setAttribute('aria-pressed', String(state.saved.has(item.id)));
    updateCount(visibleItems().length);
  }
}

function attachEvents() {
  filters.addEventListener('submit', (event) => event.preventDefault());

  categorySelect.addEventListener('change', () => {
    state.category = categorySelect.value;
    saveItem('category', state.category);
    render();
  });

  sortSelect.addEventListener('change', () => {
    state.sort = sortSelect.value;
    saveItem('sort', state.sort);
    render();
  });

  searchInput.addEventListener('input', () => {
    state.query = searchInput.value;
    render();
  });

  savedOnlyBox.addEventListener('change', () => {
    state.onlySaved = savedOnlyBox.checked;
    saveItem('only-saved', state.onlySaved);
    render();
  });

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const item = state.items.find((entry) => entry.id === button.dataset.id);
    if (button.dataset.action === 'details') {
      openDetails(item, button);
    } else {
      toggleSaved(item, button);
    }
  });

  // Clicking the dark backdrop (outside the dialog box) closes the dialog.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
    if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
  });
}

async function loadFood() {
  const container = document.querySelector('#food-grid');

  try {
    const dishes = await getJSON('data/food.json');
    container.innerHTML = dishes.map((dish) => foodCard(dish)).join('');
  } catch (error) {
    console.error('Could not load food data:', error);
    container.innerHTML = '<li class="message">Sorry, the food list could not be loaded right now.</li>';
  }
}

async function init() {
  initNav();
  sortSelect.value = state.sort;
  savedOnlyBox.checked = state.onlySaved;
  attachEvents();
  loadFood();

  try {
    state.items = await getJSON('data/attractions.json');
    buildCategoryOptions();
    render();
  } catch (error) {
    console.error('Could not load attractions (open the site through a web server, not as a local file):', error);
    grid.innerHTML = '<li class="message">Sorry, the attractions could not be loaded. Please refresh the page or try again later.</li>';
    countText.textContent = '';
  }
}

init();