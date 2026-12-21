// study-room/extras.js — deep-focus, ambient sounds, pixel-art reactions, session goal.
// Reads globals from study-room.js / scene.js (currentRoom, me, S) and changes none of them.
(function () {
  const $ = (id) => document.getElementById(id);
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  let bar = null, roomId = null, goal = { t: '', d: false }, pendingGoal = null;

  const room = () => (typeof currentRoom !== 'undefined' && currentRoom && !$('room').hidden) ? currentRoom : null;
  const meId = () => (typeof me !== 'undefined' && me) ? me.id : null;

  /* ---------------- pixel-art reaction icons ---------------- */
  const ICONS = {
    thumb: { name: 'Nice work', pal: { S: '#f2c28b', B: '#4a6fa5' }, rows: [
      '......SS...', '.....SSS...', '.....SSS...', '....SSSS...', 'BBSSSSSSSS.', 'BBSSSSSSSSS',
      'BBSSSSSSSSS', 'BBSSSSSSSS.', 'BBSSSSSSSS.', 'BBSSSSSSS..', '.BBSSSSS...'] },
    coffee: { name: 'Coffee break', pal: { C: '#f1ece0', D: '#6b4a30', W: '#ffffffaa', T: '#c9c0ae' }, rows: [
      '..W..W.....', '...W..W....', '...........', '.CCCCCCCC..', '.CDDDDDDCCC', '.CDDDDDDC.C',
      '.CDDDDDDC.C', '.CDDDDDDCCC', '..CDDDDDC..', '..CCCCCCC..', '.TTTTTTTTT.'] },
    star: { name: 'Great job', pal: { Y: '#f2c14e', W: '#fff1b8' }, rows: [
      '.....Y.....', '.....Y.....', '....YYY....', 'YYYYYYYYYYY', '.YYYWYYYYY.', '..YYYYYYY..',
      '...YYYYY...', '...YYYYY...', '..YYY.YYY..', '..YY...YY..', '.Y.......Y.'] },
    fire: { name: 'On fire', pal: { O: '#d9531e', R: '#f08a24', Y: '#ffd84a' }, rows: [
      '....O....', '...OO....', '...OOO...', '..OOOOO..', '.OOOROOO.', '.OORRROO.',
      'OOORRRROO', 'OORRYRROO', 'OORRYYRRO', '.ORRYYRR.', '..RRRRR..'] },
    heart: { name: 'Love', pal: { R: '#e0556a', W: '#ffd0d8' }, rows: [
      '..RR...RR..', '.RRRR.RRRR.', 'RRWRRRRRRRR', 'RRRRRRRRRRR', 'RRRRRRRRRRR', '.RRRRRRRRR.',
      '..RRRRRRR..', '...RRRRR...', '....RRR....', '.....R.....'] },
    bulb: { name: 'Idea', pal: { Y: '#f6d85c', W: '#fff6c8', G: '#8d939c' }, rows: [
      '...YYY...', '..YYYYY..', '.YYWYYYY.', '.YWYYYYY.', '.YYYYYYY.', '..YYYYY..',
      '...YYY...', '...GGG...', '...GGG...', '....G....'] },
  };
  const ICON_KEYS = Object.keys(ICONS);
  function iconSVG(key) {
    const ic = ICONS[key], w = ic.rows[0].length, h = ic.rows.length; let s = '';
    ic.rows.forEach((r, y) => {
      let x = 0;
      while (x < r.length) {
        const ch = r[x]; if (ch === '.') { x++; continue; }
        let e = x; while (e + 1 < r.length && r[e + 1] === ch) e++;
        s += `<rect x="${x}" y="${y}" width="${e - x + 1}" height="1" fill="${ic.pal[ch]}"/>`; x = e + 1;
      }
    });
    return `<svg viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
  }

  /* ---------------- UI ---------------- */
  function build() {
    if (bar) return;
    const scene = $('scene'); if (!scene) return;
    bar = mk('div', 'xbar');
    const focus = mk('button', 'xbtn', '⛶'); focus.type = 'button'; focus.title = 'Deep-focus mode'; focus.setAttribute('aria-label', 'Deep-focus mode');
    const snd = mk('button', 'xbtn', '🎧'); snd.type = 'button'; snd.title = 'Ambient sounds'; snd.setAttribute('aria-label', 'Ambient sounds');
    const gl = mk('button', 'xbtn', '🎯'); gl.type = 'button'; gl.title = 'Session goal'; gl.setAttribute('aria-label', 'Session goal');
    bar.append(focus, snd, gl, mk('span', 'xsep'));
    ICON_KEYS.forEach((k) => {
      const b = mk('button', 'xbtn xicon'); b.type = 'button'; b.title = ICONS[k].name; b.setAttribute('aria-label', 'Send: ' + ICONS[k].name);
      b.innerHTML = iconSVG(k); b.addEventListener('click', () => sendCheer(k)); bar.append(b);
    });
    scene.append(bar);

    const sp = mk('div', 'xpop'); sp.id = 'x-sounds'; sp.hidden = true;
    sp.append(mk('h4', null, 'Ambient sounds (only you hear these)'));
    SOUNDS.forEach((s) => {
      const row = mk('label', 'xrow', s.label);
      const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = vols[s.id] || 0; r.setAttribute('aria-label', s.label + ' volume');
      r.addEventListener('input', () => setVol(s.id, +r.value / 100));
      row.append(r); sp.append(row);
    });
    scene.append(sp);

    const gp = mk('div', 'xpop xgoal'); gp.id = 'x-goal'; gp.hidden = true;
    gp.append(mk('h4', null, 'Goal for this session'));
    const gi = document.createElement('input'); gi.type = 'text'; gi.id = 'x-goal-text'; gi.maxLength = 80; gi.placeholder = 'e.g. 40 MCQs on the heart'; gi.setAttribute('aria-label', 'Session goal');
    const gl2 = mk('label'); const gc = document.createElement('input'); gc.type = 'checkbox'; gc.id = 'x-goal-done'; gl2.append(gc, ' Goal achieved');
    gi.addEventListener('input', () => { goal.t = gi.value.trim().slice(0, 80); saveGoal(); });
    gc.addEventListener('change', () => { goal.d = gc.checked; saveGoal(); });
    gp.append(gi, gl2); scene.append(gp);

    const toggle = (pop, other, btn, otherBtn) => { pop.hidden = !pop.hidden; other.hidden = true; btn.setAttribute('aria-pressed', String(!pop.hidden)); otherBtn.setAttribute('aria-pressed', 'false'); };
    snd.addEventListener('click', () => toggle(sp, gp, snd, gl));
    gl.addEventListener('click', () => toggle(gp, sp, gl, snd));
    focus.addEventListener('click', () => setFocus(!$('room').classList.contains('focus')));

    const hud = mk('div', 'xhud'); hud.id = 'x-hud'; hud.hidden = true;
    const hc = mk('b', null, '00:00:00'); hc.id = 'x-hud-clock';
    const hx = mk('button', 'btn ghost', 'Exit focus'); hx.type = 'button'; hx.addEventListener('click', () => setFocus(false));
    hud.append(mk('span', 'muted small', 'Studying'), hc, hx); document.body.append(hud);
  }
  function destroy() {
    ['x-sounds', 'x-goal'].forEach((i) => { const n = $(i); if (n) n.remove(); });
    if (bar) { bar.remove(); bar = null; }
    const h = $('x-hud'); if (h) h.remove();
    const r = $('room'); if (r) r.classList.remove('focus');
  }

  /* ---------------- 1. deep-focus ---------------- */
  function setFocus(on) {
    $('room').classList.toggle('focus', on);
    const h = $('x-hud'); if (h) h.hidden = !on;
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('room') && $('room').classList.contains('focus')) setFocus(false); });
  setInterval(() => { const h = $('x-hud-clock'), c = $('me-clock'); if (h && c) h.textContent = c.textContent; }, 500);

  /* ---------------- 2. ambient sounds (generated in the browser) ---------------- */
  const SOUNDS = [
    { id: 'rain', label: 'Rain' }, { id: 'fire', label: 'Fireplace' },
    { id: 'brown', label: 'Deep hum' }, { id: 'white', label: 'White noise' },
  ];
  let vols = {};
  try { vols = JSON.parse(localStorage.getItem('medpeace.sr.sounds') || '{}') || {}; } catch (e) { vols = {}; }
  let ctx = null, master = null, chans = {}, crackle = null;

  function noiseBuffer(kind) {
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return buf;
  }
  function chain(kind, filters) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(kind); src.loop = true;
    let node = src;
    filters.forEach(([type, f]) => { const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; node.connect(fl); node = fl; });
    const g = ctx.createGain(); g.gain.value = 0; node.connect(g); g.connect(master); src.start();
    return g;
  }
  function ensureAudio() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination);
    chans.rain = chain('white', [['highpass', 900], ['lowpass', 7000]]);
    chans.fire = chain('brown', [['lowpass', 450]]);
    chans.brown = chain('brown', [['lowpass', 900]]);
    chans.white = chain('white', [['lowpass', 5000]]);
    crackle = setInterval(popCrackle, 130);
  }
  function popCrackle() {
    if (!ctx || !(vols.fire > 0) || ctx.state !== 'running' || Math.random() > 0.5) return;
    const n = Math.floor(ctx.sampleRate * 0.02), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = b;
    const g = ctx.createGain(); g.gain.value = vols.fire * (0.2 + Math.random() * 0.5);
    s.connect(g); g.connect(master); s.start();
  }
  function applyVols() { SOUNDS.forEach((s) => { if (chans[s.id]) chans[s.id].gain.value = (vols[s.id] || 0) ** 2 * 0.5; }); }
  function setVol(id, v) {
    vols[id] = v; try { localStorage.setItem('medpeace.sr.sounds', JSON.stringify(vols)); } catch (e) { /* ignore */ }
    ensureAudio(); applyVols();
  }
  function muteAll() { if (ctx && ctx.state === 'running') ctx.suspend(); }
  function unmuteIfSet() { if (ctx && SOUNDS.some((s) => vols[s.id] > 0)) ctx.resume(); }

  /* ---------------- 5. reactions (Supabase Broadcast, nothing stored) ---------------- */
  let rch = null, lastSend = 0;
  function openReact(id) {
    closeReact();
    rch = supabaseClient.channel('study-react:' + id, { config: { broadcast: { self: true } } });
    rch.on('broadcast', { event: 'cheer' }, ({ payload }) => showCheer(payload)).subscribe();
  }
  function closeReact() { if (rch) { const c = rch; rch = null; supabaseClient.removeChannel(c); } }
  function sendCheer(k) {
    const now = Date.now(); if (!rch || now - lastSend < 1200) return;
    lastSend = now; rch.send({ type: 'broadcast', event: 'cheer', payload: { u: meId(), e: k } });
  }
  function showCheer(p) {
    if (!p || typeof p.u !== 'string' || typeof p.e !== 'string' || !Object.prototype.hasOwnProperty.call(ICONS, p.e)) return;
    const u = (typeof S !== 'undefined' && S.users) ? S.users.get(p.u) : null; if (!u || !u.walker) return;
    const w = u.walker, f = $('scene-floor'); if (!f || !w.isConnected) return;
    const n = mk('div', 'xfloat'); n.innerHTML = iconSVG(p.e);          // icon markup comes from our own table, never from the message
    n.style.left = (w.offsetLeft + (Math.random() * 16 - 8)) + 'px';
    n.style.top = (w.offsetTop - w.offsetHeight * 0.75) + 'px';
    f.append(n); setTimeout(() => n.remove(), 2000);
  }

  /* ---------------- 6. session goal and recap ---------------- */
  const gKey = () => 'medpeace.sr.goal.' + meId() + '.' + roomId;
  function loadGoal() {
    goal = { t: '', d: false };
    try { const g = JSON.parse(localStorage.getItem(gKey()) || 'null'); if (g && typeof g.t === 'string') goal = { t: g.t.slice(0, 80), d: !!g.d }; } catch (e) { /* ignore */ }
    const i = $('x-goal-text'), c = $('x-goal-done'); if (i) i.value = goal.t; if (c) c.checked = goal.d;
  }
  function saveGoal() { try { localStorage.setItem(gKey(), JSON.stringify(goal)); } catch (e) { /* ignore */ } }
  function clearGoalStorage(id) { try { localStorage.removeItem('medpeace.sr.goal.' + meId() + '.' + id); } catch (e) { /* ignore */ } }

  const sum = $('summary');
  if (sum) new MutationObserver(() => {
    const g = pendingGoal || (roomId ? { id: roomId, ...goal } : null);
    const txt = sum.textContent || '';
    if (!g || !g.t || !txt.startsWith('Session summary') || txt.includes('Goal:')) return;
    sum.textContent = txt + ` · Goal: "${g.t}" — ${g.d ? '✓ achieved' : 'not ticked yet'}`;
    clearGoalStorage(g.id); pendingGoal = null;
  }).observe(sum, { childList: true, characterData: true, subtree: true });

  /* ---------------- watch for entering / leaving a room ---------------- */
  setInterval(() => {
    const r = room(), id = r ? r.id : null;
    if (id === roomId) return;
    if (roomId && goal.t) pendingGoal = { id: roomId, ...goal };
    if (!roomId) pendingGoal = null;
    roomId = id;
    if (id) { build(); loadGoal(); openReact(id); unmuteIfSet(); }
    else { closeReact(); destroy(); muteAll(); goal = { t: '', d: false }; }
  }, 400);
})();