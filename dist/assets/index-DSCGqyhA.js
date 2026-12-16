(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))c(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const d of i.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&c(d)}).observe(document,{childList:!0,subtree:!0});function a(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function c(o){if(o.ep)return;o.ep=!0;const i=a(o);fetch(o.href,i)}})();const g="server_url";function y(){return localStorage.getItem(g)||""}function $(t){if(!t||typeof t!="string")throw new Error("URL must be a non-empty string");localStorage.setItem(g,t.trim().replace(/\/$/,""))}function w(){localStorage.removeItem(g)}function f(){const t=y();if(!t)throw new Error("Server URL is not configured");return t}async function m(t){if(!t.ok){const e=await t.text().catch(()=>"");throw new Error(`HTTP ${t.status}${e?": "+e:""}`)}return t.status===204?null:t.json()}async function E(t={}){const e=new URLSearchParams;t.item_type&&e.append("item_type",t.item_type),t.category&&e.append("category",t.category),t.resolved!==void 0&&e.append("resolved",String(t.resolved)),t.q&&e.append("q",t.q);const a=e.toString(),c=await fetch(`${f()}/items${a?"?"+a:""}`);return m(c)}async function S(){const t=await fetch(`${f()}/stats`);return m(t)}async function x(t){const e=await fetch(`${f()}/items`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)});return m(e)}async function q(t){const e=await fetch(`${f()}/items/${t}/resolve`,{method:"PATCH"});return m(e)}async function C(t){const e=await fetch(`${f()}/items/${t}`,{method:"DELETE"});return m(e)}const h=[{value:"phone",label:"Телефон"},{value:"wallet",label:"Кошелёк"},{value:"documents",label:"Документы"},{value:"keys",label:"Ключи"},{value:"other",label:"Другое"}];function T(t){t.innerHTML=`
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
        ${h.map(n=>`<option value="${n.value}">${n.label}</option>`).join("")}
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
          ${h.map(n=>`<option value="${n.value}">${n.label}</option>`).join("")}
        </select>
        <input id="i-contact" type="text" placeholder="Контакт (мин. 3)" required minlength="3" maxlength="200" />
        <button type="submit">Создать</button>
      </form>
    </section>

    <section id="list">
      <h2>Объявления</h2>
      <ul id="items-list"></ul>
    </section>
  `;const e=n=>t.querySelector(n),a=e("#server-url"),c=e("#url-status"),o=e("#items-list"),i=e("#stats");a.value=y(),e("#save-url").addEventListener("click",()=>{try{$(a.value),c.textContent="Сохранено",l()}catch(n){c.textContent=n.message}}),e("#clear-url").addEventListener("click",()=>{w(),a.value="",c.textContent="Сброшено",o.innerHTML="",i.innerHTML=""}),e("#apply-filters").addEventListener("click",l),e("#create-form").addEventListener("submit",async n=>{n.preventDefault();try{await x({title:e("#i-title").value,description:e("#i-description").value,item_type:e("#i-type").value,category:e("#i-category").value,contact:e("#i-contact").value}),e("#create-form").reset(),await l()}catch(r){alert("Ошибка создания: "+r.message)}});function d(){const n={},r=e("#f-type").value,s=e("#f-category").value,p=e("#f-resolved").value,u=e("#f-q").value.trim();return r&&(n.item_type=r),s&&(n.category=s),p!==""&&(n.resolved=p==="true"),u&&(n.q=u),n}async function l(){if(y())try{const[n,r]=await Promise.all([E(d()),S()]);b(r),L(n)}catch(n){o.innerHTML=`<li class="error">Ошибка: ${n.message}</li>`}}function b(n){i.innerHTML=`
      <strong>Всего:</strong> ${n.total} |
      <strong>Потеряно:</strong> ${n.lost} |
      <strong>Найдено:</strong> ${n.found} |
      <strong>Возвращено:</strong> ${n.resolved}
    `}function L(n){if(o.innerHTML="",!n.length){o.innerHTML="<li>Пусто</li>";return}for(const r of n){const s=document.createElement("li");s.className=r.resolved?"resolved":"",s.innerHTML=`
        <strong></strong>
        <span class="meta"></span>
        <p class="desc"></p>
        <span class="contact"></span>
        <div class="actions"></div>
      `,s.querySelector("strong").textContent=r.title,s.querySelector(".meta").textContent=` [${r.item_type==="lost"?"потеряно":"найдено"} / ${r.category}]`+(r.resolved?" ✅ возвращено":""),s.querySelector(".desc").textContent=r.description||"",s.querySelector(".contact").textContent="Контакт: "+r.contact;const p=s.querySelector(".actions");if(!r.resolved){const v=document.createElement("button");v.textContent="Отметить возвращённым",v.addEventListener("click",async()=>{await q(r.id),await l()}),p.appendChild(v)}const u=document.createElement("button");u.textContent="Удалить",u.addEventListener("click",async()=>{await C(r.id),await l()}),p.appendChild(u),o.appendChild(s)}}l()}T(document.getElementById("app"));
