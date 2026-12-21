// study-room/study-room.js  (uses the existing global supabaseClient)
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const LOGIN_URL = '/login.html';

const ERRORS = {
  not_authenticated: 'Please sign in first.',
  room_unavailable: 'This room is closed or no longer exists.',
  invalid_code: 'Invalid room code. Check it and try again.',
  room_full: 'This room is full.',
  already_in_another_room: 'You are already in another study room. Leave it first.',
  not_owner: 'Only the room owner can do that.',
  capacity_below_current: 'Capacity cannot be lower than the number of people inside.',
  cannot_kick_self: 'You cannot remove yourself. Use Leave room.',
};
function friendly(err) {
  const m = (err && err.message) || '';
  for (const k in ERRORS) if (m.includes(k)) return ERRORS[k];
  if (m.includes('violates check constraint')) return 'Please check the details (name 2–60 characters, 2–12 participants).';
  return 'Something went wrong. Please try again.';
}
let msgTimer = null;
function showMsg(text, ok = false) {
  const m = $('msg'); clearTimeout(msgTimer);
  m.textContent = text; m.className = 'msg' + (ok ? ' ok' : ''); m.hidden = !text;
  if (text && ok) msgTimer = setTimeout(() => { m.hidden = true; }, 3500);
}
const pad = (v) => String(v).padStart(2, '0');
const fmt = (s) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
async function copyText(t, okMsg) {
  try { await navigator.clipboard.writeText(t); showMsg(okMsg, true); } catch { showMsg('Could not copy. Select it and copy manually.'); }
}
const STATUS_LABEL = { studying: 'Studying', break: 'On break', reconnecting: 'Reconnecting' };

/* ---------------- state ---------------- */
let me = null, currentRoom = null, people = [], byId = new Map(), onlineIds = new Set();
let heartbeat = null, channel = null, renderTimer = null, leaving = false;
let lobbyChannel = null, roomsTimer = null, currentTab = 'explore';
let lobbyAv = { ...DEFAULT_AV }, createTheme = 'cozy_library', draftAv = null;
let prevIds = null, prevPeople = [], prevTheme = null, activity = [];
const ex = { subject: '', search: '', sort: 'active' };

/* ---------------- init ---------------- */
async function init() {
  const { data: { session } } = await supabaseClient.auth.getSession();
  if (!session) { window.location.href = LOGIN_URL; return; }
  me = session.user;
  const { data: a } = await supabaseClient.from('study_avatars').select('avatar').eq('user_id', me.id).maybeSingle();
  if (a && a.avatar) lobbyAv = { ...DEFAULT_AV, ...a.avatar };
  buildLobby();
  const code = new URLSearchParams(location.search).get('code');
  if (code) $('join-code').value = code.toUpperCase();
  await resumeIfSeated();
  if (code && !currentRoom) setTab('join');
}

async function resumeIfSeated() {
  const { data: seat } = await supabaseClient.from('study_room_participants')
    .select('room_id').eq('user_id', me.id).is('left_at', null).maybeSingle();
  if (seat) {
    const { data: room } = await supabaseClient.from('study_rooms').select('*').eq('id', seat.room_id).single();
    if (room && room.status === 'active') { await enterRoom(room); return; }
  }
  showLobby();
}

function showLobby() {
  currentRoom = null; people = []; byId = new Map(); onlineIds = new Set();
  prevIds = null; prevPeople = []; prevTheme = null; activity = [];
  stopHeartbeat(); unsubscribe(); resetScene();
  if (window.Chat) Chat.leave();
  $('room').hidden = true; $('lobby').hidden = false;
  setTab(currentTab); subscribeLobby(); loadRooms();
}

async function enterRoom(room) {
  currentRoom = room; showMsg('');
  unsubscribeLobby();
  $('lobby').hidden = true; $('room').hidden = false;
  $('area-info').classList.remove('open');
  startHeartbeat(); subscribe();
  await renderRoom();
  if (window.Chat) Chat.enter(room);
}

