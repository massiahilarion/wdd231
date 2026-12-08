// Current weather and a three-day forecast for Uyo from the free Open-Meteo API.

import { getJSON } from './utils.js';
import { loadItem, saveItem } from './storage.js';

const WEATHER_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=5.0377&longitude=7.9128' +
  '&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m' +
  '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
  '&timezone=Africa%2FLagos&forecast_days=3';

const WEATHER_CODES = {
  0: 'Clear sky',
  1: 'Mostly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Heavy rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with hail'
};

const describe = (code) => WEATHER_CODES[code] ?? 'Mixed conditions';

const convert = (celsius, unit) => Math.round(unit === 'F' ? (celsius * 9) / 5 + 32 : celsius);

const formatDay = (isoDate) =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });

function renderWeather(container, data, unit) {
  const { current, daily } = data;

  const days = daily.time.map((date, index) => ({
    date,
    high: daily.temperature_2m_max[index],
    low: daily.temperature_2m_min[index],
    rain: daily.precipitation_probability_max[index]
  }));

  container.innerHTML = `
    <div class="weather-now">
      <p class="temp">${convert(current.temperature_2m, unit)}&deg;${unit}</p>
      <p>${describe(current.weather_code)}</p>
    </div>
    <p>Humidity ${current.relative_humidity_2m}% &middot; Wind ${Math.round(current.wind_speed_10m)} km/h</p>
    <ul class="forecast">
      ${days
        .map(
          (day) => `
        <li>
          <strong>${formatDay(day.date)}</strong><br>
          High ${convert(day.high, unit)}&deg; / Low ${convert(day.low, unit)}&deg;<br>
          Rain chance ${day.rain}%
        </li>`
        )
        .join('')}
    </ul>`;
}

export async function initWeather() {
  const container = document.querySelector('#weather');
  const unitButtons = document.querySelectorAll('[data-unit]');
  let unit = loadItem('unit', 'C');
  let data = null;

  const setUnit = (next) => {
    unit = next;
    saveItem('unit', unit);
    unitButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.unit === unit)));
    if (data) renderWeather(container, data, unit);
  };

  unitButtons.forEach((button) => button.addEventListener('click', () => setUnit(button.dataset.unit)));
  setUnit(unit);

  try {
    data = await getJSON(WEATHER_URL);
    saveItem('last-weather', { data, savedAt: Date.now() });
    renderWeather(container, data, unit);
  } catch (error) {
    console.error('Weather request failed:', error);
    const cached = loadItem('last-weather');
    if (cached) {
      data = cached.data;
      renderWeather(container, data, unit);
      const savedAt = new Date(cached.savedAt).toLocaleString('en-GB');
      container.insertAdjacentHTML('beforeend', `<p class="note">Live weather is unavailable. Showing the last saved forecast from ${savedAt}.</p>`);
    } else {
      container.innerHTML = '<p class="message">Sorry, the weather could not be loaded right now. Please try again later.</p>';
    }
  }
}