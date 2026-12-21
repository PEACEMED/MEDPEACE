// study-room/shop.js — coin wallet, shop + admin panel tied to MedPeace admin role.
// Pixel-art icons everywhere. Desk items have a hardcoded fallback so they always show.
(function () {
  const $ = (id) => document.getElementById(id);
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const SB = () => supabaseClient;
  const SAY = (t, ok) => { try { showMsg(t, ok); } catch (e) { } };

  const FREE_EXTRAS = new Set([0, 1, 2]);
  const FREE_THEMES = new Set(['cozy_library', 'modern', 'night', 'green_campus', 'rainy', 'sunset', 'snowy', 'space', 'cherry', 'ocean']);

  /* ---------- hardcoded desk items fallback (must match scene.js) ---------- */
  const DESK_FALLBACK = [
    { id: 0, n: 'None', h: 0, price: 0 }, { id: 1, n: 'Plant', h: 1, price: 50 }, { id: 2, n: 'Coffee', h: 5, price: 80 },
    { id: 3, n: 'Lamp', h: 15, price: 150 }, { id: 4, n: 'Cat', h: 40, price: 400 }, { id: 5, n: 'Books', h: 2, price: 60 },
    { id: 6, n: 'Stethoscope', h: 10, price: 120 }, { id: 7, n: 'Hourglass', h: 20, price: 200 }, { id: 8, n: 'Trophy', h: 60, price: 600 },
    { id: 9, n: 'Skull model', h: 100, price: 1000 }, { id: 10, n: 'Laptop', h: 3, price: 70 }, { id: 11, n: 'Notebook', h: 2, price: 55 },
    { id: 12, n: 'Calculator', h: 4, price: 75 }, { id: 13, n: 'Compass', h: 6, price: 90 }, { id: 14, n: 'Microscope', h: 8, price: 110 },
    { id: 15, n: 'Paintbrush', h: 9, price: 115 }, { id: 16, n: 'Globe', h: 12, price: 130 }, { id: 17, n: 'Wrench', h: 14, price: 145 },
    { id: 18, n: 'Headphones', h: 16, price: 160 }, { id: 19, n: 'Palette', h: 18, price: 180 }, { id: 20, n: 'Bonsai', h: 22, price: 220 },
    { id: 21, n: 'Guitar', h: 25, price: 250 }, { id: 22, n: 'Briefcase', h: 28, price: 280 }, { id: 23, n: 'Flask', h: 30, price: 300 },
    { id: 24, n: 'Camera', h: 32, price: 320 }, { id: 25, n: 'Law book', h: 35, price: 350 }, { id: 26, n: 'Chess piece', h: 38, price: 380 },
    { id: 27, n: 'Atom model', h: 45, price: 450 }, { id: 28, n: 'Rocket', h: 50, price: 500 }, { id: 29, n: 'Telescope', h: 55, price: 550 },
  ];

  function getDeskItems() {
    try { if (typeof window !== 'undefined' && Array.isArray(window.DESK_ITEMS) && window.DESK_ITEMS.length) return window.DESK_ITEMS; } catch (e) { }
    try { if (typeof globalThis !== 'undefined' && Array.isArray(globalThis.DESK_ITEMS) && globalThis.DESK_ITEMS.length) return globalThis.DESK_ITEMS; } catch (e) { }
    try { if (typeof DESK_ITEMS !== 'undefined' && Array.isArray(DESK_ITEMS) && DESK_ITEMS.length) return DESK_ITEMS; } catch (e) { }
    return DESK_FALLBACK;
  }

  /* ---------- pixel-art coin ---------- */
  const COIN_SVG = '<svg class="coin-ico" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">'
    + '<rect x="3" y="0" width="6" height="12" fill="#8a6a1e"/>'
    + '<rect x="0" y="3" width="12" height="6" fill="#8a6a1e"/>'
    + '<rect x="2" y="1" width="8" height="10" fill="#a07820"/>'
    + '<rect x="1" y="2" width="10" height="8" fill="#a07820"/>'
    + '<rect x="2" y="2" width="8" height="8" fill="#d9b45a"/>'
    + '<rect x="3" y="2" width="6" height="8" fill="#f2c14e"/>'
    + '<rect x="2" y="3" width="8" height="6" fill="#f2c14e"/>'
    + '<rect x="3" y="3" width="2" height="2" fill="#fff1b8"/>'
    + '<rect x="4" y="6" width="4" height="1" fill="#c9a24a"/>'
    + '</svg>';
  const coinLabel = (n) => COIN_SVG + ' <span>' + n + '</span>';

  const state = { coins: 0, extras: new Set(FREE_EXTRAS), themes: new Set(FREE_THEMES), desks: new Set([0]), admin: false, prices: new Map() };
  let readyResolve; const ready = new Promise((r) => (readyResolve = r));

  const isExtraOwned = (i) => state.extras.has(Number(i));
  const isThemeOwned = (k) => state.themes.has(k);
  const isDeskOwned = (i) => state.desks.has(Number(i));
  const priceOf = (type, id) => state.prices.get(type + ':' + id);

  function errMsg(e) {
    const m = (e && e.message) || '';
    if (m.includes('not_enough_coins')) return 'Not enough coins.';
    if (m.includes('already_owned')) return 'You already own this.';
    if (m.includes('unknown_item')) return 'This item is not available.';
    if (m.includes('not_owner') || m.includes('not_admin')) return 'Only a MedPeace admin can do that.';
    if (m.includes('not_authenticated')) return 'Please sign in.';
    if (m.includes('Could not find the function') || m.includes('does not exist')) return 'The server is not set up for this yet. Please contact the site admin.';
    return (typeof friendly === 'function' && friendly(e)) || 'Something went wrong.';
  }

  async function refresh() {
    const sb = SB();
    const settled = await Promise.allSettled([
      sb.rpc('get_my_wallet'),
      sb.rpc('get_my_inventory'),
      sb.rpc('am_i_admin'),
    ]);
    const [wR, invR, admR] = settled;
    const w = wR.status === 'fulfilled' ? wR.value : { data: null };
    const inv = invR.status === 'fulfilled' ? invR.value : { data: null };
    const adm = admR.status === 'fulfilled' ? admR.value : { data: null };
    state.coins = Number(w && w.data) || 0;
    state.admin = !!(adm && adm.data);
    state.extras = new Set(FREE_EXTRAS);
    state.themes = new Set(FREE_THEMES);
    state.desks = new Set([0]);
    ((inv && inv.data) || []).forEach((r) => {
      if (r.item_type === 'extra') state.extras.add(Number(r.item_id));
      if (r.item_type === 'theme') state.themes.add(r.item_id);
      if (r.item_type === 'desk') state.desks.add(Number(r.item_id));
    });
    updateCoinChip();
    if (typeof window.onShopChange === 'function') { try { window.onShopChange(); } catch (e) { } }
    readyResolve();
  }

  function updateCoinChip() {
    const c = $('coin-chip');
    if (c) c.innerHTML = COIN_SVG + ' <span class="coin-num">' + state.coins + '</span>';
  }

  function mountTop() {
    const top = document.querySelector('.top'); if (!top || $('shop-open')) return;
    const wrap = mk('div', 'top-shop');
    const chip = mk('span', 'coin-chip'); chip.id = 'coin-chip';
    chip.innerHTML = COIN_SVG + ' <span class="coin-num">' + state.coins + '</span>';
    const shop = mk('button', 'btn ghost small', 'Shop'); shop.id = 'shop-open'; shop.type = 'button';
    shop.addEventListener('click', () => openShop());
    wrap.append(chip, shop);
    if (state.admin) {
      const ab = mk('button', 'btn ghost small', 'Admin'); ab.id = 'admin-open'; ab.type = 'button';
      ab.addEventListener('click', () => openShop('admin')); wrap.append(ab);
    }
    top.append(wrap);
  }

  /* ---------- shop dialog ---------- */
  let shopDlg = null, shopTab = 'extras';
  function ensureShop() {
    if (shopDlg) return;
    shopDlg = document.createElement('dialog'); shopDlg.id = 'dlg-shop';
    shopDlg.innerHTML = '<h2>Shop</h2>'
      + '<div class="ptabs" id="shop-tabs" role="tablist"></div>'
      + '<div class="shop-body" id="shop-body"></div>'
      + '<div class="row shop-foot"><span class="shop-coins" id="shop-coins"></span>'
      + '<button class="btn ghost" type="button" id="shop-close">Close</button></div>';
    document.body.append(shopDlg);
    shopDlg.querySelector('#shop-close').addEventListener('click', () => shopDlg.close());
  }

  function buildShopTabs() {
    const tabs = shopDlg.querySelector('#shop-tabs'); tabs.replaceChildren();
    const defs = [];
    if (state.admin) defs.push(['admin', 'Admin']);
    defs.push(['extras', 'Extras'], ['themes', 'Themes'], ['desk', 'Desk items'], ['coins', 'Coins']);
    defs.forEach(([k, l]) => {
      const b = mk('button', 'ptab', l); b.type = 'button'; b.dataset.k = k;
      b.addEventListener('click', () => { shopTab = k; renderShop(); });
      tabs.append(b);
    });
    if (!defs.some((d) => d[0] === shopTab)) shopTab = defs[0][0];
  }

  function openShop(tab) {
    ensureShop();
    if (tab) shopTab = tab;
    buildShopTabs();
    renderShop();
    if (!shopDlg.open) shopDlg.showModal();
  }

  /* ---------- pixel-art previews ---------- */
  function extraPreview(i) {
    try { return sitSVG({ ...DEFAULT_AV, extra: i }, false, 'mini'); } catch (e) { return ''; }
  }
  function themePreview(key) {
    try { return themeThumb(key); } catch (e) { return ''; }
  }
  function deskPreview(id) {
    if (!id) return '<svg viewBox="0 0 12 12" aria-hidden="true"></svg>';
    try {
      if (typeof window !== 'undefined' && typeof window.itemSVG === 'function') return window.itemSVG(id);
      if (typeof itemSVG === 'function') return itemSVG(id);
    } catch (e) { }
    return '';
  }

  /* ---------- shop cards ---------- */
  function shopCard(name, sub, owned, price, type, id, previewHTML) {
    const card = mk('div', 'shop-card' + (owned ? ' owned' : ''));
    if (previewHTML) { const pv = mk('div', 'shop-preview'); pv.innerHTML = previewHTML; card.append(pv); }
    card.append(mk('div', 'shop-name', name));
    if (sub) card.append(mk('div', 'shop-sub', sub));
    if (owned) {
      card.append(mk('div', 'shop-owned', 'Owned'));
    } else {
      const b = mk('button', 'btn small'); b.type = 'button'; b.disabled = price == null || price === 0 && false;
      b.innerHTML = price != null ? coinLabel(price) : 'Unavailable';
      if (price == null) b.disabled = true;
      b.addEventListener('click', () => buy(type, id, b)); card.append(b);
    }
    return card;
  }

  async function renderShop() {
    if (!shopDlg) return;
    const sc = $('shop-coins'); if (sc) sc.innerHTML = COIN_SVG + ' <span>' + state.coins + ' coins</span>';
    shopDlg.querySelectorAll('#shop-tabs .ptab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.k === shopTab)));
    const body = $('shop-body'); if (!body) return; body.replaceChildren();

    try {
      if (shopTab === 'admin') {
        if (!state.admin) { body.append(mk('p', 'muted', 'Admins only.')); return; }
        return renderAdminBody(body);
      }

      if (shopTab === 'extras') {
        const grid = mk('div', 'shop-grid');
        EXTRAS.forEach((e, i) => {
          const owned = isExtraOwned(i), free = FREE_EXTRAS.has(i), price = priceOf('extra', i);
          const sub = owned ? (free ? 'Free' : 'Owned') : '';
          grid.append(shopCard(e.name, sub, owned, price, 'extra', i, extraPreview(i)));
        });
        body.append(grid); return;
      }

      if (shopTab === 'themes') {
        const grid = mk('div', 'shop-grid');
        Object.entries(THEMES).forEach(([key, t]) => {
          const owned = isThemeOwned(key), free = FREE_THEMES.has(key), price = priceOf('theme', key);
          const sub = owned ? (free ? 'Free' : 'Owned') : '';
          grid.append(shopCard(t.name, sub, owned, price, 'theme', key, themePreview(key)));
        });
        body.append(grid); return;
      }

      if (shopTab === 'desk') {
        const items = getDeskItems();
        const note = mk('p', 'muted small', 'Desk items also unlock automatically after enough study hours — buying skips the wait.');
        const grid = mk('div', 'shop-grid');
        items.forEach((d, idx) => {
          const id = (d.id != null) ? d.id : idx;
          const owned = isDeskOwned(id);
          const price = (d.price != null) ? d.price : priceOf('desk', id);
          const sub = owned ? 'Owned' : (d.h > 0 ? 'Unlocks at ' + d.h + 'h' : 'Free');
          grid.append(shopCard(d.n, sub, owned, price, 'desk', id, deskPreview(id)));
        });
        body.append(note, grid); return;
      }

      // coins tab
      const info = mk('div', 'coins-info');
      info.innerHTML = '<p>' + COIN_SVG + ' <span>You have ' + state.coins + ' coins.</span></p>'
        + '<p class="small muted">You earn 1 coin for every 10 minutes of studying (credited when you leave a room). A MedPeace admin can also grant coins.</p>';
      body.append(info);
    } catch (err) {
      body.replaceChildren(mk('p', 'muted', 'Could not render shop: ' + (err && err.message || 'unknown error')));
    }
  }

  async function buy(type, id, btn) {
    if (btn) btn.disabled = true;
    const { data, error } = await SB().rpc('buy_shop_item', { p_type: type, p_id: String(id) });
    if (btn) btn.disabled = false;
    if (error) { SAY(errMsg(error)); return; }
    state.coins = Number(data) || 0;
    await refresh(); renderShop();
    SAY('Purchased!', true);
  }

  /* ---------- admin panel ---------- */
  async function renderAdminBody(body) {
    body.replaceChildren(mk('p', 'muted', 'Loading users…'));
    const { data, error } = await SB().rpc('admin_list_wallets');
    if (error) {
      const box = mk('div', 'admin-error');
      box.append(mk('p', 'muted', errMsg(error)));
      box.append(mk('p', 'small muted', 'Server said: ' + (error.message || error.code || 'no message')));
      body.replaceChildren(box);
      return;
    }
    if (!data || !data.length) { body.replaceChildren(mk('p', 'muted', 'No users found.')); return; }

    const head = mk('div', 'admin-head');
    head.append(mk('h4', null, 'MedPeace admin · coin control'));
    head.append(mk('span', 'admin-count', data.length + ' users'));

    const list = mk('div', 'admin-list');
    data.forEach((r) => {
      const row = mk('div', 'admin-row');
      row.append(mk('div', 'admin-who', r.email || r.user_id));
      const inp = mk('input', 'admin-coins'); inp.type = 'number'; inp.min = '0'; inp.value = String(r.coins);
      inp.setAttribute('aria-label', 'Coin balance for ' + (r.email || r.user_id));
      const b = mk('button', 'btn small', 'Set'); b.type = 'button';
      b.addEventListener('click', async () => {
        b.disabled = true;
        const val = Math.max(0, parseInt(inp.value, 10) || 0);
        const { error: e2, data: newBal } = await SB().rpc('admin_set_coins', { p_user: r.user_id, p_coins: val });
        b.disabled = false;
        if (e2) { SAY(errMsg(e2)); return; }
        inp.value = String(newBal);
        SAY('Coins updated.', true);
        if (typeof me !== 'undefined' && me && me.id === r.user_id) { state.coins = Number(newBal) || val; updateCoinChip(); }
      });
      row.append(inp, b); list.append(row);
    });

    const foot = mk('div', 'admin-foot');
    const refreshBtn = mk('button', 'btn ghost small', 'Refresh'); refreshBtn.type = 'button';
    refreshBtn.addEventListener('click', () => renderAdminBody(body));
    foot.append(refreshBtn);

    body.replaceChildren(head, list, foot);
  }

  /* ---------- coins from study time ---------- */
  async function earn(seconds) {
    if (!seconds || seconds < 60) return;
    try {
      const { data, error } = await SB().rpc('study_earn_coins', { p_seconds: Math.floor(seconds) });
      if (!error && data != null) { state.coins = Number(data); updateCoinChip(); if (shopDlg && shopDlg.open) renderShop(); }
    } catch (e) { }
  }

  window.Shop = {
    ready, refresh, earn, open: openShop,
    ownsExtra: isExtraOwned, ownsTheme: isThemeOwned, ownsDesk: isDeskOwned,
    coins: () => state.coins, isAdmin: () => state.admin,
  };

  async function init() {
    try {
      const { data } = await SB().from('shop_items').select('item_type,item_id,price');
      (data || []).forEach((r) => state.prices.set(r.item_type + ':' + r.item_id, Number(r.price)));
    } catch (e) { }
    await refresh();
    mountTop();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();