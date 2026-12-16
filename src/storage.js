const KEY = 'server_url';

export function getServerUrl() {
  return localStorage.getItem(KEY) || '';
}

export function setServerUrl(url) {
  if (!url || typeof url !== 'string') throw new Error('URL must be a non-empty string');
  localStorage.setItem(KEY, url.trim().replace(/\/$/, ''));
}

export function clearServerUrl() {
  localStorage.removeItem(KEY);
}