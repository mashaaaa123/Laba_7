import { getServerUrl } from './storage.js';

function base() {
  const url = getServerUrl();
  if (!url) throw new Error('Server URL is not configured');
  return url;
}

async function handle(res) {
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}${text ? ': ' + text : ''}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function listItems(filters = {}) {
  const params = new URLSearchParams();
  if (filters.item_type) params.append('item_type', filters.item_type);
  if (filters.category) params.append('category', filters.category);
  if (filters.resolved !== undefined) params.append('resolved', String(filters.resolved));
  if (filters.q) params.append('q', filters.q);
  const qs = params.toString();
  const res = await fetch(`${base()}/items${qs ? '?' + qs : ''}`);
  return handle(res);
}

export async function getStats() {
  const res = await fetch(`${base()}/stats`);
  return handle(res);
}

export async function createItem(item) {
  const res = await fetch(`${base()}/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  });
  return handle(res);
}

export async function resolveItem(id) {
  const res = await fetch(`${base()}/items/${id}/resolve`, { method: 'PATCH' });
  return handle(res);
}

export async function deleteItem(id) {
  const res = await fetch(`${base()}/items/${id}`, { method: 'DELETE' });
  return handle(res);
}

export async function updateItem(id, data) {
  const res = await fetch(`${base()}/items/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return handle(res);
}