/* ---------------- avatar editor (options come from scene.js) ---------------- */
function mountEditor(host, get, onChange) {
  const build = () => {
    host.replaceChildren();
    const av = get();
    OPTS.forEach(([k, label, src]) => {
      const names = typeof src === 'function' ? src(av) : src;
      const count = Array.isArray(names) ? names.length : names;
      const row = el('div', 'opt'); row.append(el('span', 'opt-label', label));
      const btns = el('div', 'opt-btns');
      for (let i = 0; i < count; i++) {
        const b = el('button', 'chip'); b.type = 'button';
        b.setAttribute('aria-pressed', String((av[k] | 0) === i));
        if (SWATCH[k]) { b.classList.add('swatch'); b.style.background = SWATCH[k][i]; b.setAttribute('aria-label', `${label} ${i + 1}`); }
        else b.textContent = names[i];
        if (k === 'extra' && window.Shop && !window.Shop.ownsExtra(i)) {
          b.disabled = true; b.classList.add('locked'); b.title = 'Unlock in the shop';
        }
        b.addEventListener('click', () => { av[k] = i; if (k === 'g') { av.hair = 0; av.extra = 0; } onChange(); build(); });
        btns.append(b);
      }
      row.append(btns); host.append(row);
    });
  };
  build();
}

/* ---------------- lobby ---------------- */
function buildLobby() {
  $('lobby-preview').innerHTML = avatarMini(lobbyAv);
  mountEditor($('ed-lobby'), () => lobbyAv, () => { $('lobby-preview').innerHTML = avatarMini(lobbyAv); });
  const host = $('c-themes'); host.replaceChildren();
  Object.entries(THEMES).forEach(([key, t]) => {
    const b = el('button', 'theme-opt'); b.type = 'button'; b.dataset.key = key;
    b.innerHTML = themeThumb(key) + `<span>${t.name}</span>`;
    b.addEventListener('click', () => { createTheme = key; markThemes(); });
    host.append(b);
  });
  markThemes();
  Object.entries(THEMES).forEach(([key, t]) => { const o = el('option', null, t.name); o.value = key; $('s-theme').append(o); });
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => setTab(b.dataset.tab)));
  $('x-subjects').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    ex.subject = b.dataset.subject;
    $('x-subjects').querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    loadRooms();
  });
  $('x-sort').addEventListener('change', () => { ex.sort = $('x-sort').value; loadRooms(); });
  let st = null;
  $('x-search').addEventListener('input', () => { clearTimeout(st); st = setTimeout(() => { ex.search = $('x-search').value.trim(); loadRooms(); }, 300); });
  applyThemeLocks();
  window.onShopChange = applyThemeLocks;
}

/* lock theme buttons/options the user doesn't own yet */
function applyThemeLocks() {
  if (!window.Shop) return;
  document.querySelectorAll('#c-themes .theme-opt').forEach((b) => {
    const ok = Shop.ownsTheme(b.dataset.key);
    b.classList.toggle('locked', !ok); b.disabled = !ok;
    b.title = ok ? '' : 'Unlock in the shop';
  });
  const sel = $('s-theme');
  if (sel) Array.from(sel.options).forEach((o) => { o.disabled = !Shop.ownsTheme(o.value); });
}

function markThemes() { $('c-themes').querySelectorAll('.theme-opt').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === createTheme))); }
function setTab(name) {
  currentTab = name;
  ['explore', 'create', 'join'].forEach((t) => { $('tab-' + t).hidden = t !== name; });
  document.querySelectorAll('.tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
}

async function loadRooms() {
  if ($('lobby').hidden) return;
  const { data, error } = await supabaseClient.rpc('list_public_rooms', {
    p_subject: ex.subject || null, p_search: ex.search || null, p_sort: ex.sort
  });
  if (error) { $('rooms-state').textContent = 'Could not load rooms. Please try again.'; return; }
  renderRooms(data || []);
}
function renderRooms(list) {
  const host = $('rooms'); host.replaceChildren();
  $('rooms-state').textContent = list.length ? '' : 'No public rooms are open right now. Create one and invite your friends.';
  list.forEach((r) => {
    const card = el('article', 'room-card');
    const thumb = el('div'); thumb.innerHTML = themeThumb(r.theme);
    const full = r.active_count >= r.max_participants;
    const meta = el('div', 'room-meta');
    meta.append(el('span', null, `${r.active_count}/${r.max_participants} studying`));
    const dur = el('span'); dur.dataset.since = r.created_at; meta.append(dur);
    const join = el('button', 'btn', full ? 'Full' : 'Join room'); join.type = 'button'; join.disabled = full;
    join.addEventListener('click', () => joinPublic(r.id, join));
    card.append(thumb.firstChild, el('h3', null, r.name), el('div', 'room-meta', `${r.subject} · by ${r.owner_name}`), meta, join);
    host.append(card);
  });
  tick();
}
async function joinPublic(id, btn) {
  btn.disabled = true; showMsg('');
  const { data, error } = await supabaseClient.rpc('join_study_room', { p_room: id, p_avatar: lobbyAv });
  btn.disabled = false;
  if (error) { showMsg(friendly(error)); loadRooms(); return; }
  setEnterAnimation(true); await enterRoom(data);
}
function subscribeLobby() {
  unsubscribeLobby();
  lobbyChannel = supabaseClient.channel('rooms-explore')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'study_rooms' },
      () => { clearTimeout(roomsTimer); roomsTimer = setTimeout(loadRooms, 400); })
    .subscribe();
}
function unsubscribeLobby() {
  clearTimeout(roomsTimer);
  if (lobbyChannel) { const c = lobbyChannel; lobbyChannel = null; supabaseClient.removeChannel(c); }
}

