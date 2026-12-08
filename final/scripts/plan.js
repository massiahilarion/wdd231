// Plan Your Visit page: festivals from JSON and the inquiry form.

import { initNav } from './nav.js';
import { getJSON } from './utils.js';
import { loadItem, saveItem } from './storage.js';
import { eventCard } from './cards.js';

async function loadEvents() {
  const container = document.querySelector('#events-grid');

  try {
    const events = await getJSON('data/events.json');
    container.innerHTML = events.map((event) => eventCard(event)).join('');
  } catch (error) {
    console.error('Could not load events (open the site through a web server, not as a local file):', error);
    container.innerHTML = '<li class="message">Sorry, the events could not be loaded right now.</li>';
  }
}

function initForm() {
  const form = document.querySelector('#inquiry-form');
  const nameInput = form.querySelector('#name');
  const monthInput = form.querySelector('#month');
  const message = form.querySelector('#message');
  const counter = form.querySelector('#message-count');

  // Remember the visitor's name for next time and do not allow months in the past.
  nameInput.value = loadItem('inquirer-name', '');
  monthInput.min = new Date().toISOString().slice(0, 7);

  const updateCounter = () => {
    counter.textContent = `${message.value.length} of ${message.maxLength} characters used`;
  };
  message.addEventListener('input', updateCounter);
  updateCounter();

  form.addEventListener('submit', () => {
    saveItem('inquirer-name', nameInput.value.trim());
  });
}

initNav();
loadEvents();
initForm();