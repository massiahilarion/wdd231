// Home page: welcome message, live weather, and featured attractions.

import { initNav } from './nav.js';
import { initWeather } from './weather.js';
import { getJSON } from './utils.js';
import { loadItem, saveItem } from './storage.js';
import { attractionCard } from './cards.js';

function showWelcome() {
  const welcome = document.querySelector('#welcome');
  const lastVisit = loadItem('last-visit');

  welcome.textContent = lastVisit
    ? `Welcome back! Your last visit was on ${new Date(lastVisit).toLocaleDateString('en-GB', { dateStyle: 'long' })}.`
    : 'Welcome! Take a look around.';

  saveItem('last-visit', new Date().toISOString());
}

async function loadFeatured() {
  const container = document.querySelector('#featured');

  try {
    const attractions = await getJSON('data/attractions.json');
    const featured = attractions.filter((attraction) => attraction.featured);
    container.innerHTML = featured.map((attraction) => attractionCard(attraction)).join('');
  } catch (error) {
    console.error('Could not load attractions (open the site through a web server, not as a local file):', error);
    container.innerHTML = '<li class="message">Sorry, the featured attractions could not be loaded right now.</li>';
  }
}

initNav();
showWelcome();
initWeather();
loadFeatured();