$('create-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = $('c-submit'); btn.disabled = true; showMsg('');
  const { data, error } = await supabaseClient.rpc('create_study_room', {
    p_name: $('c-name').value, p_visibility: $('c-visibility').value, p_subject: $('c-subject').value,
    p_theme: createTheme, p_max: parseInt($('c-max').value, 10),
    p_description: $('c-desc').value, p_goal: $('c-goal').value, p_avatar: lobbyAv
  });
  btn.disabled = false;
  if (error) { showMsg(friendly(error)); return; }
  setEnterAnimation(true); await enterRoom(data);
});
$('join-form').addEventListener('submit', async (e) => {
  e.preventDefault(); showMsg('');
  const { data, error } = await supabaseClient.rpc('join_study_room_by_code', { p_code: $('join-code').value, p_avatar: lobbyAv });
  if (error) { showMsg(friendly(error)); return; }
  setEnterAnimation(true); await enterRoom(data);
});

/* ---------------- room rendering ---------------- */
async function renderRoom() {
  if (!currentRoom) return;
  const id = currentRoom.id;
  const { data: room } = await supabaseClient.from('study_rooms').select('*').eq('id', id).single();
  if (!currentRoom) return;
  if (!room || room.status !== 'active') { onRemoved('This room has been closed.'); return; }
  const { data, error } = await supabaseClient.from('study_room_participants')
    .select('user_id, display_name, status, joined_at, avatar, break_seconds, break_started_at')
    .eq('room_id', id).is('left_at', null).order('joined_at');
  if (error) { showMsg(friendly(error)); return; }
  if (!currentRoom) return;
  trackActivity(room, data);
  currentRoom = room; people = data; byId = new Map(data.map((p) => [p.user_id, p]));
  if (!byId.has(me.id)) { onRemoved(); return; }
  drawPeople();
}
function logAct(text) { activity.unshift({ t: Date.now(), text }); activity = activity.slice(0, 6); }
function trackActivity(room, data) {
  const ids = new Set(data.map((p) => p.user_id));
  if (prevIds) {
    data.forEach((p) => { if (!prevIds.has(p.user_id) && p.user_id !== me.id) logAct(`${p.display_name} joined`); });
    prevPeople.forEach((p) => { if (!ids.has(p.user_id) && p.user_id !== me.id) logAct(`${p.display_name} left`); });
    if (prevTheme && prevTheme !== room.theme) logAct(`Theme changed to ${(THEMES[room.theme] || {}).name || room.theme}`);
  }
  prevIds = ids; prevPeople = data; prevTheme = room.theme;
}
function stateOf(p) {
  const off = onlineIds.size > 0 && !onlineIds.has(p.user_id);
  return off ? 'reconnecting' : (p.status === 'break' ? 'break' : 'studying');
}
function setStatus(host, state) {
  host.replaceChildren(); const d = el('span', 'dot ' + state); host.append(d, STATUS_LABEL[state]);
}
function drawPeople() {
  if (!currentRoom) return;
  const r = currentRoom, isOwner = r.owner_id === me.id, mine = byId.get(me.id);
  $('r-name').textContent = r.name;
  $('r-vis').textContent = r.visibility === 'private' ? 'Private' : 'Public';
  $('r-theme').textContent = (THEMES[r.theme] || THEMES.cozy_library).name;
  $('r-count').textContent = `${people.length} / ${r.max_participants}`;
  $('r-code').textContent = r.room_code;
  $('o-count').textContent = `${people.length}/${r.max_participants}`;
  $('btn-settings').hidden = !isOwner;
  if (mine) {
    $('me-name').textContent = mine.display_name;
    $('me-avatar').innerHTML = avatarMini(mine.avatar);
    setStatus($('me-status'), stateOf(mine));
    $('btn-break').textContent = mine.status === 'break' ? 'Resume studying' : 'Take a break';
  }
  const list = $('r-list'); list.replaceChildren();
  people.forEach((p) => {
    const li = el('li', 'person');
    const av = el('div', 'avatar-box'); av.innerHTML = avatarMini(p.avatar);
    const tx = el('div', 'p-text');
    tx.append(el('span', 'p-name', p.display_name + (p.user_id === me.id ? ' (you)' : '') + (p.user_id === r.owner_id ? ' ★' : '')));
    const sub = el('span', 'p-sub'); setStatus(sub, stateOf(p)); tx.append(sub);
    const tm = el('span', 'p-time'); tm.dataset.pt = p.user_id;
    li.append(av, tx, tm);
    if (isOwner && p.user_id !== me.id) {
      const k = el('button', 'kick', 'Remove'); k.type = 'button';
      k.addEventListener('click', () => kick(p));
      li.append(k);
    }
    list.append(li);
  });
  // Activity list replaced by the room chat (chat.js)
  renderScene(r, people, onlineIds, me.id);
  if (window.Chat) Chat.refresh();
  tick();
}
function scheduleRender() { clearTimeout(renderTimer); renderTimer = setTimeout(renderRoom, 150); }
function setConn(ok) { $('r-conn').textContent = ok ? '' : 'Connection lost. Reconnecting…'; }
function onRemoved(text) {
  if (leaving) return;
  showMsg(text || 'You are no longer in this room (removed, closed, or timed out).');
  showLobby();
}

