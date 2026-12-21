// study-room/friends.js — friend codes, requests, and "who is studying now" with one-click join.
(function () {
  const $ = (id) => document.getElementById(id);
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const meId = () => (typeof me !== 'undefined' && me) ? me.id : null;
  const inRoom = () => (typeof currentRoom !== 'undefined' && currentRoom && !$('room').hidden) ? currentRoom : null;
  const say = (t, ok) => { if (typeof showMsg === 'function') showMsg(t, ok); };
  const ERR = {
    invalid_friend_code: 'That friend code does not exist. Check it and try again.',
    cannot_friend_self: 'That is your own code.',
    friend_limit: 'You have reached the limit of 100 friends and requests.',
    request_not_found: 'That request no longer exists.',
    already_in_another_room: 'You are already in a study room. Leave it first.',
    room_full: 'That room is full.',
    room_unavailable: 'That room is closed or no longer exists.',
    not_authenticated: 'Please sign in first.',
  };
  const errText = (e) => { const m = (e && e.message) || ''; for (const k in ERR) if (m.includes(k)) return ERR[k]; return 'Something went wrong. Please try again.'; };

  let dlg = null, list = [], code = '', share = true, chan = null, loadT = null, poll = null;
  const refs = {};

  /* ---------------- data ---------------- */
  async function load() {
    const uid = meId(); if (!uid) return;
    const [l, c, s] = await Promise.all([
      supabaseClient.rpc('list_friends'),
      supabaseClient.rpc('get_my_friend_code'),
      supabaseClient.from('study_settings').select('share_status').eq('user_id', uid).maybeSingle(),
    ]);
    if (!l.error) list = l.data || [];
    if (!c.error && c.data) code = c.data;
    if (!s.error) share = s.data ? s.data.share_status !== false : true;
    badge(); if (dlg && dlg.open) render();
  }
  const queueLoad = () => { clearTimeout(loadT); loadT = setTimeout(load, 400); };
  function badge() {
    const n = list.filter((f) => f.rel === 'incoming').length, b = $('fr-badge');
    if (b) { b.textContent = String(n); b.hidden = n === 0; }
  }

  /* ---------------- dialog ---------------- */
  function ensureDialog() {
    if (dlg) return;
    dlg = document.createElement('dialog'); dlg.id = 'dlg-friends';
    dlg.append(mk('h2', null, 'Friends'));

    const card = mk('div', 'fr-card'); card.append(mk('div', 'kicker', 'MY FRIEND CODE'));
    const row = mk('div', 'fr-code-row'); refs.code = mk('code', 'fr-code', '…');
    const cp = mk('button', 'btn ghost', 'Copy'); cp.type = 'button';
    cp.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(code); setStatus('Code copied.'); } catch (e) { setStatus('Could not copy. Select it and copy manually.'); }
    });
    row.append(refs.code, cp); card.append(row, mk('p', 'muted small', 'Give this code only to people you want as friends. Nobody can search for you without it.'));
    const lab = mk('label', 'opt-in'); refs.share = document.createElement('input'); refs.share.type = 'checkbox';
    lab.append(refs.share, mk('span', null, 'Let my friends see when I am studying'));
    refs.share.addEventListener('change', async () => {
      refs.share.disabled = true;
      const { error } = await supabaseClient.rpc('set_share_status', { p_on: refs.share.checked });
      refs.share.disabled = false;
      if (error) { refs.share.checked = !refs.share.checked; setStatus(errText(error)); return; }
      share = refs.share.checked; setStatus(share ? 'Friends can see your status.' : 'Your status is now hidden from friends.');
    });
    card.append(lab); dlg.append(card);

    dlg.append(mk('h4', null, 'Add a friend'));
    const form = mk('form', 'fr-add'); form.autocomplete = 'off';
    refs.input = document.createElement('input'); refs.input.maxLength = 12; refs.input.placeholder = 'FR-XXXXXX'; refs.input.setAttribute('aria-label', 'Friend code');
    const add = mk('button', 'btn', 'Send request'); add.type = 'submit'; form.append(refs.input, add);
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); const v = refs.input.value.trim(); if (!v) return;
      add.disabled = true;
      const { data, error } = await supabaseClient.rpc('send_friend_request', { p_code: v });
      add.disabled = false;
      if (error) { setStatus(errText(error)); return; }
      const M = { sent: 'Request sent.', accepted: 'You are now friends!', already_friends: 'You are already friends.', already_sent: 'You already sent a request to this person.' };
      setStatus(M[data] || 'Done.'); refs.input.value = ''; load();
    });
    refs.status = mk('p', 'fr-status'); refs.status.setAttribute('role', 'status');
    dlg.append(form, refs.status);

    refs.reqHead = mk('h4', null, 'Requests'); refs.reqs = mk('ul', 'fr-list');
    refs.listHead = mk('h4', null, 'Friends'); refs.friends = mk('ul', 'fr-list');
    dlg.append(refs.reqHead, refs.reqs, refs.listHead, refs.friends);

    const close = mk('div', 'row'); close.style.marginTop = '14px';
    const x = mk('button', 'btn ghost', 'Close'); x.type = 'button'; x.addEventListener('click', () => dlg.close()); close.append(x);
    dlg.append(close);
    dlg.addEventListener('close', () => { clearInterval(poll); poll = null; });
    document.body.append(dlg);
  }
  function setStatus(t) { if (refs.status) refs.status.textContent = t || ''; }

  function render() {
    refs.code.textContent = code || '…'; refs.share.checked = share;
    const incoming = list.filter((f) => f.rel === 'incoming'), outgoing = list.filter((f) => f.rel === 'outgoing'), friends = list.filter((f) => f.rel === 'friend');

    refs.reqs.replaceChildren(); refs.reqHead.hidden = refs.reqs.hidden = !(incoming.length || outgoing.length);
    incoming.forEach((f) => {
      const li = item(f.name, 'Wants to be your friend');
      const a = mk('button', 'btn', 'Accept'); a.type = 'button'; a.addEventListener('click', () => respond(f.fid, true));
      const d = mk('button', 'btn ghost', 'Decline'); d.type = 'button'; d.addEventListener('click', () => respond(f.fid, false));
      li.querySelector('.fr-acts').append(a, d); refs.reqs.append(li);
    });
    outgoing.forEach((f) => {
      const li = item(f.name, 'Request sent, waiting for a reply');
      const c = mk('button', 'btn ghost', 'Cancel'); c.type = 'button'; c.addEventListener('click', () => removeFriend(f.fid, false));
      li.querySelector('.fr-acts').append(c); refs.reqs.append(li);
    });

    refs.friends.replaceChildren();
    if (!friends.length) refs.friends.append(mk('li', 'fr-empty', 'No friends yet. Share your code or enter a friend’s code above.'));
    friends.forEach((f) => {
      let sub = 'Offline', dot = 'off';
      if (f.room_name) { sub = (f.studying === 'break' ? 'On break in ' : 'Studying in ') + f.room_name; dot = f.studying === 'break' ? 'break' : ''; }
      else if (f.in_private) { sub = 'In a private room'; dot = ''; }
      const li = item(f.name, sub, dot);
      const cur = inRoom();
      if (f.room_id) {
        const same = cur && cur.id === f.room_id;
        const j = mk('button', 'btn', same ? 'In your room' : f.room_full ? 'Full' : 'Join'); j.type = 'button';
        j.disabled = same || f.room_full || !!cur;
        if (cur && !same) j.title = 'Leave your current room first';
        j.addEventListener('click', () => joinFriend(f, j)); li.querySelector('.fr-acts').append(j);
      }
      const r = mk('button', 'btn ghost', 'Remove'); r.type = 'button'; r.addEventListener('click', () => removeFriend(f.fid, true, f.name));
      li.querySelector('.fr-acts').append(r); refs.friends.append(li);
    });
  }
  function item(name, sub, dot) {
    const li = mk('li', 'fr-item'), main = mk('div', 'fr-main');
    const nm = mk('span', 'fr-name', name), sb = mk('span', 'fr-sub');
    if (dot !== undefined) sb.append(mk('span', 'dot ' + dot));
    sb.append(sub); main.append(nm, sb); li.append(main, mk('div', 'fr-acts')); return li;
  }

  /* ---------------- actions ---------------- */
  async function respond(id, accept) {
    const { error } = await supabaseClient.rpc('respond_friend_request', { p_id: id, p_accept: accept });
    if (error) setStatus(errText(error)); else setStatus(accept ? 'Friend added.' : 'Request declined.');
    load();
  }
  async function removeFriend(id, isFriend, name) {
    if (isFriend && !confirm(`Remove ${name} from your friends?`)) return;
    const { error } = await supabaseClient.rpc('remove_friend', { p_id: id });
    if (error) setStatus(errText(error)); else setStatus(isFriend ? 'Friend removed.' : 'Request cancelled.');
    load();
  }
  async function joinFriend(f, btn) {
    btn.disabled = true;
    const av = (typeof lobbyAv !== 'undefined') ? lobbyAv : null;
    const { data, error } = await supabaseClient.rpc('join_study_room', { p_room: f.room_id, p_avatar: av });
    if (error) { btn.disabled = false; setStatus(errText(error)); load(); return; }
    dlg.close();
    if (typeof setEnterAnimation === 'function') setEnterAnimation(true);
    if (typeof enterRoom === 'function') await enterRoom(data);
  }

  /* ---------------- header button + live updates ---------------- */
  function addButton() {
    const top = document.querySelector('.top'); if (!top || $('fr-open')) return;
    const b = mk('button', 'btn ghost', '👥 Friends'); b.id = 'fr-open'; b.type = 'button';
    const bd = mk('span', 'fr-badge'); bd.id = 'fr-badge'; bd.hidden = true; b.append(bd);
    b.addEventListener('click', () => {
      ensureDialog(); setStatus(''); dlg.showModal(); render(); load();
      clearInterval(poll); poll = setInterval(load, 30000);
    });
    const pb = $('pb-open');
    if (pb) pb.after(b);
    else { const link = top.querySelector('.top-link'); b.classList.add('fr-first'); if (link) top.insertBefore(b, link); else top.append(b); }
  }
  function start() {
    addButton(); load();
    chan = supabaseClient.channel('friends:' + meId())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'study_friendships' }, queueLoad)
      .subscribe();
    setInterval(() => { if (!document.hidden && !(dlg && dlg.open)) load(); }, 60000);
  }
  const wait = setInterval(() => { if (meId()) { clearInterval(wait); start(); } }, 500);
})();