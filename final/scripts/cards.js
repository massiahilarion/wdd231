// Builds the HTML for attraction and event cards using template literals.

import { escapeHTML } from './utils.js';

export const CATEGORIES = {
  'beach-nature': {
    label: 'Beach and Nature',
    image: 'card-beach-nature.webp',
    alt: 'Illustration of a palm-lined beach at sunset'
  },
  'parks-leisure': {
    label: 'Parks and Leisure',
    image: 'card-parks-leisure.webp',
    alt: 'Illustration of a green park with a Ferris wheel'
  },
  history: {
    label: 'History',
    image: 'card-history.webp',
    alt: 'Illustration of a historic building with columns'
  },
  culture: {
    label: 'Culture and Crafts',
    image: 'card-culture.webp',
    alt: 'Illustration of a carved mask on a woven pattern'
  },
  modern: {
    label: 'Modern Landmarks',
    image: 'card-modern.webp',
    alt: 'Illustration of a stadium with floodlights'
  }
};

// Returns the <img> tag for one attraction. Each place has its own picture named after its id
// (for example images/ibeno-beach.webp). If that file is missing, the category picture is used instead.
export function attractionImage(attraction, { lazy = true } = {}) {
  const category = CATEGORIES[attraction.category];
  const name = escapeHTML(attraction.name);

  return `<img src="images/${attraction.id}.webp" alt="Picture of ${name}" width="480" height="320"${lazy ? ' loading="lazy"' : ''} onerror="this.onerror=null;this.src='images/${category.image}'">`;
}

export function attractionCard(attraction, { actions = false, saved = false } = {}) {
  const category = CATEGORIES[attraction.category];
  const name = escapeHTML(attraction.name);

  const buttons = actions
    ? `<div class="card-actions">
          <button class="btn" type="button" data-action="details" data-id="${attraction.id}" aria-label="Details: ${name}">Details</button>
          <button class="btn btn-alt save-btn" type="button" data-action="save" data-id="${attraction.id}" aria-pressed="${saved}" aria-label="Save ${name} to my list">Save</button>
        </div>`
    : '';

  return `
    <li class="card" data-id="${attraction.id}">
      ${attractionImage(attraction)}
      <div class="card-body">
        <div class="card-head">
          <h3>${name}</h3>
          <span class="badge">${category.label}</span>
        </div>
        <dl class="meta">
          <dt>Town</dt><dd>${escapeHTML(attraction.town)}</dd>
          <dt>Best for</dt><dd>${escapeHTML(attraction.bestFor)}</dd>
        </dl>
        <p>${escapeHTML(attraction.summary)}</p>
        ${buttons}
      </div>
    </li>`;
}

export function eventCard(event) {
  return `
    <li class="card">
      <div class="card-body">
        <h3>${escapeHTML(event.name)}</h3>
        <p><span class="badge">${escapeHTML(event.period)}</span></p>
        <dl class="meta">
          <dt>Where</dt><dd>${escapeHTML(event.place)}</dd>
        </dl>
        <p>${escapeHTML(event.description)}</p>
      </div>
    </li>`;
}

export function foodCard(dish) {
  return `
    <li class="card">
      <div class="card-body">
        <h3>${escapeHTML(dish.name)}</h3>
        <p>${escapeHTML(dish.description)}</p>
        <dl class="meta">
          <dt>Made with</dt><dd>${escapeHTML(dish.ingredients)}</dd>
          <dt>Served</dt><dd>${escapeHTML(dish.servedWith)}</dd>
        </dl>
      </div>
    </li>`;
}