/* ---------------- timers (calculated from server timestamps; no DB polling) ---------------- */
function secs(p, now) {
  let s = (now - new Date(p.joined_at).getTime()) / 1000 - (p.break_seconds || 0);
  if (p.break_started_at) s -= (now - new Date(p.break_started_at).getTime()) / 1000;
  return Math.max(0, Math.floor(s));
}
function tick() {
  const now = Date.now();
  if (currentRoom && !$('room').hidden) {
    $('r-clock').textContent = fmt(Math.max(0, Math.floor((now - new Date(currentRoom.created_at).getTime()) / 1000)));
    const m = byId.get(me.id); if (m) $('me-clock').textContent = fmt(secs(m, now));
    document.querySelectorAll('[data-pt]').forEach((n) => { const p = byId.get(n.dataset.pt); if (p) n.textContent = fmt(secs(p, now)); });
  }
  document.querySelectorAll('[data-since]').forEach((n) => {
    n.textContent = fmt(Math.max(0, Math.floor((now - new Date(n.dataset.since).getTime()) / 1000)));
  });
}
setInterval(tick, 1000);

/* ---------------- realtime ---------------- */
function subscribe() {
  unsubscribe();
  const roomId = currentRoom.id;
  const ch = supabaseClient.channel('study-room:' + roomId, { config: { presence: { key: me.id } } });
  channel = ch;
  ch.on('postgres_changes', { event: '*', schema: 'public', table: 'study_room_participants', filter: 'room_id=eq.' + roomId },
    (payload) => { const row = payload.new; if (row && row.user_id === me.id && row.left_at) { onRemoved(); return; } scheduleRender(); })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'study_rooms', filter: 'id=eq.' + roomId }, scheduleRender)
    .on('presence', { event: 'sync' }, () => { onlineIds = new Set(Object.keys(ch.presenceState())); drawPeople(); })
    .subscribe(async (status) => {
      if (!currentRoom || currentRoom.id !== roomId) return;
      if (status === 'SUBSCRIBED') { setConn(true); await ch.track({ at: Date.now() }); scheduleRender(); }
      else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') setConn(false);
    });
}
function unsubscribe() {
  clearTimeout(renderTimer);
  if (channel) { const c = channel; channel = null; supabaseClient.removeChannel(c); }
}
async function sendHeartbeat() {
  if (!currentRoom) return;
  const { data, error } = await supabaseClient.rpc('study_heartbeat', { p_room: currentRoom.id });
  if (!error && data === false) onRemoved();
}
function startHeartbeat() { stopHeartbeat(); heartbeat = setInterval(sendHeartbeat, 30000); }
function stopHeartbeat() { if (heartbeat) clearInterval(heartbeat); heartbeat = null; }
function resync() { if (currentRoom) { sendHeartbeat(); scheduleRender(); } else if (!$('lobby').hidden) loadRooms(); }
document.addEventListener('visibilitychange', () => { if (!document.hidden) resync(); });
window.addEventListener('online', resync);

