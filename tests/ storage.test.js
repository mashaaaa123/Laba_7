import { describe, it, expect, beforeEach } from 'vitest';
import { getServerUrl, setServerUrl, clearServerUrl } from '../src/storage.js';

describe('storage', () => {
  beforeEach(() => localStorage.clear());

  it('пусто по умолчанию', () => {
    expect(getServerUrl()).toBe('');
  });

  it('сохраняет и возвращает URL', () => {
    setServerUrl('http://localhost:8000');
    expect(getServerUrl()).toBe('http://localhost:8000');
  });

  it('убирает пробелы и слэш в конце', () => {
    setServerUrl('  http://localhost:8000/  ');
    expect(getServerUrl()).toBe('http://localhost:8000');
  });

  it('бросает ошибку на пустой строке', () => {
    expect(() => setServerUrl('')).toThrow();
  });

  it('очищает URL', () => {
    setServerUrl('http://localhost:8000');
    clearServerUrl();
    expect(getServerUrl()).toBe('');
  });
});