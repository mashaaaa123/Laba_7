import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderApp } from '../src/app.js';

describe('app', () => {
  let root;

  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = '<div id="app"></div>';
    root = document.getElementById('app');
    global.fetch = vi.fn().mockImplementation((url) => {
      if (url.endsWith('/stats')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ total: 0, lost: 0, found: 0, resolved: 0 }),
        });
      }
      return Promise.resolve({ ok: true, json: async () => [] });
    });
  });

  it('рендерит поля ввода адреса и кнопки', () => {
    renderApp(root);
    expect(root.querySelector('#server-url')).toBeTruthy();
    expect(root.querySelector('#save-url')).toBeTruthy();
    expect(root.querySelector('#create-form')).toBeTruthy();
  });

  it('сохраняет адрес в localStorage', () => {
    renderApp(root);
    root.querySelector('#server-url').value = 'http://localhost:8000';
    root.querySelector('#save-url').click();
    expect(localStorage.getItem('server_url')).toBe('http://localhost:8000');
  });

  it('сбрасывает адрес', () => {
    localStorage.setItem('server_url', 'http://localhost:8000');
    renderApp(root);
    root.querySelector('#clear-url').click();
    expect(localStorage.getItem('server_url')).toBeNull();
  });

  it('при сохранении адреса вызывает /items и /stats', async () => {
    renderApp(root);
    root.querySelector('#server-url').value = 'http://localhost:8000';
    root.querySelector('#save-url').click();
    await new Promise(r => setTimeout(r, 0));
    const urls = global.fetch.mock.calls.map(c => c[0]);
    expect(urls.some(u => u.endsWith('/items'))).toBe(true);
    expect(urls.some(u => u.endsWith('/stats'))).toBe(true);
  });
});