/* ---------------- room actions ---------------- */
$('info-toggle').addEventListener('click', () => {
  const open = $('area-info').classList.toggle('open'); $('info-toggle').setAttribute('aria-expanded', String(open));
});
$('btn-break').addEventListener('click', async () => {
  const mine = byId.get(me.id); if (!mine) return;
  const b = $('btn-break'); b.disabled = true;
  const { error } = await supabaseClient.rpc('set_study_status', { p_room: currentRoom.id, p_status: mine.status === 'break' ? 'studying' : 'break' });
  b.disabled = false;
  if (error) showMsg(friendly(error)); else scheduleRender();
});
$('btn-copy').addEventListener('click', () => copyText(currentRoom.room_code, 'Room code copied.'));
$('btn-leave').addEventListener('click', async () => {
  if (!confirm('Leave this study room?')) return;
  leaving = true;
  const { data, error } = await supabaseClient.rpc('leave_study_room', { p_room: currentRoom.id });
  leaving = false;
  if (error) { showMsg(friendly(error)); return; }
  showLobby();
  if (data) {
    const box = $('summary'); box.hidden = false;
    box.textContent = `Session summary · ${data.room_name} (${data.subject}) · studied ${fmt(data.studied_seconds)} · ${data.break_count} break(s)`;
    if (window.Shop) Shop.earn(data.studied_seconds);
  }
});
async function kick(p) {
  if (!confirm(`Remove ${p.display_name} from the room?`)) return;
  const { error } = await supabaseClient.rpc('kick_study_participant', { p_room: currentRoom.id, p_user: p.user_id });
  if (error) showMsg(friendly(error));
}

/* invite */
$('btn-invite').addEventListener('click', () => {
  const link = location.origin + location.pathname + '?code=' + encodeURIComponent(currentRoom.room_code);
  $('inv-code').textContent = currentRoom.room_code; $('inv-link').textContent = link; $('dlg-invite').showModal();
});
$('inv-copy').addEventListener('click', () => copyText(currentRoom.room_code, 'Room code copied.'));
$('inv-share').addEventListener('click', () => {
  const link = $('inv-link').textContent;
  if (navigator.share) navigator.share({ title: 'Join my MEDPEACE study room', text: `Join "${currentRoom.name}" with code ${currentRoom.room_code}`, url: link }).catch(() => { });
  else copyText(link, 'Invite link copied.');
});
$('inv-close').addEventListener('click', () => $('dlg-invite').close());

/* settings (owner) */
$('btn-settings').addEventListener('click', () => {
  $('s-name').value = currentRoom.name; $('s-theme').value = currentRoom.theme;
  $('s-max').value = currentRoom.max_participants; $('s-desc').value = currentRoom.description || '';
  $('dlg-settings').showModal();
});
$('s-cancel').addEventListener('click', () => $('dlg-settings').close());
$('s-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const { error } = await supabaseClient.rpc('update_study_room', {
    p_room: currentRoom.id, p_name: $('s-name').value, p_description: $('s-desc').value,
    p_theme: $('s-theme').value, p_max: parseInt($('s-max').value, 10)
  });
  if (error) { showMsg(friendly(error)); return; }
  $('dlg-settings').close(); scheduleRender();
});
$('s-regen').addEventListener('click', async () => {
  if (!confirm('Create a new code? The old code will stop working.')) return;
  const { data, error } = await supabaseClient.rpc('regenerate_room_code', { p_room: currentRoom.id });
  if (error) { showMsg(friendly(error)); return; }
  $('dlg-settings').close(); showMsg('New invite code: ' + data, true); scheduleRender();
});
$('s-close-room').addEventListener('click', async () => {
  if (!confirm('Close this room for everyone? This cannot be undone.')) return;
  leaving = true;
  const { error } = await supabaseClient.rpc('close_study_room', { p_room: currentRoom.id });
  leaving = false;
  if (error) { showMsg(friendly(error)); return; }
  $('dlg-settings').close(); showLobby(); showMsg('Room closed.', true);
});

/* change look (in room) */
$('btn-look').addEventListener('click', () => {
  const mine = byId.get(me.id);
  draftAv = { ...DEFAULT_AV, ...(mine ? mine.avatar : lobbyAv) };
  $('av-preview').innerHTML = avatarMini(draftAv);
  mountEditor($('ed-room'), () => draftAv, () => { $('av-preview').innerHTML = avatarMini(draftAv); });
  $('dlg-avatar').showModal();
});
$('av-cancel').addEventListener('click', () => $('dlg-avatar').close());
$('av-save').addEventListener('click', async () => {
  const { error } = await supabaseClient.rpc('set_study_avatar', { p_room: currentRoom.id, p_avatar: draftAv });
  if (error) { showMsg(friendly(error)); return; }
  lobbyAv = { ...draftAv }; $('dlg-avatar').close(); scheduleRender();
});

init();