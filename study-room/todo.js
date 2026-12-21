// study-room/todo.js — personal to-do list for the right panel.
// Saved on this device only (localStorage), one list per account. No database used.
(function () {
  const MAX = 50, LEN = 120;
  const $ = (id) => document.getElementById(id);
  let key = null, items = [];

  function load() {
    items = [];
    try {
      const raw = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(raw)) {
        items = raw.filter((t) => t && typeof t.t === 'string').slice(0, MAX)
          .map((t) => ({ id: String(t.id), t: t.t.slice(0, LEN), d: !!t.d }));
      }
    } catch (e) { items = []; }
  }
  function save() {
    try { localStorage.setItem(key, JSON.stringify(items)); } catch (e) { /* storage blocked or full */ }
  }

  function build(host) {
    host.innerHTML = `
      <div class="todo-progress"><div class="todo-bar"><i id="todo-fill"></i></div><span id="todo-count"></span></div>
      <form id="todo-form" class="todo-form" autocomplete="off">
        <input id="todo-input" maxlength="${LEN}" placeholder="Add a task…" aria-label="New task">
        <button class="btn" type="submit">Add</button>
      </form>
      <ul id="todo-list" class="todo-list"></ul>
      <p id="todo-empty" class="muted small" hidden>Nothing here yet. Add what you plan to study today.</p>
      <div class="todo-foot">
        <button id="todo-clear" class="btn ghost" type="button">Clear completed</button>
        <span class="muted small">Saved on this device</span>
      </div>`;
  }

  function render() {
    const list = $('todo-list'); list.replaceChildren();
    items.forEach((it) => {
      const li = document.createElement('li');
      li.className = 'todo-item' + (it.d ? ' done' : ''); li.dataset.id = it.id;
      const cb = document.createElement('input');
      cb.type = 'checkbox'; cb.checked = it.d; cb.id = 'td-' + it.id; cb.setAttribute('aria-label', 'Mark as done');
      const lb = document.createElement('label'); lb.htmlFor = cb.id; lb.textContent = it.t;
      const del = document.createElement('button');
      del.type = 'button'; del.className = 'todo-del'; del.textContent = '×'; del.setAttribute('aria-label', 'Delete task');
      li.append(cb, lb, del); list.append(li);
    });
    const total = items.length, done = items.filter((i) => i.d).length, left = total - done;
    $('todo-count').textContent = total ? `${done}/${total} done` : '0 tasks';
    $('todo-fill').style.width = total ? Math.round((done / total) * 100) + '%' : '0%';
    $('todo-empty').hidden = total > 0;
    $('todo-clear').disabled = done === 0;
    const b = $('todo-badge'); b.textContent = String(left); b.hidden = left === 0;
    $('todo-input').placeholder = total >= MAX ? `List is full (${MAX})` : 'Add a task…';
  }

  function bind() {
    $('todo-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = $('todo-input'), text = inp.value.trim().slice(0, LEN);
      if (!text || items.length >= MAX) return;
      items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: text, d: false });
      inp.value = ''; save(); render();
    });
    $('todo-list').addEventListener('change', (e) => {
      const li = e.target.closest('.todo-item'); if (!li) return;
      const it = items.find((i) => i.id === li.dataset.id);
      if (it) { it.d = e.target.checked; save(); render(); }
    });
    $('todo-list').addEventListener('click', (e) => {
      if (!e.target.closest('.todo-del')) return;
      const li = e.target.closest('.todo-item');
      items = items.filter((i) => i.id !== li.dataset.id); save(); render();
    });
    $('todo-clear').addEventListener('click', () => { items = items.filter((i) => !i.d); save(); render(); });
    // keep other open tabs of the same account in sync
    window.addEventListener('storage', (e) => { if (e.key === key) { load(); render(); } });
  }

  function bindTabs() {
    document.querySelectorAll('.ptab').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('.ptab').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      ['room', 'todo'].forEach((n) => { $('ptab-' + n).hidden = n !== b.dataset.ptab; });
    }));
  }

  async function init() {
    const host = $('todo-host'); if (!host) return;
    bindTabs(); build(host);
    let uid = 'guest';
    try {
      const { data: { session } } = await supabaseClient.auth.getSession();
      if (session) uid = session.user.id;
    } catch (e) { /* fall back to guest list */ }
    key = 'medpeace.studyroom.todos.' + uid;
    load(); render(); bind();
  }
  init();
})();