// Thin wrapper around localStorage. Every key is prefixed so it stays unique to this site.

const PREFIX = 'discover-akwa-ibom:';

export function loadItem(key, fallback = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    // Storage can be blocked (private mode) or hold corrupt data, so fall back quietly.
    return fallback;
  }
}

export function saveItem(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}