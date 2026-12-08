// Form action page: shows the details that were submitted from the inquiry form.

import { initNav } from './nav.js';
import { escapeHTML } from './utils.js';

const FIELDS = [
  ['name', 'Name'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['topic', 'Topic'],
  ['visitor', 'Visitor type'],
  ['month', 'Planned visit'],
  ['travellers', 'Travellers'],
  ['interests', 'Interests'],
  ['message', 'Message']
];

const formatValue = (key, value) =>
  key === 'month'
    ? new Date(`${value}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    : value;

function showSummary() {
  const params = new URLSearchParams(window.location.search);
  const summary = document.querySelector('#summary');
  const greeting = document.querySelector('#thanks-heading');

  const rows = FIELDS.map(([key, label]) => ({
    label,
    value: formatValue(key, params.getAll(key).filter(Boolean).join(', '))
  })).filter((row) => row.value && row.value !== 'Invalid Date');

  if (rows.length === 0) {
    greeting.textContent = 'No inquiry found';
    summary.innerHTML =
      '<p>We could not find any form details. <a href="plan-your-visit.html#inquiry">Go to the inquiry form</a> to send one.</p>';
    return;
  }

  const name = params.get('name');
  if (name) greeting.textContent = `Thank you, ${name}`;

  summary.innerHTML = `
    <p>Here is what you entered:</p>
    <dl class="meta">
      ${rows.map((row) => `<dt>${row.label}</dt><dd>${escapeHTML(row.value)}</dd>`).join('')}
    </dl>`;
}

initNav();
showSummary();