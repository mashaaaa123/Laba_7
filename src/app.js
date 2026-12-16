import { getServerUrl, setServerUrl, clearServerUrl } from './storage.js';
import { listItems, getStats, createItem, resolveItem, deleteItem } from './api.js';

const CATEGORIES = [
  { value: 'phone', label: 'Телефон' },
  { value: 'wallet', label: 'Кошелёк' },
  { value: 'documents', label: 'Документы' },
  { value: 'keys', label: 'Ключи' },
  { value: 'other', label: 'Другое' },
];

export function renderApp(root) {
  root.innerHTML = `
    <h1>Lost &amp; Found Board</h1>

    <section id="settings">
      <label>Адрес сервера:
        <input id="server-url" type="text" placeholder="http://localhost:8000" />
      </label>
      <button id="save-url">Сохранить</button>
      <button id="clear-url">Сбросить</button>
      <span id="url-status"></span>
    </section>

    <section id="stats"></section>

    <section id="filters">
      <h2>Фильтры</h2>
      <select id="f-type">
        <option value="">Все типы</option>
        <option value="lost">Потеряно</option>
        <option value="found">Найдено</option>
      </select>
      <select id="f-category">
        <option value="">Все категории</option>
        ${CATEGORIES.map(c => `<option value="${c.value}">${c.label}</option>`).join('')}
      </select>
      <select id="f-resolved">
        <option value="">Любой статус</option>
        <option value="false">Активные</option>
        <option value="true">Возвращены</option>
      </select>
      <input id="f-q" type="text" placeholder="Поиск по названию" />
      <button id="apply-filters">Применить</button>
    </section>

    <section id="create">
      <h2>Новое объявление</h2>
      <form id="create-form">
        <input id="i-title" type="text" placeholder="Название (мин. 3)" required minlength="3" maxlength="200" />
        <textarea id="i-description" placeholder="Описание" maxlength="2000"></textarea>
        <select id="i-type" required>
          <option value="lost">Потеряно</option>
          <option value="found">Найдено</option>
        </select>
        <select id="i-category" required>
          ${CATEGORIES.map(c => `<option value="${c.value}">${c.label}</option>`).join('')}
        </select>
        <input id="i-contact" type="text" placeholder="Контакт (мин. 3)" required minlength="3" maxlength="200" />
        <button type="submit">Создать</button>
      </form>
    </section>

    <section id="list">
      <h2>Объявления</h2>
      <ul id="items-list"></ul>
    </section>
  `;

  const $ = (sel) => root.querySelector(sel);
  const urlInput = $('#server-url');
  const status = $('#url-status');
  const listEl = $('#items-list');
  const statsEl = $('#stats');

  urlInput.value = getServerUrl();

  $('#save-url').addEventListener('click', () => {
    try {
      setServerUrl(urlInput.value);
      status.textContent = 'Сохранено';
      refresh();
    } catch (e) {
      status.textContent = e.message;
    }
  });

  $('#clear-url').addEventListener('click', () => {
    clearServerUrl();
    urlInput.value = '';
    status.textContent = 'Сброшено';
    listEl.innerHTML = '';
    statsEl.innerHTML = '';
  });

  $('#apply-filters').addEventListener('click', refresh);

  $('#create-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await createItem({
        title: $('#i-title').value,
        description: $('#i-description').value,
        item_type: $('#i-type').value,
        category: $('#i-category').value,
        contact: $('#i-contact').value,
      });
      $('#create-form').reset();
      await refresh();
    } catch (err) {
      alert('Ошибка создания: ' + err.message);
    }
  });

  function currentFilters() {
    const f = {};
    const t = $('#f-type').value;
    const c = $('#f-category').value;
    const r = $('#f-resolved').value;
    const q = $('#f-q').value.trim();
    if (t) f.item_type = t;
    if (c) f.category = c;
    if (r !== '') f.resolved = r === 'true';
    if (q) f.q = q;
    return f;
  }

  async function refresh() {
    if (!getServerUrl()) return;
    try {
      const [items, stats] = await Promise.all([
        listItems(currentFilters()),
        getStats(),
      ]);
      renderStats(stats);
      renderList(items);
    } catch (err) {
      listEl.innerHTML = `<li class="error">Ошибка: ${err.message}</li>`;
    }
  }

  function renderStats(s) {
    statsEl.innerHTML = `
      <strong>Всего:</strong> ${s.total} |
      <strong>Потеряно:</strong> ${s.lost} |
      <strong>Найдено:</strong> ${s.found} |
      <strong>Возвращено:</strong> ${s.resolved}
    `;
  }

  function renderList(items) {
    listEl.innerHTML = '';
    if (!items.length) {
      listEl.innerHTML = '<li>Пусто</li>';
      return;
    }
    for (const it of items) {
      const li = document.createElement('li');
      li.className = it.resolved ? 'resolved' : '';
      li.innerHTML = `
        <strong></strong>
        <span class="meta"></span>
        <p class="desc"></p>
        <span class="contact"></span>
        <div class="actions"></div>
      `;
      li.querySelector('strong').textContent = it.title;
      li.querySelector('.meta').textContent =
        ` [${it.item_type === 'lost' ? 'потеряно' : 'найдено'} / ${it.category}]` +
        (it.resolved ? ' ✅ возвращено' : '');
      li.querySelector('.desc').textContent = it.description || '';
      li.querySelector('.contact').textContent = 'Контакт: ' + it.contact;

      const actions = li.querySelector('.actions');

      if (!it.resolved) {
        const btnR = document.createElement('button');
        btnR.textContent = 'Отметить возвращённым';
        btnR.addEventListener('click', async () => {
          await resolveItem(it.id);
          await refresh();
        });
        actions.appendChild(btnR);
      }

      const btnD = document.createElement('button');
      btnD.textContent = 'Удалить';
      btnD.addEventListener('click', async () => {
        await deleteItem(it.id);
        await refresh();
      });
      actions.appendChild(btnD);

      listEl.appendChild(li);
    }
  }

  refresh();
}