// localStorage wrapper. Keys are prefixed because every project on
// username.github.io shares one storage area.
const PREFIX = 'closingin:';

export function load(key, fallback) {
  try {
    const value = localStorage.getItem(PREFIX + key);
    return value === null ? fallback : JSON.parse(value);
  } catch {
    return fallback;
  }
}

export function save(key, value, raw = false) {
  try {
    localStorage.setItem(PREFIX + key, raw ? value : JSON.stringify(value));
  } catch {
    /* private window or full storage: the game still works */
  }
}
