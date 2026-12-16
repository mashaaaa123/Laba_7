import { describe, it, expect, beforeEach, vi } from 'vitest';
import { listItems, getStats, createItem, resolveItem, deleteItem } from '../src/api.js';
import { setServerUrl } from '../src/storage.js';

describe('api', () => {
  beforeEach(() => {
    localStorage.clear();
    setServerUrl('http://localhost:8000');
    global.fetch = vi.fn();
  });

  it('ошибка, если адрес не задан', async () => {
    localStorage.clear();
    await expect(listItems()).rejects.toThrow(/not configured/);
  });

  it('listItems без фильтров', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => [] });
    await listItems();
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:8000/items');
  });

  it('listItems с фильтрами строит query', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => [] });
    await listItems({ item_type: 'lost', category: 'phone', resolved: false, q: 'зонт' });
    const calledUrl = global.fetch.mock.calls[0][0];
    expect(calledUrl).toContain('item_type=lost');
    expect(calledUrl).toContain('category=phone');
    expect(calledUrl).toContain('resolved=false');
    expect(calledUrl).toContain('q=');
  });

  it('getStats вызывает /stats', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ total: 1, lost: 1, found: 0, resolved: 0 }),
    });
    const s = await getStats();
    expect(global.fetch).toHaveBeenCalledWith('http://localhost:8000/stats');
    expect(s.total).toBe(1);
  });

  it('createItem шлёт POST с JSON', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => ({ id: 1 }) });
    await createItem({
      title: 'Зонт',
      description: 'Чёрный',
      item_type: 'lost',
      category: 'other',
      contact: '@me',
    });
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('http://localhost:8000/items');
    expect(opts.method).toBe('POST');
    expect(JSON.parse(opts.body).title).toBe('Зонт');
  });

  it('resolveItem шлёт PATCH /items/{id}/resolve', async () => {
    global.fetch.mockResolvedValue({ ok: true, json: async () => ({}) });
    await resolveItem(7);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/items/7/resolve',
      { method: 'PATCH' }
    );
  });

  it('deleteItem шлёт DELETE и обрабатывает 204', async () => {
    global.fetch.mockResolvedValue({ ok: true, status: 204 });
    const r = await deleteItem(5);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/items/5',
      { method: 'DELETE' }
    );
    expect(r).toBeNull();
  });

  it('бросает ошибку на не-ok ответе', async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 500, text: async () => 'boom' });
    await expect(getStats()).rejects.toThrow(/HTTP 500/);
  });
});