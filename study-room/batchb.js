// study-room/batchb.js — stats, shared Pomodoro, weekly leaderboard, desk items.
// Uses globals from study-room.js / scene.js (currentRoom, me, byId, S, scheduleRender, showMsg, friendly, DESK_ITEMS).
(function () {
  const $ = (id) => document.getElementById(id);
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const TZ = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } })();
  const room = () => (typeof currentRoom !== 'undefined' && currentRoom && !$('room').hidden) ? currentRoom : null;
  const meId = () => (typeof me !== 'undefined' && me) ? me.id : null;
  const say = (t, ok) => { if (typeof showMsg === 'function') showMsg(t, ok); };
  const errText = (e) => {
    const m = (e && e.message) || '';
    if (m.includes('item_locked')) return 'Study a little more to unlock this item.';
    if (m.includes('not_owner')) return 'Only the room owner can do that.';
    if (m.includes('violates check constraint')) return 'Use 5–120 minutes of focus and 1–60 minutes of break.';
    return typeof friendly === 'function' ? friendly(e) : 'Something went wrong. Please try again.';
  };
  const fmtH = (s) => { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h ? `${h}h ${m}m` : `${m}m`; };
  const mmss = (s) => { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- date helpers (YYYY-MM-DD strings in the user's own timezone) ---------- */
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const dowMon = (s) => (new Date(s + 'T00:00:00Z').getUTCDay() + 6) % 7;      // Monday = 0
  const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: TZ });

  /* ---------- pixel icons for desk items (ids match the database; hours match set_desk_item) ---------- */
  const rc = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
  // Item list comes from scene.js so the shop and the room always agree.
  const ITEMS = (typeof DESK_ITEMS !== 'undefined')
    ? DESK_ITEMS.map((d) => ({ n: d.n, h: d.h }))
    : [{ n: 'None', h: 0 }, { n: 'Plant', h: 1 }, { n: 'Coffee', h: 5 }, { n: 'Lamp', h: 15 }, { n: 'Cat', h: 40 },
       { n: 'Books', h: 2 }, { n: 'Stethoscope', h: 10 }, { n: 'Hourglass', h: 20 }, { n: 'Trophy', h: 60 }, { n: 'Skull model', h: 100 }];

  function itemSVG(i) {
    let g = '';
    if (i === 1) g = rc(3, 8, 6, 4, '#8a5a3c') + rc(5, 4, 2, 4, '#3f7a4a') + rc(2, 3, 3, 2, '#5fa66a') + rc(7, 2, 3, 2, '#5fa66a') + rc(5, 1, 2, 3, '#5fa66a');
    if (i === 2) g = rc(4, 1, 1, 2, '#ffffff66') + rc(6, 0, 1, 3, '#ffffff66') + rc(3, 5, 5, 5, '#e8e0d0') + rc(8, 6, 2, 1, '#e8e0d0') + rc(9, 7, 1, 2, '#e8e0d0') + rc(8, 9, 2, 1, '#e8e0d0') + rc(2, 10, 8, 1, '#c9c0ae') + rc(4, 6, 3, 1, '#6b4a30');
    if (i === 3) g = rc(2, 1, 8, 4, '#C6A77B') + rc(3, 5, 6, 1, '#f3e2b8') + rc(5, 5, 2, 5, '#555b66') + rc(3, 10, 6, 2, '#555b66');
    if (i === 4) g = rc(10, 5, 1, 5, '#d99b5b') + rc(2, 6, 8, 5, '#d99b5b') + rc(1, 3, 5, 4, '#d99b5b') + rc(1, 2, 1, 1, '#d99b5b') + rc(5, 2, 1, 1, '#d99b5b') + rc(2, 4, 1, 1, '#241d2b') + rc(4, 4, 1, 1, '#241d2b') + rc(6, 6, 1, 3, '#b97a3f') + rc(8, 6, 1, 3, '#b97a3f');
    if (i === 5) g = rc(1, 8, 10, 3, '#9b5a4a') + rc(1, 10, 10, 1, '#5e3328') + rc(2, 5, 9, 3, '#5f7a8c') + rc(2, 7, 9, 1, '#3d5160') + rc(1, 2, 9, 3, '#c6a77b') + rc(1, 4, 9, 1, '#8c7550') + rc(3, 9, 2, 1, '#f1ece0');
    if (i === 6) g = rc(2, 0, 2, 2, '#9aa6b5') + rc(8, 0, 2, 2, '#9aa6b5') + rc(3, 2, 1, 5, '#2f3b52') + rc(8, 2, 1, 5, '#2f3b52') + rc(3, 7, 6, 1, '#2f3b52') + rc(5, 8, 2, 2, '#2f3b52') + rc(4, 10, 4, 2, '#c9ccd2') + rc(5, 10, 2, 1, '#eef0f3');
    if (i === 7) g = rc(2, 0, 8, 1, '#c6a77b') + rc(2, 11, 8, 1, '#c6a77b') + rc(3, 1, 6, 2, '#9fd0e0') + rc(4, 3, 4, 1, '#9fd0e0') + rc(5, 4, 2, 1, '#9fd0e0') + rc(5, 5, 2, 1, '#e8c46a') + rc(4, 6, 4, 1, '#9fd0e0') + rc(3, 7, 6, 1, '#9fd0e0') + rc(3, 8, 6, 3, '#e8c46a') + rc(2, 1, 1, 10, '#a68a58') + rc(9, 1, 1, 10, '#a68a58');
    if (i === 8) g = rc(3, 0, 6, 5, '#f2c14e') + rc(4, 1, 1, 3, '#fff1b8') + rc(1, 1, 2, 1, '#d9a62b') + rc(1, 2, 1, 2, '#d9a62b') + rc(2, 4, 1, 1, '#d9a62b') + rc(9, 1, 2, 1, '#d9a62b') + rc(10, 2, 1, 2, '#d9a62b') + rc(9, 4, 1, 1, '#d9a62b') + rc(4, 5, 4, 1, '#d9a62b') + rc(5, 6, 2, 3, '#d9a62b') + rc(3, 9, 6, 2, '#8a6a28') + rc(2, 11, 8, 1, '#5e4818');
    if (i === 9) g = rc(3, 0, 6, 1, '#ece7da') + rc(2, 1, 8, 5, '#ece7da') + rc(3, 6, 6, 3, '#ece7da') + rc(3, 3, 2, 2, '#241d2b') + rc(7, 3, 2, 2, '#241d2b') + rc(5, 5, 2, 1, '#8c8677') + rc(4, 8, 1, 2, '#ece7da') + rc(6, 8, 1, 2, '#ece7da') + rc(8, 8, 1, 2, '#ece7da') + rc(4, 9, 1, 1, '#241d2b') + rc(7, 9, 1, 1, '#241d2b');
    // ---- 20 new items ----
    if (i === 10) g = rc(1, 1, 10, 7, '#3a4558') + rc(2, 2, 8, 5, '#6cc4dc') + rc(1, 8, 10, 2, '#9aa6b5') + rc(2, 9, 8, 1, '#5a6470');
    if (i === 11) g = rc(2, 1, 8, 10, '#c2493f') + rc(3, 2, 6, 8, '#f1ece0') + rc(4, 3, 4, 1, '#9aa6b5') + rc(4, 5, 4, 1, '#9aa6b5') + rc(4, 7, 4, 1, '#9aa6b5');
    if (i === 12) g = rc(2, 1, 8, 10, '#5a6470') + rc(3, 2, 6, 3, '#9fd0e0') + rc(3, 6, 2, 2, '#c9ccd2') + rc(5, 6, 2, 2, '#c9ccd2') + rc(7, 6, 2, 2, '#c9ccd2') + rc(3, 8, 2, 2, '#c9ccd2') + rc(5, 8, 2, 2, '#c9ccd2') + rc(7, 8, 2, 2, '#c9ccd2');
    if (i === 13) g = rc(3, 1, 6, 10, '#c9a24a') + rc(4, 2, 4, 8, '#f1ece0') + rc(5, 4, 2, 2, '#c2493f') + rc(5, 6, 2, 2, '#3a4558') + rc(5, 0, 2, 1, '#9aa6b5');
    if (i === 14) g = rc(3, 1, 6, 2, '#9aa6b5') + rc(4, 3, 2, 5, '#5a6470') + rc(4, 8, 4, 2, '#9aa6b5') + rc(2, 10, 8, 1, '#3a4558') + rc(6, 2, 2, 4, '#6cc4dc');
    if (i === 15) g = rc(5, 1, 2, 7, '#c9a24a') + rc(4, 8, 4, 2, '#9aa6b5') + rc(5, 10, 2, 1, '#3a4558') + rc(5, 0, 2, 2, '#f0a8c4');
    if (i === 16) g = rc(4, 1, 4, 1, '#5a6470') + rc(2, 2, 8, 6, '#4aa0c0') + rc(3, 3, 6, 4, '#5ac0d0') + rc(5, 3, 2, 4, '#6f9a72') + rc(3, 4, 6, 1, '#6f9a72') + rc(5, 8, 2, 2, '#c9a24a') + rc(3, 10, 6, 1, '#c9a24a');
    if (i === 17) g = rc(2, 2, 2, 6, '#9aa6b5') + rc(8, 2, 2, 6, '#9aa6b5') + rc(4, 7, 4, 2, '#9aa6b5') + rc(2, 1, 2, 2, '#c9ccd2') + rc(8, 1, 2, 2, '#c9ccd2') + rc(5, 9, 2, 2, '#5a6470');
    if (i === 18) g = rc(2, 1, 8, 2, '#3a4a7a') + rc(1, 3, 2, 5, '#3a4a7a') + rc(9, 3, 2, 5, '#3a4a7a') + rc(1, 7, 3, 3, '#5a6470') + rc(8, 7, 3, 3, '#5a6470');
    if (i === 19) g = rc(2, 2, 8, 7, '#c9a24a') + rc(1, 4, 2, 3, '#c9a24a') + rc(9, 4, 2, 3, '#c9a24a') + rc(3, 3, 2, 2, '#c2493f') + rc(6, 3, 2, 2, '#4aa0c0') + rc(7, 6, 2, 2, '#6f9a72') + rc(3, 6, 2, 2, '#f2c14e');
    if (i === 20) g = rc(4, 2, 4, 5, '#3f7a4a') + rc(2, 4, 3, 2, '#5fa66a') + rc(7, 5, 3, 2, '#5fa66a') + rc(5, 1, 2, 2, '#5fa66a') + rc(5, 7, 2, 2, '#8a5a3c') + rc(3, 9, 6, 2, '#7a5a42') + rc(2, 8, 8, 2, '#8a6a50');
    if (i === 21) g = rc(5, 0, 2, 6, '#8a5a3c') + rc(4, 6, 4, 4, '#d99b5b') + rc(3, 8, 6, 3, '#d99b5b') + rc(5, 7, 2, 2, '#3a2a1a') + rc(5, 11, 2, 1, '#3a2a1a');
    if (i === 22) g = rc(4, 1, 4, 2, '#5a4038') + rc(1, 3, 10, 7, '#8a5a3c') + rc(1, 5, 10, 1, '#6b4226') + rc(5, 5, 2, 2, '#c9a24a');
    if (i === 23) g = rc(5, 0, 2, 3, '#9aa6b5') + rc(4, 3, 4, 2, '#c9ccd2') + rc(2, 5, 8, 6, '#9fd0e0') + rc(3, 7, 6, 3, '#6cc4dc') + rc(4, 8, 2, 1, '#ffffff66');
    if (i === 24) g = rc(1, 3, 10, 7, '#3a4558') + rc(3, 3, 6, 1, '#5a6470') + rc(4, 1, 4, 2, '#9aa6b5') + rc(4, 5, 4, 4, '#c9ccd2') + rc(5, 6, 2, 2, '#3a4558') + rc(8, 2, 2, 1, '#f2c14e');
    if (i === 25) g = rc(2, 1, 8, 10, '#7a3a3a') + rc(3, 2, 6, 8, '#f1ece0') + rc(4, 3, 4, 1, '#9aa6b5') + rc(4, 5, 4, 1, '#9aa6b5') + rc(4, 7, 4, 1, '#9aa6b5') + rc(2, 1, 1, 10, '#c6a77b');
    if (i === 26) g = rc(4, 1, 4, 3, '#f1ece0') + rc(5, 0, 2, 1, '#f1ece0') + rc(3, 4, 6, 2, '#f1ece0') + rc(4, 6, 4, 4, '#f1ece0') + rc(2, 10, 8, 1, '#c9a24a');
    if (i === 27) g = rc(5, 5, 2, 2, '#f2c14e') + rc(1, 5, 10, 1, '#6cc4dc') + rc(1, 6, 10, 1, '#6cc4dc') + rc(5, 1, 1, 10, '#f0a8c4') + rc(6, 1, 1, 10, '#f0a8c4') + rc(2, 2, 8, 8, '#6cc4dc');
    if (i === 28) g = rc(5, 0, 2, 2, '#c2493f') + rc(4, 2, 4, 5, '#f1ece0') + rc(3, 4, 2, 3, '#c2493f') + rc(7, 4, 2, 3, '#c2493f') + rc(4, 7, 4, 2, '#c9ccd2') + rc(5, 9, 2, 2, '#f2c14e') + rc(4, 2, 2, 2, '#6cc4dc');
    if (i === 29) g = rc(2, 3, 8, 3, '#c9a24a') + rc(8, 2, 3, 5, '#9aa6b5') + rc(3, 6, 2, 4, '#5a6470') + rc(7, 6, 2, 4, '#5a6470') + rc(2, 10, 8, 1, '#3a4558') + rc(9, 1, 2, 2, '#6cc4dc');
    return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${g}</svg>`;
  }

  /* ---------- data ---------- */
  let st = null;
  async function loadStats() {
    const { data, error } = await supabaseClient.rpc('get_my_stats', { p_tz: TZ });
    if (error) throw error;
    st = data; return st;
  }

  /* =====================  PROGRESS DIALOG  ===================== */
  let dlg = null, body = null, tabName = 'stats', token = 0;
  function ensureDialog() {
    if (dlg) return;
    dlg = document.createElement('dialog'); dlg.id = 'dlg-progress';
    const tabs = mk('div', 'ptabs'); tabs.setAttribute('role', 'tablist');
    [['stats', 'Stats'], ['board', 'Leaderboard'], ['desk', 'Desk items']].forEach(([k, l]) => {
      const b = mk('button', 'ptab', l); b.type = 'button'; b.dataset.k = k; b.addEventListener('click', () => show(k)); tabs.append(b);
    });
    body = mk('div', 'pbody');
    const row = mk('div', 'row'); const x = mk('button', 'btn ghost', 'Close'); x.type = 'button'; x.addEventListener('click', () => dlg.close()); row.append(x);
    dlg.append(mk('h2', null, 'My progress'), tabs, body, row);
    document.body.append(dlg);
  }
  async function show(k) {
    tabName = k; const my = ++token;
    dlg.querySelectorAll('.ptab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === k)));
    body.replaceChildren(mk('p', 'muted', 'Loading…'));
    try {
      await loadStats();
      let node;
      if (k === 'stats') node = renderStats();
      else if (k === 'board') node = await renderBoard();
      else node = renderDesk();
      if (my === token) body.replaceChildren(node);
    } catch (e) { if (my === token) body.replaceChildren(mk('p', 'muted', 'Could not load. Please try again.')); }
  }

  function renderStats() {
    const wrap = mk('div');
    const map = {}; (st.days || []).forEach((d) => { map[d.d] = Number(d.secs) || 0; });
    const today = todayStr(), wkStart = addDays(today, -dowMon(today)), monthPre = today.slice(0, 7);
    let tDay = map[today] || 0, tWeek = 0, tMonth = 0;
    Object.keys(map).forEach((d) => { if (d >= wkStart && d <= today) tWeek += map[d]; if (d.startsWith(monthPre)) tMonth += map[d]; });
    let streak = 0, cur = map[today] > 0 ? today : addDays(today, -1);
    while (map[cur] > 0) { streak++; cur = addDays(cur, -1); }

    const cards = mk('div', 'pcards');
    [[fmtH(tDay), 'Today'], [fmtH(tWeek), 'This week'], [fmtH(tMonth), 'This month'],
     [streak + (streak === 1 ? ' day' : ' days'), 'Study streak'], [fmtH(Number(st.total_secs) || 0), 'All time'], [String(st.sessions || 0), 'Sessions']]
      .forEach(([v, l]) => { const c = mk('div', 'pcard'); c.append(mk('b', null, v), mk('span', null, l)); cards.append(c); });
    wrap.append(cards);

    wrap.append(mk('h4', null, 'Last 8 weeks'));
    const hw = mk('div', 'heat-wrap'), heat = mk('div', 'heat');
    heat.setAttribute('role', 'img'); heat.setAttribute('aria-label', 'Study calendar for the last 8 weeks');
    const first = addDays(wkStart, -49);
    for (let i = 0; i < 56; i++) {
      const d = addDays(first, i), s = map[d] || 0, c = mk('i');
      const lvl = s <= 0 ? 0 : s < 1800 ? 1 : s < 3600 ? 2 : s < 7200 ? 3 : 4;
      if (lvl) c.classList.add('l' + lvl);
      if (d > today) c.classList.add('fut'); else c.title = `${d}: ${fmtH(s)}`;
      heat.append(c);
    }
    hw.append(heat); wrap.append(hw);

    wrap.append(mk('h4', null, 'By subject (last 30 days)'));
    const subs = st.subjects || [];
    if (!subs.length) wrap.append(mk('p', 'muted small', 'No finished sessions yet. Time is added when you leave a room.'));
    else {
      const max = Math.max(...subs.map((s) => Number(s.secs) || 0), 1), bars = mk('div', 'bars');
      subs.forEach((s) => {
        const r = mk('div', 'bar-row'), tr = mk('div', 'tr'), fill = mk('i');
        fill.style.width = Math.round(((Number(s.secs) || 0) / max) * 100) + '%'; tr.append(fill);
        r.append(mk('span', null, String(s.subject)), tr, mk('span', 'v', fmtH(Number(s.secs) || 0))); bars.append(r);
      });
      wrap.append(bars);
    }
    wrap.append(mk('p', 'muted small', 'Only finished sessions count, on the day you leave. Your current session is added when you leave.'));
    return wrap;
  }

  async function renderBoard() {
    const wrap = mk('div');
    const lab = mk('label', 'opt-in'); const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = !!st.leaderboard;
    const tx = mk('span', null, 'Show me on the weekly leaderboard. Other students will see my profile name and my study hours this week.');
    lab.append(cb, tx); wrap.append(lab);
    const list = mk('ol', 'board'); const note = mk('p', 'muted small', 'The week starts on Monday. Only students who opt in appear.');
    cb.addEventListener('change', async () => {
      cb.disabled = true;
      const { error } = await supabaseClient.rpc('set_leaderboard_optin', { p_on: cb.checked });
      cb.disabled = false;
      if (error) { cb.checked = !cb.checked; say(errText(error)); return; }
      st.leaderboard = cb.checked; fill();
    });
    async function fill() {
      list.replaceChildren();
      const { data, error } = await supabaseClient.rpc('get_weekly_leaderboard', { p_tz: TZ });
      if (error) { list.append(mk('li', null, 'Could not load the leaderboard.')); return; }
      if (!data || !data.length) { list.append(mk('li', null, 'Nobody has opted in with study time this week yet.')); return; }
      data.forEach((r) => {
        const li = mk('li', r.is_me ? 'me' : '');
        li.append(mk('span', null, '#' + r.pos), mk('span', null, String(r.student)), mk('span', 'v', fmtH(Number(r.secs) || 0)));
        list.append(li);
      });
    }
    wrap.append(list, note); await fill();
    return wrap;
  }

  function renderDesk() {
    const wrap = mk('div'), total = Number(st.total_secs) || 0;
    const owns = (i) => !!(window.Shop && Shop.ownsDesk && Shop.ownsDesk(i));
    wrap.append(mk('p', 'muted', `You have studied ${fmtH(total)} in total. Items unlock as your study time grows (or buy them in the shop) and appear on your spot at the table.`));
    const grid = mk('div', 'desk-grid');
    ITEMS.forEach((it, i) => {
      const byHours = total >= it.h * 3600;
      const owned = owns(i);
      const locked = i !== 0 && !byHours && !owned;
      const b = mk('button', 'desk-opt'); b.type = 'button'; b.disabled = locked;
      b.setAttribute('aria-pressed', String((st.desk_item | 0) === i));
      const ic = mk('div'); ic.innerHTML = i ? itemSVG(i) : '<svg viewBox="0 0 12 12" aria-hidden="true"></svg>';
      const sub = i === 0 ? 'No item' : locked ? `Unlocks at ${it.h}h` : owned && !byHours ? 'Owned' : 'Unlocked';
      b.append(ic, mk('span', null, it.n), mk('small', null, sub));
      b.addEventListener('click', () => pick(i)); grid.append(b);
    });
    wrap.append(grid);
    return wrap;
  }
  async function pick(i) {
    const r = room();
    const { error } = await supabaseClient.rpc('set_desk_item', { p_room: r ? r.id : null, p_item: i });
    if (error) { say(errText(error)); return; }
    st.desk_item = i; body.replaceChildren(renderDesk()); fetchItems();
  }

  function addHeaderButton() {
    const top = document.querySelector('.top'); if (!top || $('pb-open')) return;
    const b = mk('button', 'btn ghost', '📊 Progress'); b.id = 'pb-open'; b.type = 'button';
    b.addEventListener('click', () => { ensureDialog(); dlg.showModal(); show(tabName); });
    const link = top.querySelector('.top-link'); if (link) top.insertBefore(b, link); else top.append(b);
  }

  /* =====================  DESK ITEMS ON THE TABLE  ===================== */
  let items = {}, lastSig = null, dch = null, itemTimer = null;
  async function fetchItems() {
    const r = room(); if (!r) return;
    const { data, error } = await supabaseClient.from('study_room_participants')
      .select('user_id, desk_item').eq('room_id', r.id).is('left_at', null);
    if (error || !room()) return;
    items = {}; data.forEach((p) => { items[p.user_id] = p.desk_item | 0; });
    lastSig = null;
  }
  function openDeskChannel(id) {
    closeDeskChannel();
    dch = supabaseClient.channel('study-desk:' + id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'study_room_participants', filter: 'room_id=eq.' + id },
        () => { clearTimeout(itemTimer); itemTimer = setTimeout(fetchItems, 300); })
      .subscribe();
  }
  function closeDeskChannel() { clearTimeout(itemTimer); if (dch) { const c = dch; dch = null; supabaseClient.removeChannel(c); } }
  function clearItems() { document.querySelectorAll('.xitem').forEach((n) => n.remove()); lastSig = null; }
  function paintItems() {
    const f = $('scene-floor'); if (!f || typeof S === 'undefined' || !S.slots) return;
    const want = [];
    S.slots.forEach((s, i) => {
      if (!s.uid) return;
      const u = S.users.get(s.uid); if (!u || u.state !== 'seated') return;
      const it = items[s.uid] | 0; if (it > 0 && it < ITEMS.length) want.push({ i, s, it });
    });
    const sig = want.map((w) => `${w.i}:${w.s.row}:${w.s.x.toFixed(2)}:${w.it}`).join('|');
    if (sig === lastSig) return;
    clearItems(); lastSig = sig;
    want.forEach(({ s, it }) => {
      const e = mk('div', 'xitem'); e.innerHTML = itemSVG(it);
      e.style.left = (s.x + s.sp * 0.42) + '%'; e.style.top = GEO[s.row].tagY + '%';
      f.append(e);
    });
  }
  setInterval(() => { if (room()) paintItems(); }, 600);

  /* =====================  SHARED POMODORO  ===================== */
  let banner = null, offset = 0, lastPhase = null, baseTitle = document.title, els = {};
  async function measureOffset() {
    try {
      const t0 = Date.now(); const { data, error } = await supabaseClient.rpc('server_now'); const t1 = Date.now();
      if (!error && data) offset = new Date(data).getTime() - (t0 + t1) / 2;
    } catch (e) { /* keep 0 */ }
  }
  function buildBanner() {
    if (banner) return;
    const sc = $('scene'); if (!sc) return;
    banner = mk('div', 'pbanner'); banner.hidden = true;
    els.text = mk('span'); els.time = mk('span', 'ptime'); els.text.append(els.time);
    els.start = mk('button', 'btn ghost', '🍅 Start Pomodoro'); els.start.type = 'button';
    els.stop = mk('button', 'btn ghost', 'Stop'); els.stop.type = 'button';
    els.form = mk('form', 'pform'); els.form.hidden = true;
    const w = document.createElement('input'); w.type = 'number'; w.min = 5; w.max = 120; w.value = 25; w.setAttribute('aria-label', 'Focus minutes');
    const b = document.createElement('input'); b.type = 'number'; b.min = 1; b.max = 60; b.value = 5; b.setAttribute('aria-label', 'Break minutes');
    const go = mk('button', 'btn', 'Start'); go.type = 'submit';
    els.form.append('Focus', w, 'Break', b, 'min', go);
    els.start.addEventListener('click', () => { els.form.hidden = !els.form.hidden; });
    els.form.addEventListener('submit', async (e) => {
      e.preventDefault(); const r = room(); if (!r) return;
      const wm = parseInt(w.value, 10), bm = parseInt(b.value, 10);
      if (!(wm >= 5 && wm <= 120 && bm >= 1 && bm <= 60)) { say('Use 5–120 minutes of focus and 1–60 minutes of break.'); return; }
      go.disabled = true;
      const { error } = await supabaseClient.rpc('start_pomodoro', { p_room: r.id, p_work: wm, p_break: bm });
      go.disabled = false;
      if (error) { say(errText(error)); return; }
      els.form.hidden = true; lastPhase = null; if (typeof scheduleRender === 'function') scheduleRender();
    });
    els.stop.addEventListener('click', async () => {
      const r = room(); if (!r) return;
      const { error } = await supabaseClient.rpc('stop_pomodoro', { p_room: r.id });
      if (error) { say(errText(error)); return; }
      lastPhase = null; if (typeof scheduleRender === 'function') scheduleRender();
    });
    banner.append(els.text, els.start, els.stop, els.form); sc.append(banner);
  }
  function destroyBanner() { if (banner) { banner.remove(); banner = null; } els = {}; lastPhase = null; document.title = baseTitle; }

  function syncStatus(phase) {
    const r = room(); if (!r || typeof byId === 'undefined') return;
    const mine = byId.get(meId());
    if (!mine) { lastPhase = null; return; }                 // not loaded yet: try again next tick
    const want = phase === 'break' ? 'break' : 'studying';
    if (mine.status !== want) {
      supabaseClient.rpc('set_study_status', { p_room: r.id, p_status: want })
        .then(() => { if (typeof scheduleRender === 'function') scheduleRender(); });
    }
  }
  function tickPomo() {
    const r = room(); if (!r || !banner) return;
    const owner = r.owner_id === meId();
    const on = !!(r.pomo_started_at && r.pomo_work && r.pomo_break);
    banner.hidden = !(on || owner);
    els.start.hidden = !(owner && !on); els.stop.hidden = !(owner && on); els.text.hidden = !on;
    if (!owner || on) els.form.hidden = true;
    banner.classList.remove('work', 'break');
    if (!on) { lastPhase = null; document.title = baseTitle; return; }
    const cycle = (r.pomo_work + r.pomo_break) * 60;
    const elapsed = Math.max(0, (Date.now() + offset - new Date(r.pomo_started_at).getTime()) / 1000);
    const pos = elapsed % cycle, workLen = r.pomo_work * 60;
    const phase = pos < workLen ? 'work' : 'break';
    const remain = phase === 'work' ? workLen - pos : cycle - pos;
    const round = Math.floor(elapsed / cycle) + 1;
    banner.classList.add(phase);
    els.text.firstChild && els.text.firstChild.nodeType === 3 && els.text.firstChild.remove();
    els.text.insertBefore(document.createTextNode(phase === 'work' ? '🍅 Focus ' : '☕ Break '), els.time);
    els.time.textContent = mmss(remain) + ' · round ' + round;
    document.title = (phase === 'work' ? '🍅 ' : '☕ ') + mmss(remain) + ' · Study Room';
    if (phase !== lastPhase) { lastPhase = phase; syncStatus(phase); }
  }
  setInterval(tickPomo, 1000);

  /* =====================  ROOM ENTER / LEAVE WATCHER  ===================== */
  let roomId = null;
  setInterval(async () => {
    const r = room(), id = r ? r.id : null;
    if (id === roomId) return;
    roomId = id;
    if (id) {
      buildBanner(); measureOffset(); openDeskChannel(id); fetchItems();
      try {                                                   // put my saved desk item on my seat
        await loadStats();
        if (roomId === id && (st.desk_item | 0) > 0) { await supabaseClient.rpc('set_desk_item', { p_room: id, p_item: st.desk_item | 0 }); fetchItems(); }
      } catch (e) { /* stats are optional */ }
    } else {
      destroyBanner(); closeDeskChannel(); items = {}; clearItems();
    }
  }, 400);

  /* ---------- start ---------- */
    window.itemSVG = itemSVG;
  window.DESK_ITEMS = (typeof DESK_ITEMS !== 'undefined') ? DESK_ITEMS : ITEMS;
  addHeaderButton();
  addHeaderButton();
})();