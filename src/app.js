import { getServerUrl, setServerUrl, clearServerUrl } from './storage.js';
import { listItems, getStats, createItem, resolveItem, deleteItem } from './api.js';

const CATEGORIES = [
  { value: 'phone', label: 'Телефон' },
  { value: 'wallet', label: 'Кошелёк' },
  { value: 'documents', label: 'Документы' },
  { value: 'keys', label: 'Ключи' },
  { value: 'other', label: 'Другое' },
];

const TYPE_LABELS = {
  lost: 'Потеряно',
  found: 'Найдено',
};

export function renderApp(root) {
  root.innerHTML = `
    <h1>Доска находок и потерь</h1>

    <section id="settings">
      <label>Адрес сервера:
        <input id="server-url" type="text" placeholder="http://localhost:8000" />
      </label>
      <button id="save-url">Сохранить</button>
      <button id="clear-url" class="secondary">Сбросить</button>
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
        ${CATEGORIES.map((c) => `<option value="${c.value}">${c.label}</option>`).join('')}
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
        <input id="i-title" type="text" placeholder="Название (мин. 3 символа)" required minlength="3" maxlength="200" />
        <textarea id="i-description" placeholder="Описание: где и когда потеряли или нашли"></textarea>
        <select id="i-type" required>
          <option value="lost">Потеряно</option>
          <option value="found">Найдено</option>
        </select>
        <select id="i-category" required>
          ${CATEGORIES.map((c) => `<option value="${c.value}">${c.label}</option>`).join('')}
        </select>
        <input id="i-contact" type="text" placeholder="Контакт для связи (мин. 3 символа)" required minlength="3" maxlength="200" />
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
      const [items, stats] = await Promise.all([listItems(currentFilters()), getStats()]);
      renderStats(stats);
      renderList(items);
    } catch (err) {
      listEl.innerHTML = `<li class="error">Ошибка: ${err.message}</li>`;
    }
  }

  function renderStats(s) {
    statsEl.innerHTML = `
      <span><strong>Всего:</strong> ${s.total}</span>
      <span><strong>Потеряно:</strong> ${s.lost}</span>
      <span><strong>Найдено:</strong> ${s.found}</span>
      <span><strong>Возвращено:</strong> ${s.resolved}</span>
    `;
  }

  function renderList(items) {
    listEl.innerHTML = '';
    if (!items.length) {
      listEl.innerHTML = '<li>Объявлений пока нет</li>';
      return;
    }
    for (const it of items) {
      const li = document.createElement('li');
      if (it.resolved) li.classList.add('resolved');

      const title = document.createElement('div');
      title.className = 'item-title';
      title.textContent = it.title;

      const meta = document.createElement('div');
      meta.className = 'item-meta';
      const cat = CATEGORIES.find((c) => c.value === it.category)?.label || it.category;
      meta.textContent = `${TYPE_LABELS[it.item_type] || it.item_type} · ${cat}` + (it.resolved ? ' · Возвращено' : '');

      const desc = document.createElement('div');
      desc.className = 'item-desc';
      desc.textContent = it.description || 'Без описания';

      const contact = document.createElement('div');
      contact.className = 'item-contact';
      contact.textContent = 'Контакт: ' + it.contact;

      const actions = document.createElement('div');
      actions.className = 'item-actions';

      if (!it.resolved) {
        const btnR = document.createElement('button');
        btnR.className = 'success';
        btnR.textContent = 'Отметить возвращённым';
        btnR.addEventListener('click', async () => {
          await resolveItem(it.id);
          await refresh();
        });
        actions.appendChild(btnR);
      }

      const btnD = document.createElement('button');
      btnD.className = 'danger';
      btnD.textContent = 'Удалить';
      btnD.addEventListener('click', async () => {
        await deleteItem(it.id);
        await refresh();
      });
      actions.appendChild(btnD);

      li.append(title, meta, desc, contact, actions);
      listEl.appendChild(li);
    }
  }

  refresh();
}