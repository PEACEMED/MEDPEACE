// study-room/scene.js — pixel-art hall, central table, walking characters.
const THEMES = {
    cozy_library: { name: 'Cozy Dark Library', wall: '#2a211c', floor: '#3d2e24', desk: '#6e4f37', front: '#553b29', chair: '#4a3626', sky: '#3b4a58', glow: 'rgba(198,167,123,.20)', label: '#e7dccb', accent: '#C6A77B' },
    modern: { name: 'Modern Academic Room', wall: '#222a35', floor: '#2d3644', desk: '#8b93a0', front: '#6a7280', chair: '#475266', sky: '#44566a', glow: 'rgba(119,153,184,.16)', label: '#dfe5ee', accent: '#7799B8' },
    night: { name: 'Night Study Room', wall: '#161c30', floor: '#1d2340', desk: '#4a3b34', front: '#382c27', chair: '#33407a', sky: '#0b1022', glow: 'rgba(198,167,123,.22)', label: '#e9e2d0', accent: '#C6A77B' },
    green_campus: { name: 'Dark Green Campus', wall: '#1e2b25', floor: '#2a3a2e', desk: '#6f6248', front: '#574c38', chair: '#3d6048', sky: '#37503f', glow: 'rgba(145,169,149,.16)', label: '#dbe8dc', accent: '#91A995' },
    rainy: { name: 'Rainy Window Room', wall: '#232b32', floor: '#2c353c', desk: '#7a6048', front: '#614b38', chair: '#3f4f5b', sky: '#4a5964', glow: 'rgba(119,153,184,.14)', label: '#dde5ea', accent: '#7799B8' },
    sunset: { name: 'Sunset Loft', wall: '#3a2430', floor: '#46303a', desk: '#8a5a45', front: '#6b4435', chair: '#6a3f4f', sky: '#e08a5c', glow: 'rgba(232,140,92,.22)', label: '#f0ddd0', accent: '#f0a070' },
    snowy: { name: 'Snowy Cabin', wall: '#2b2a2f', floor: '#3b3330', desk: '#7b5a42', front: '#5f4533', chair: '#7a3a3a', sky: '#b8c8d8', glow: 'rgba(210,225,240,.16)', label: '#eceff3', accent: '#e8b774' },
    space: { name: 'Space Station', wall: '#12151f', floor: '#1a1f30', desk: '#59627a', front: '#434b61', chair: '#3a4a7a', sky: '#04050c', glow: 'rgba(140,160,255,.18)', label: '#dfe6ff', accent: '#8fa6ff' },
    cherry: { name: 'Cherry Blossom', wall: '#2e2530', floor: '#3a2e3a', desk: '#8a6a64', front: '#6c524e', chair: '#7a4a62', sky: '#d9a9bd', glow: 'rgba(240,170,200,.18)', label: '#f4e4ea', accent: '#f0a8c4' },
    ocean: { name: 'Ocean View', wall: '#1c2b33', floor: '#25363d', desk: '#7a6a50', front: '#5e5240', chair: '#2f6a7a', sky: '#4aa0c0', glow: 'rgba(100,190,220,.18)', label: '#dff0f5', accent: '#6cc4dc' },
    // ---- 10 new themes ----
    autumn: { name: 'Autumn Study', wall: '#3a2a1e', floor: '#4a3525', desk: '#8a5a34', front: '#6b4226', chair: '#7a4a2a', sky: '#d98a4a', glow: 'rgba(217,138,74,.20)', label: '#f2e2cc', accent: '#e0a060' },
    forest: { name: 'Forest Cabin', wall: '#1c2a22', floor: '#26382c', desk: '#5a4632', front: '#443524', chair: '#2f5236', sky: '#3a5a44', glow: 'rgba(120,170,130,.18)', label: '#dceadf', accent: '#7fae8a' },
    desert: { name: 'Desert Dunes', wall: '#3a2f22', floor: '#4a3c2a', desk: '#a07a4a', front: '#7c5e36', chair: '#8a6a3a', sky: '#e8c98a', glow: 'rgba(232,201,138,.18)', label: '#f5ecd8', accent: '#e8c98a' },
    library_gold: { name: 'Golden Library', wall: '#2c2018', floor: '#3e2c1c', desk: '#7a5a2a', front: '#5c4420', chair: '#5a3a20', sky: '#c9a24a', glow: 'rgba(201,162,74,.24)', label: '#f4e6c6', accent: '#d9b45a' },
    cyber: { name: 'Cyberpunk Lab', wall: '#161026', floor: '#1e1638', desk: '#4a3a7a', front: '#352a5c', chair: '#3a2a6a', sky: '#1a1030', glow: 'rgba(120,80,255,.24)', label: '#e6dcff', accent: '#b06cff' },
    cafe: { name: 'Coffee Shop', wall: '#33261c', floor: '#443428', desk: '#8a6a4a', front: '#6a4e36', chair: '#7a5a3c', sky: '#d9b88a', glow: 'rgba(217,184,138,.20)', label: '#f3e8d6', accent: '#c9a070' },
    mountain: { name: 'Mountain Lodge', wall: '#1e2833', floor: '#28323e', desk: '#6a5644', front: '#4e3f32', chair: '#3a4a5a', sky: '#6a8aa8', glow: 'rgba(120,160,200,.18)', label: '#e2e9f0', accent: '#8fb0cc' },
    tropical: { name: 'Tropical Beach', wall: '#1c3336', floor: '#254448', desk: '#8a6a48', front: '#6a5034', chair: '#2a6a6a', sky: '#5ac0d0', glow: 'rgba(90,192,208,.20)', label: '#e6f6f8', accent: '#6cd0dc' },
    arctic: { name: 'Arctic Base', wall: '#26303a', floor: '#33414e', desk: '#7a8a9a', front: '#5c6a78', chair: '#4a6a8a', sky: '#dceaf4', glow: 'rgba(220,234,244,.18)', label: '#f0f6fb', accent: '#a8c8e0' },
    vintage: { name: 'Vintage Study', wall: '#2e2620', floor: '#3e342c', desk: '#8a6a48', front: '#6a5038', chair: '#6a4a3a', sky: '#c9b48a', glow: 'rgba(201,180,138,.18)', label: '#f0e8d8', accent: '#c9a878' },
};
const SKINS = ['#f6d3b3', '#f3c9a5', '#e0a67c', '#c58a5c', '#9a643d', '#6b402a'];
const HAIR_COLORS = ['#5a3a2a', '#1d1a1f', '#b0793c', '#d8b45a', '#b04a3a', '#3f8fd0', '#7a56b0', '#c9c9d0'];
const OUTFIT_COLORS = ['#c2493f', '#3f9a9a', '#6f8a6a', '#7d8fb0', '#c9a24a', '#8c6aa6', '#d17aa0', '#4a5a8a'];
const HAIR_NAMES = [
    ['Short', 'Messy', 'Cap', 'Beanie', 'Curly', 'Side part'],
    ['Bob', 'Long', 'Ponytail', 'Bun', 'Hijab', 'Sun hat'],
];
const OUTFIT_NAMES = ['Hoodie', 'Casual', 'Coat', 'Sweater', 'Scrubs', 'Blouse'];
const ROLES = ['None', 'Medical student', 'Doctor', 'Nurse', 'Pharmacist', 'Dentist', 'Physio', 'Engineer', 'Teacher', 'Researcher', 'Developer', 'Designer'];
const DEFAULT_AV = { g: 0, hair: 0, hc: 0, outfit: 0, color: 0, skin: 0, extra: 0, role: 0 };

/* ---------- desk items (shared by shop + batchb) ---------- */
// id, name, hours to unlock by studying, coin price in the shop
const DESK_ITEMS = [
    { id: 0, n: 'None', h: 0, price: 0 },
    { id: 1, n: 'Plant', h: 1, price: 50 },
    { id: 2, n: 'Coffee', h: 5, price: 80 },
    { id: 3, n: 'Lamp', h: 15, price: 150 },
    { id: 4, n: 'Cat', h: 40, price: 400 },
    { id: 5, n: 'Books', h: 2, price: 60 },
    { id: 6, n: 'Stethoscope', h: 10, price: 120 },
    { id: 7, n: 'Hourglass', h: 20, price: 200 },
    { id: 8, n: 'Trophy', h: 60, price: 600 },
    { id: 9, n: 'Skull model', h: 100, price: 1000 },
    { id: 10, n: 'Laptop', h: 3, price: 70 },
    { id: 11, n: 'Notebook', h: 2, price: 55 },
    { id: 12, n: 'Calculator', h: 4, price: 75 },
    { id: 13, n: 'Compass', h: 6, price: 90 },
    { id: 14, n: 'Microscope', h: 8, price: 110 },
    { id: 15, n: 'Paintbrush', h: 9, price: 115 },
    { id: 16, n: 'Globe', h: 12, price: 130 },
    { id: 17, n: 'Wrench', h: 14, price: 145 },
    { id: 18, n: 'Headphones', h: 16, price: 160 },
    { id: 19, n: 'Palette', h: 18, price: 180 },
    { id: 20, n: 'Bonsai', h: 22, price: 220 },
    { id: 21, n: 'Guitar', h: 25, price: 250 },
    { id: 22, n: 'Briefcase', h: 28, price: 280 },
    { id: 23, n: 'Flask', h: 30, price: 300 },
    { id: 24, n: 'Camera', h: 32, price: 320 },
    { id: 25, n: 'Law book', h: 35, price: 350 },
    { id: 26, n: 'Chess piece', h: 38, price: 380 },
    { id: 27, n: 'Atom model', h: 45, price: 450 },
    { id: 28, n: 'Rocket', h: 50, price: 500 },
    { id: 29, n: 'Telescope', h: 55, price: 550 },
];

// avatar data comes from other users: only ever use it as a small number
function nz(v, k) { v = parseInt(v, 10); return Number.isFinite(v) ? ((v % k) + k) % k : 0; }
function normAv(a) {
    a = a || {};
    const g = nz(a.g, 2);
    return {
        g, hair: nz(a.hair, 6), hc: nz(a.hc, HAIR_COLORS.length), outfit: nz(a.outfit, 6),
        color: nz(a.color, OUTFIT_COLORS.length), skin: nz(a.skin, SKINS.length),
        extra: nz(a.extra, EXTRAS.length), role: nz(a.role, ROLES.length)
    };
}
function roleOf(a) { const i = normAv(a).role; return i ? ROLES[i] : ''; }
function shade(h, k) {
    const v = parseInt(h.slice(1), 16);
    const r = Math.round((v >> 16) * k), g = Math.round(((v >> 8) & 255) * k), b = Math.round((v & 255) * k);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}
function lighten(h, k) {
    const v = parseInt(h.slice(1), 16); const f = (c) => Math.round(c + (255 - c) * k);
    return '#' + ((1 << 24) | (f(v >> 16) << 16) | (f((v >> 8) & 255) << 8) | f(v & 255)).toString(16).slice(1);
}

/* =====================  PIXEL SPRITES  ===================== */
const FACE = [
    "....KKKKKKKK....", "...KSSSSSSSSK...", "..KSSSSSSSSSSK..", "..KSSSSSSSSSSK..",
    "..KSSESSSSESSK..", "..KSSESSSSESSK..", "..KSCSSSSSSCSK..", "...KSSSmmSSSK...", "....KKKSSKKK....",
];
const HAIRS = [
    [ // boy
        ["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHHHHK..", "..KHHHHHHHHHHK..", "..KHHSSSSSSHHK..", "..KH........HK.."],
        ["......K..K......", "...K.KKKKKK.K...", "...KHHHHHHHHK...", "..KHHhHHhHHHHK..", "..KHHHHHHHHHHK..", "..KHHHSSSSHHHK..", "..KH........HK.."],
        ["................", "....KKKKKKKK....", "...KOOOOOOOOK...", "..KOOLOOOOOOOK..", "..KOOOOOOOOOOK..", "..KooooooooooK.."],
        ["......KOOK......", "....KKOOOOKK....", "...KOOOOOOOOK...", "..KOOLOOLOOOOK..", "..KOOOOOOOOOOK..", "..KooooooooooK..", "..KH........HK.."],
        ["...KKKKKKKKKK...", "..KHHHHHHHHHHK..", ".KHHhHHHHhHHHHK.", "KHHHHHHHHHHHHHHK", "KHHHHHHHHHHHHHHK", ".KHHHSSSSSSHHHK.", "..KHH......HHK..", "..KH........HK.."],
        ["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHHHHHHHHHK..", "..KHHHHHhhHHHK..", "..KHHHHSSSSSHK..", "..KH........HK.."],
    ],
    [ // girl
        ["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHHHHK..", "..KHHHHHHHHHHK..", "..KHHSSSSSSHHK..", "..KHH......HHK..", "..KHH......HHK..", "..KHH......HHK..", "..KK........KK.."],
        ["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHHHHK..", "..KHHHHHHHHHHK..", "..KHHSSSSSSHHK..", "..KHH......HHK..", "..KHH......HHK..", "..KHH......HHK..", "..KHH......HHK..", "..KHH......HHK..", ".KHHH......HHHK.", ".KHHH......HHHK.", "..KKK......KKK.."],
        ["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHHHHKK.", "..KHHHHHHHHHHKHK", "..KHHSSSSSSHHKHK", "..KH........HKHK", "..............HK", "..............KK"],
        ["......KKKK......", "....KKHHHHKK....", "...KHHHHHHHHK...", "..KHHhHHHHHHHK..", "..KHHHHHHHHHHK..", "..KHHSSSSSSHHK..", "..KH........HK.."],
        ["................", "....KKKKKKKK....", "...KJJJJJJJJK...", "..KJJlJJJJJJJK..", "..KJJJJJJJJJJK..", "..KJJSSSSSSJJK..", "..KJJ......JJK..", "..KJJ......JJK..", "..KJJ......JJK..", "..KJJJ....JJJK..", "..KJJJJJJJJJJK..", "..KJJJJJJJJJJK..", "..KJjJJJJJJjJK.."],
        ["......KKKK......", "....KTTTTTTK....", "...KTTTTTTTTK...", "...KOOOOOOOOK...", ".KKTTTTTTTTTTKK.", "KTTttTTTTTTttTTK", "................", "..KH........HK..", "..KH........HK.."],
    ],
];
const TORSO = [
    "...KOOOOOOOOK...", "..KoOOOOOOOOoK..", "..KoOOOOOOOOoK..", "..KoOOOOOOOOoK..", "..KoOOOOOOOOoK..",
];
const OUTFITS = [
    ["...KooOOOOooK...", "................", "................", "................", "..KooooooooooK.."],
    ["...KOOSSSSOOK...", "..KoOOOSSOOOoK..", "................", "................", "................"],
    ["...KOODDDDOOK...", "..KoOODDDDOOoK..", "..KoOODDDDOOoK..", "..KoOODDDDOOoK..", "..KoOODDDDOOoK.."],
    ["...KLLOOOOLLK...", "................", "................", "..KoLLLLLLLLoK..", "................"],
    ["...KOOSSSSOOK...", "..KoOOOSSOOOoK..", "................", "....oooo........", "....oooo........"],
    ["...KOOLLLLOOK...", "..KoOOLOOLOOoK..", "................", "................", "................"],
];
const GLASSES = ["....KKK..KKK....", "....K.KKKK.K....", "....K.K..K.K....", "....KKK..KKK...."];
const BEARD = ["...BB......BB...", "....BBB..BBB....", "......BBBB......"];

/* ---------- extras (head overlays) ---------- */
// pal can be an object or a function(mainPalette) -> object.
const EXTRAS = [
    { name: 'None' },
    { name: 'Glasses', rows: GLASSES, r0: 5, pal: { K: '#241d2b' } },
    { name: 'Beard', rows: BEARD, r0: 8, pal: (p) => ({ B: p.B }) },
    { name: 'Viking helmet', back: true, r0: 0, pal: { M: '#9aa6b5', N: '#e8dcc0', X: '#5a6470' }, rows: [
        "NN............NN", "NNN..........NNN", ".NNMMMMMMMMMMNN.", "..MMMMMMMMMMMM..", "..MMXMMMMMMXMM.."] },
    { name: 'Cap', back: true, r0: 0, pal: (p) => ({ A: p.O, a: p.o }), rows: [
        "....AAAAAAAA....", "...AAAAAAAAAA...", "..AAAAAAAAAAAA..", "..aaaaaaaaaaaa..", "...aaaaaaaaaa..."] },
    { name: 'Beanie', back: true, r0: 0, pal: (p) => ({ A: p.O, a: p.o }), rows: [
        "....AAAAAAAA....", "...AAAAAAAAAA...", "..AAAAAAAAAAAA..", "..aaaaaaaaaaaa..", "..aaaaaaaaaaaa.."] },
    { name: 'Headphones', back: true, r0: 0, pal: { K: '#241d2b', A: '#3a4a7a' }, rows: [
        "....KKKKKKKK....", "...K........K...", "..K..........K..", "..K..........K..", "..K..........K..", "..K..........K..",
        ".KAAK......KAAK.", ".KAAK......KAAK.", ".KAAK......KAAK.", "..KK........KK.."] },
    { name: 'Headband', back: true, r0: 3, pal: (p) => ({ A: p.O }), rows: [
        "..AAAAAAAAAAAA..", "..AAAAAAAAAAAA.."] },
    { name: 'Monocle', r0: 5, pal: { K: '#241d2b', Y: '#c6a77b' }, rows: [
        ".........KKKK...", ".........K..K...", ".........K..K...", ".........KKKK...", "...........Y....", "...........Y...."] },
    { name: 'Sunglasses', r0: 5, pal: { K: '#241d2b', A: '#1a1a2a' }, rows: [
        "....KKKK..KKKK..", "....KAAK..KAAK..", "....KKKK..KKKK.."] },
    { name: 'Face mask', r0: 8, pal: { A: '#e8eef2', a: '#b8c4cc' }, rows: [
        "...AAAAAAAAAA...", "...AAAAAAAAAA...", "....AAAAAAAA...."] },
    { name: 'Bandana', back: true, r0: 2, pal: (p) => ({ A: p.O, a: p.o }), rows: [
        "...AAAAAAAAAA...", "..AAAAAAAAAAAA..", "..aaaaaaaaaaaa.."] },
    { name: 'Crown', back: true, r0: 0, pal: { Y: '#f2c14e', R: '#d9453b' }, rows: [
        "...Y..Y..Y..Y...", "...YYYYYYYYYY...", "..YYYYYYYYYYYY..", "..YRRYYRRYYRRY.."] },
    { name: 'Bow', back: true, r0: 1, pal: { A: '#f0a8c4' }, rows: [
        "...........A.A..", "...........AAA..", "...........A.A.."] },
    { name: 'Party hat', back: true, r0: 0, pal: { A: '#f2c14e', R: '#d9453b' }, rows: [
        ".......RR.......", "......AAAA......", ".....AAAAAA.....", "....AAAAAAAA....", "...AAAAAAAAAA...", "..AAAAAAAAAAAA.."] },
    { name: 'Nurse cap', back: true, r0: 0, pal: { A: '#f4f6f8', R: '#d9453b' }, rows: [
        "....AAAAAAAA....", "...AAAAAAAAAA...", "..AAAAARRAAAAA..", "..AAARRRRRRAAA.."] },
    { name: 'Graduation cap', back: true, r0: 0, pal: { A: '#1c1f2a', a: '#2f3444', Y: '#c6a77b' }, rows: [
        "AAAAAAAAAAAAAAAA", "AAAAAAAAAAAAAAAA", "..aaaaaaaaaaaa..", "..aaaaaaaaaaaa..", ".............Y..", ".............Y.."] },
    { name: 'Chef hat', back: true, r0: 0, pal: { A: '#f4f6f8', a: '#d8dee4' }, rows: [
        "...AAAAAAAAAA...", "..AAAAAAAAAAAA..", "..AAAAAAAAAAAA..", "...AAAAAAAAAA...", "....aaaaaaaa....", "....aaaaaaaa...."] },
    { name: 'Wizard hat', back: true, r0: 0, pal: { A: '#4a3a7a', a: '#362a5c' }, rows: [
        ".......AA.......", "......AAAA......", ".....AAAAAA.....", ".....AAAAAA.....", "....AAAAAAAA....", ".AAAAAAAAAAAAAA.", "..aaaaaaaaaaaa.."] },
    { name: 'Cat ears', back: true, r0: 0, pal: { A: '#241d2b', a: '#f0a8c4' }, rows: [
        "..AA........AA..", "..AaA......AaA..", "..AAA......AAA.."] },
];

const OPTS = [
    ['g', 'Character', ['Boy', 'Girl']],
    ['hair', 'Hair style', (av) => HAIR_NAMES[nz(av.g, 2)]],
    ['hc', 'Hair colour', HAIR_COLORS.length],
    ['outfit', 'Outfit', OUTFIT_NAMES],
    ['color', 'Outfit colour', OUTFIT_COLORS.length],
    ['skin', 'Skin', SKINS.length],
    ['extra', 'Extras', () => EXTRAS.map((e) => e.name)],
    ['role', 'Role (shown on the table)', ROLES],
];
const SWATCH = { hc: HAIR_COLORS, color: OUTFIT_COLORS, skin: SKINS };

function grid() { return Array.from({ length: 22 }, () => Array(16).fill('.')); }
function put(g, rows, r0, skip) {
    rows.forEach((s, i) => {
        if (!g[r0 + i]) return;
        for (let c = 0; c < 16; c++) {
            const ch = s[c];
            if (ch && ch !== '.' && !(skip && skip.includes(ch))) g[r0 + i][c] = ch;
        }
    });
}
function runs(g, pal, r1, r2) {
    let out = '';
    for (let r = r1; r <= r2; r++) {
        let c = 0;
        while (c < 16) {
            const ch = g[r][c];
            if (ch === '.') { c++; continue; }
            let e = c; while (e + 1 < 16 && g[r][e + 1] === ch) e++;
            out += `<rect x="${c * 3}" y="${r * 3}" width="${(e - c + 1) * 3}" height="3" fill="${pal[ch]}"/>`;
            c = e + 1;
        }
    }
    return out;
}
function palette(av) {
    const skin = SKINS[av.skin], hc = HAIR_COLORS[av.hc], oc = OUTFIT_COLORS[av.color], coat = av.outfit === 2;
    const O = coat ? '#e4e1d8' : oc;
    return {
        K: '#241d2b', E: '#241d2b', S: skin, C: '#e0958a', m: shade(skin, .62), H: hc, h: lighten(hc, .25), B: shade(hc, .75),
        O, o: coat ? '#c4c0b4' : shade(oc, .78), L: lighten(O, .3), D: coat ? oc : '#3a4558',
        J: oc, j: shade(oc, .78), l: lighten(oc, .3), T: '#d9bd7e', t: '#b99a5c', P: '#2f3b52', Z: '#1b1a22'
    };
}
function buildParts(av, mode, pal) {
    const g = av.g, head = grid(), body = grid(), back = mode === 'back';
    put(head, FACE, 2);
    if (!back && g === 1) { head[6][4] = 'K'; head[6][11] = 'K'; }
    put(head, HAIRS[g][av.hair], 0, 'S');
    if (back) {
        const k = (g === 1 && av.hair === 4) ? 'J' : 'H';
        for (let r = 2; r <= 9; r++) for (let c = 0; c < 16; c++) if ('SCEm'.includes(head[r][c])) head[r][c] = k;
    }
    put(body, TORSO, 11); put(body, OUTFITS[av.outfit], 11);

    let extra = null;
    const def = EXTRAS[av.extra];
    if (def && def.rows && (!back || def.back)) {
        const eg = grid(); put(eg, def.rows, def.r0);
        extra = {
            g: eg,
            pal: typeof def.pal === 'function' ? def.pal(pal) : def.pal,
            r1: def.r0, r2: def.r0 + def.rows.length - 1,
        };
    }
    return { head, body, extra };
}
function extraSVG(ex) { return ex ? `<g class="extra">${runs(ex.g, ex.pal, ex.r1, ex.r2)}</g>` : ''; }
function legGrid(f) {
    const g = grid(); put(g, ["....KPPPPPPK...."], 16);
    const leg = (x0, dx, len) => {
        for (let i = 0; i < len; i++) {
            const r = 17 + i, fill = i >= len - 2 ? 'Z' : 'P', c = x0 + dx;
            g[r][c] = 'K'; g[r][c + 1] = fill; g[r][c + 2] = fill; g[r][c + 3] = 'K';
        }
    };
    leg(4, f === 'a' ? -1 : 0, f === 'a' ? 4 : 5); leg(8, f === 'b' ? 1 : 0, f === 'b' ? 4 : 5);
    return g;
}
function sitSVG(av, back, cls) {
    av = normAv(av); const pal = palette(av), { head, body, extra } = buildParts(av, back ? 'back' : 'sit', pal);
    if (!back) put(body, ["...SS..........."], 16);
    const hand = back ? '' : `<rect class="hand-r" x="33" y="48" width="6" height="3" fill="${pal.S}"/>`;
    return `<svg class="${cls || 'sit'}" viewBox="0 0 48 51" shape-rendering="crispEdges" aria-hidden="true"><g class="body">${runs(body, pal, 11, 16)}</g><g class="head">${runs(head, pal, 0, 13)}</g>${extraSVG(extra)}${hand}</svg>`;
}
function standSVG(av) {
    av = normAv(av); const pal = palette(av), { head, body, extra } = buildParts(av, 'stand', pal);
    put(body, ["..SS........SS.."], 16);
    const L = (f) => `<g class="legs legs-${f}">${runs(legGrid(f), pal, 16, 21)}</g>`;
    return `<svg class="stand" viewBox="0 0 48 66" shape-rendering="crispEdges" aria-hidden="true">${L('n')}${L('a')}${L('b')}<g class="body">${runs(body, pal, 11, 16)}</g><g class="head">${runs(head, pal, 0, 13)}</g>${extraSVG(extra)}</svg>`;
}
function avatarMini(av) { return sitSVG(av, false, 'mini'); }
function themeThumb(key) {
    const t = THEMES[key] || THEMES.cozy_library;
    return `<div class="thumb" style="--w:${t.wall};--f:${t.floor};--s:${t.sky};--d:${t.desk}"></div>`;
}

/* =====================  DECOR  ===================== */
const R = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
const fall = (x, i, w, fill, y0) => `<rect class="drop" style="animation-delay:${(i * 0.31).toFixed(2)}s" x="${x}" y="${y0}" width="${w}" height="${w}" fill="${fill}"/>`;
function windowSVG(x, t, key) {
    let s = R(x, 8, 56, 40, t.sky);
    if (key === 'night') {
        [[6, 12], [38, 14], [14, 34], [44, 38], [20, 18]].forEach(([a, b]) => { s += R(x + a, b, 2, 2, '#f3e9c6'); });
        if (x < 100) s += R(x + 38, 30, 8, 8, '#e9e2c8') + R(x + 41, 30, 5, 8, t.sky);
    }
    if (key === 'rainy') for (let i = 0; i < 7; i++)
        s += `<rect class="drop" style="animation-delay:${(i * 0.27).toFixed(2)}s" x="${x + 4 + i * 8}" y="${10 + (i * 7) % 14}" width="1" height="5" fill="#a9bccb"/>`;
    if (key === 'sunset') {
        s += R(x + 22, 22, 12, 8, '#ffd27a') + R(x + 18, 26, 20, 6, '#ffd27a') + R(x + 8, 14, 14, 2, '#f4b08a') + R(x + 34, 18, 14, 2, '#f4b08a')
            + R(x, 32, 56, 16, '#7a3a55') + R(x + 20, 34, 16, 2, '#ffd27a') + R(x + 24, 38, 8, 2, '#ffd27a');
    }
    if (key === 'snowy') {
        s += R(x, 42, 56, 6, '#eef2f6') + R(x + 6, 38, 10, 4, '#eef2f6');
        for (let i = 0; i < 8; i++) s += fall(x + 4 + i * 6, i, 2, '#ffffff', 10 + (i * 5) % 14);
    }
    if (key === 'space') {
        [[5, 10], [14, 30], [24, 14], [32, 38], [41, 12], [48, 30], [10, 42], [38, 24], [52, 40]].forEach(([a, b]) => { s += R(x + a, b, 2, 2, '#dfe6ff'); });
        if (x < 100) s += R(x + 34, 16, 10, 10, '#c98f5a') + R(x + 32, 18, 14, 6, '#c98f5a') + R(x + 28, 20, 22, 2, '#e9d3a8');
    }
    if (key === 'cherry') {
        s += R(x, 12, 28, 2, '#5a4038') + R(x + 20, 14, 2, 8, '#5a4038')
            + R(x + 4, 9, 5, 5, '#f4b6cc') + R(x + 12, 10, 5, 5, '#f0a8c4') + R(x + 22, 12, 5, 5, '#f4b6cc') + R(x + 18, 19, 4, 4, '#f0a8c4');
        for (let i = 0; i < 7; i++) s += fall(x + 6 + i * 7, i, 2, '#f4b6cc', 14 + (i * 5) % 12);
    }
    if (key === 'ocean') {
        s += R(x, 28, 56, 20, '#1f6f93') + R(x, 28, 56, 2, '#bfe6f2') + R(x + 40, 12, 8, 8, '#fff2b0')
            + R(x + 6, 36, 10, 2, '#6cc4dc') + R(x + 30, 40, 12, 2, '#6cc4dc') + R(x + 18, 33, 8, 2, '#6cc4dc');
        if (x < 100) s += R(x + 24, 20, 2, 8, '#e8e4da') + R(x + 22, 24, 10, 4, '#e8e4da');
    }
    return s + R(x - 3, 5, 62, 3, t.desk) + R(x - 3, 48, 62, 3, t.desk) + R(x - 3, 5, 3, 46, t.desk) +
        R(x + 56, 5, 3, 46, t.desk) + R(x + 26, 8, 4, 40, t.desk) + R(x, 26, 56, 3, t.desk);
}
function shelfSVG(x, w, t) {
    const cols = ['#9b5a4a', '#5f7a8c', '#c6a77b', '#6f8a6a', '#8c6a9a', '#d9cdb4'];
    let s = R(x, 6, w, 46, t.front) + R(x + 3, 9, w - 6, 40, '#0000003a');
    for (let r = 0; r < 3; r++) {
        const y = 10 + r * 13;
        s += R(x + 3, y + 11, w - 6, 2, t.desk);
        let bx = x + 5, i = 0;
        while (bx < x + w - 9) {
            const bw = 3 + ((i + r) % 3), bh = 6 + ((i * 3 + r) % 5);
            s += R(bx, y + 11 - bh, bw, bh, cols[(i + r * 2) % 6]); bx += bw + 1; i++;
        }
    }
    return s;
}
const plantSVG = (x, y) => R(x + 4, y + 10, 12, 10, '#7a5a42') + R(x + 2, y + 8, 16, 3, '#8a6a50') + R(x + 8, y, 4, 10, '#4f7a58') +
    R(x + 2, y + 3, 6, 4, '#6f9a72') + R(x + 12, y + 2, 6, 4, '#6f9a72') + R(x + 5, y - 3, 4, 4, '#4f7a58');
const lampSVG = (x, t) => R(x + 7, 0, 2, 10, '#555b66') + R(x, 10, 16, 6, t.accent) + R(x + 2, 16, 12, 2, '#f3e2b8');
const frameSVG = (x, y, c) => R(x, y, 24, 18, '#0000002a') + R(x + 2, y + 2, 20, 14, c);
const clockSVG = (x, y) => R(x, y, 16, 16, '#c9ccd2') + R(x + 2, y + 2, 12, 12, '#1c222c') + R(x + 7, y + 4, 2, 5, '#c9ccd2') + R(x + 7, y + 8, 5, 2, '#c9ccd2');
const treeSVG = (x, y) => R(x + 8, y + 16, 4, 6, '#5a4038') + R(x + 1, y + 10, 18, 6, '#2f6a4a') + R(x + 3, y + 5, 14, 6, '#3a7a55') + R(x + 6, y, 8, 6, '#4a8a65') + R(x + 5, y + 10, 3, 2, '#f4f6f8') + R(x + 12, y + 5, 3, 2, '#f4f6f8');
const blossomSVG = (x, y) => R(x + 8, y + 8, 4, 12, '#5a4038') + R(x + 2, y + 2, 16, 8, '#f0a8c4') + R(x + 5, y - 2, 10, 5, '#f4b6cc') + R(x, y + 5, 4, 4, '#f4b6cc') + R(x + 16, y + 5, 4, 4, '#f4b6cc');
const buoySVG = (x, y, wall) => R(x, y, 18, 18, '#e8e4da') + R(x + 4, y + 4, 10, 10, wall) + R(x, y + 7, 18, 4, '#d9453b') + R(x + 7, y, 4, 18, '#d9453b') + R(x + 4, y + 4, 10, 10, wall);
function decorSVG(key) {
    const t = THEMES[key]; let mid = '';
    if (key === 'cozy_library') mid = shelfSVG(92, 104, t);
    if (key === 'modern') mid = frameSVG(98, 12, '#44566a') + frameSVG(130, 12, '#5a6b5d') + clockSVG(168, 14);
    if (key === 'night') mid = shelfSVG(92, 64, t) + lampSVG(170, t) + lampSVG(190, t);
    if (key === 'green_campus') mid = plantSVG(96, 26) + plantSVG(136, 22) + plantSVG(172, 26);
    if (key === 'rainy') mid = shelfSVG(92, 72, t) + plantSVG(176, 26);
    if (key === 'sunset') mid = frameSVG(98, 12, '#a8506a') + frameSVG(130, 12, '#e08a5c') + clockSVG(168, 14);
    if (key === 'snowy') mid = shelfSVG(92, 64, t) + treeSVG(176, 26);
    if (key === 'space') mid = frameSVG(98, 12, '#1c2347') + frameSVG(130, 12, '#2a1f47') + R(106, 18, 3, 3, '#dfe6ff') + R(140, 22, 4, 4, '#c98f5a') + clockSVG(168, 14);
    if (key === 'cherry') mid = shelfSVG(92, 64, t) + blossomSVG(176, 26);
    if (key === 'ocean') mid = buoySVG(102, 16, t.wall) + frameSVG(136, 12, '#2f6f93') + frameSVG(166, 12, '#4aa0c0');
    // new themes
    if (key === 'autumn') mid = frameSVG(98, 12, '#a8502a') + frameSVG(130, 12, '#d98a4a') + clockSVG(168, 14);
    if (key === 'forest') mid = shelfSVG(92, 64, t) + treeSVG(176, 26);
    if (key === 'desert') mid = frameSVG(98, 12, '#c9a060') + frameSVG(130, 12, '#e8c98a') + clockSVG(168, 14);
    if (key === 'library_gold') mid = shelfSVG(92, 104, t);
    if (key === 'cyber') mid = frameSVG(98, 12, '#2a1c5a') + frameSVG(130, 12, '#3a2a7a') + R(106, 18, 3, 3, '#b06cff') + R(140, 22, 4, 4, '#8fa6ff') + clockSVG(168, 14);
    if (key === 'cafe') mid = shelfSVG(92, 72, t) + frameSVG(176, 12, '#c9a070');
    if (key === 'mountain') mid = treeSVG(96, 26) + frameSVG(130, 12, '#6a8aa8') + clockSVG(168, 14);
    if (key === 'tropical') mid = plantSVG(96, 26) + frameSVG(136, 12, '#2a6a6a') + frameSVG(166, 12, '#5ac0d0');
    if (key === 'arctic') mid = shelfSVG(92, 64, t) + treeSVG(176, 26);
    if (key === 'vintage') mid = shelfSVG(92, 104, t);
    return `<svg viewBox="0 0 320 60" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">
    ${windowSVG(16, t, key)}${windowSVG(208, t, key)}${mid}${R(0, 54, 320, 6, '#00000033')}</svg>`;
}

/* =====================  SCENE ENGINE  ===================== */
const GEO = {
    back: { y: 45, out: -7, stand: 39, back: 34, chairZ: 440, seatZ: 441, walkZ: 430, tagY: 50 },
    front: { y: 90, out: 5, stand: 93, back: 97, chairZ: 910, seatZ: 905, walkZ: 1000, tagY: 55.5 },
};
const DOOR_X = 93;
const CHAIR_SVG = {
    back: '<svg viewBox="0 0 24 20" shape-rendering="crispEdges"><rect class="c-chair" x="2" y="0" width="20" height="14"/><rect x="4" y="2" width="16" height="10" fill="#fff" fill-opacity=".07"/><rect class="c-chair" x="1" y="14" width="22" height="3"/><rect class="c-chair" x="3" y="17" width="2" height="3"/><rect class="c-chair" x="19" y="17" width="2" height="3"/></svg>',
    front: '<svg viewBox="0 0 24 20" shape-rendering="crispEdges"><rect class="c-chair" x="2" y="8" width="20" height="7"/><rect x="4" y="9" width="16" height="4" fill="#fff" fill-opacity=".07"/><rect class="c-chair" x="1" y="15" width="22" height="3"/><rect class="c-chair" x="3" y="18" width="2" height="2"/><rect class="c-chair" x="19" y="18" width="2" height="2"/></svg>',
};
const TABLE_HTML = '<div class="rug"></div><div class="table"><div class="t-top"></div><div class="t-apron"></div><i class="t-leg l"></i><i class="t-leg r"></i></div>';

const S = {
    theme: null, N: 0, slots: [], users: new Map(), first: true, animSelf: false, order: 0,
    online: new Set(), cur: new Map(), room: null, meId: null
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const floorEl = () => document.getElementById('scene-floor');
const sigOf = (a) => { const n = normAv(a); delete n.role; return JSON.stringify(n); };
function setEnterAnimation(v) { S.animSelf = !!v; }

function cancelAnim(u) { if (u.anim) { try { u.anim.cancel(); } catch (e) { } u.anim = null; } }
function resetScene() {
    S.users.forEach((u) => { u.gen++; cancelAnim(u); });
    S.users.clear(); S.slots = []; S.N = 0; S.first = true; S.theme = null; S.animSelf = false; S.cur = new Map();
    const f = floorEl(); if (f) f.replaceChildren();
}

function applyTheme(key) {
    if (S.theme === key) return;
    const t = THEMES[key], sc = document.getElementById('scene'), dc = document.getElementById('scene-decor');
    ['wall', 'floor', 'desk', 'front', 'chair', 'glow', 'label'].forEach((k) => sc.style.setProperty('--' + k, t[k]));
    dc.innerHTML = decorSVG(key) + '<div class="door" id="door"><i></i></div>';
    dc.classList.remove('fade'); void dc.offsetWidth; dc.classList.add('fade');
    S.theme = key;
}
let doorTimer = null;
function pulseDoor(ms) {
    const d = document.getElementById('door'); if (!d) return;
    d.classList.add('open'); clearTimeout(doorTimer);
    doorTimer = setTimeout(() => { const x = document.getElementById('door'); if (x) x.classList.remove('open'); }, ms);
}

function chairEl(s) {
    const g = GEO[s.row], c = document.createElement('div');
    c.className = 'chair'; c.style.left = s.x + '%'; c.style.top = g.y + '%'; c.style.zIndex = g.chairZ;
    c.innerHTML = CHAIR_SVG[s.row]; return c;
}
function tagEl(s) {
    const g = GEO[s.row], t = document.createElement('div');
    t.className = 'tag'; t.style.left = s.x + '%'; t.style.top = g.tagY + '%'; t.style.setProperty('--tw', String(s.sp));
    const dot = document.createElement('i'); dot.className = 'dot';
    const nm = document.createElement('b'); nm.className = 'nm';
    const tm = document.createElement('span'); tm.className = 'tm';
    const rl = document.createElement('span'); rl.className = 'rl';
    t.append(dot, nm, tm, rl); return t;
}
function place(w, x, y, z) { w.style.left = x + '%'; w.style.top = y + '%'; if (z != null) w.style.zIndex = z; }
function spriteHTML(av, row) { return standSVG(av) + sitSVG(av, row === 'front'); }

function buildLayout(N) {
    const f = floorEl();
    S.users.forEach((u, id) => { if (u.state !== 'seated') { u.gen++; cancelAnim(u); u.walker.remove(); S.users.delete(id); } });
    const keep = [...S.users.values()].sort((a, b) => a.order - b.order);
    S.slots.forEach((s) => { s.chair.remove(); s.tag.remove(); });
    if (!f.querySelector('.table')) f.insertAdjacentHTML('afterbegin', TABLE_HTML);
    const nb = Math.ceil(N / 2), nf = Math.floor(N / 2), list = [];
    const spb = Math.min(15, 68 / nb), spf = nf ? Math.min(15, 68 / nf) : 15;
    for (let i = 0; i < nb; i++) list.push({ row: 'back', x: 50 + (i - (nb - 1) / 2) * spb, sp: spb, uid: null });
    for (let i = 0; i < nf; i++) list.push({ row: 'front', x: 50 + (i - (nf - 1) / 2) * spf, sp: spf, uid: null });
    list.sort((a, b) => Math.abs(a.x - 50) - Math.abs(b.x - 50) || (a.row === 'back' ? -1 : 1));
    list.forEach((s) => { s.chair = chairEl(s); s.tag = tagEl(s); f.append(s.chair, s.tag); });
    f.style.setProperty('--sp', String(spb));
    S.slots = list; S.N = N;
    keep.forEach((u, i) => {
        const s = list[i], g = GEO[s.row]; u.slot = i; s.uid = u.uid;
        u.walker.innerHTML = spriteHTML(u.av, s.row); u.walker.classList.add('pose-sit');
        place(u.walker, s.x, g.y, g.seatZ); s.tag.classList.add('on'); applyLive(u, S.cur.get(u.uid));
    });
}

function newUser(p, idx) {
    const s = S.slots[idx], w = document.createElement('div');
    const u = { uid: p.user_id, slot: idx, state: 'joining', gen: 0, order: ++S.order, av: p.avatar, sig: sigOf(p.avatar), walker: w, anim: null };
    w.className = 'walker'; w.innerHTML = spriteHTML(p.avatar, s.row);
    s.uid = u.uid; S.users.set(u.uid, u); floorEl().append(w); return u;
}
function seatNow(u, p) {
    const s = S.slots[u.slot], g = GEO[s.row], w = u.walker;
    w.classList.add('pose-sit'); place(w, s.x, g.y, g.seatZ); s.chair.style.top = g.y + '%';
    u.state = 'seated'; s.tag.classList.add('on'); applyLive(u, p);
}
function applyLive(u, p) {
    if (!p || u.state !== 'seated') return;
    const s = S.slots[u.slot], w = u.walker; if (!s) return;
    const off = S.online.size > 0 && !S.online.has(p.user_id);
    const state = off ? 'reconnecting' : (p.status === 'break' ? 'break' : 'studying');
    w.classList.toggle('away', off); w.classList.toggle('break', state === 'break');
    const sig = sigOf(p.avatar);
    if (sig !== u.sig) { u.sig = sig; u.av = p.avatar; w.innerHTML = spriteHTML(p.avatar, s.row); }
    const t = s.tag;
    t.querySelector('.dot').className = 'dot ' + state;
    t.querySelector('.nm').textContent = p.display_name + (S.room && p.user_id === S.room.owner_id ? ' ★' : '');
    t.querySelector('.tm').dataset.pt = p.user_id;
    t.querySelector('.rl').textContent = roleOf(p.avatar);
}

async function walkPath(u, w, pts, alive, minDur) {
    w.classList.add('walking');
    const f = floorEl();
    for (let i = 1; i < pts.length; i++) {
        if (!alive()) return false;
        const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
        const W = f.clientWidth, H = f.clientHeight, speed = Math.min(260, Math.max(110, W * 0.2));
        const len = Math.hypot((x2 - x1) * W / 100, (y2 - y1) * H / 100);
        const dur = Math.max(minDur || 0, 80, len / speed * 1000);
        const a = w.animate([{ left: x1 + '%', top: y1 + '%' }, { left: x2 + '%', top: y2 + '%' }],
            { duration: dur, easing: 'linear', fill: 'forwards' });
        u.anim = a;
        try { await a.finished; } catch (e) { return false; }
        w.style.left = x2 + '%'; w.style.top = y2 + '%'; a.cancel(); u.anim = null;
    }
    w.classList.remove('walking');
    return alive();
}
const hop = (w) => w.animate(
    [{ transform: 'translate(-50%,-100%) translateY(-6px)' }, { transform: 'translate(-50%,-100%)' }],
    { duration: 240, easing: 'steps(3,end)' }).finished.catch(() => { });

async function startJoin(u) {
    const my = ++u.gen, alive = () => u.gen === my && S.users.get(u.uid) === u;
    const s = S.slots[u.slot], g = GEO[s.row], w = u.walker;
    u.state = 'joining'; s.tag.classList.remove('on'); w.classList.remove('pose-sit', 'away', 'break');
    place(w, DOOR_X, 0, g.walkZ);
    pulseDoor(1600); await sleep(380); if (!alive()) return;
    if (!(await walkPath(u, w, [[DOOR_X, 0], [DOOR_X, g.stand], [s.x, g.stand]], alive))) return;
    await sleep(200); if (!alive()) return;
    s.chair.style.top = (g.y + g.out) + '%';
    if (!(await walkPath(u, w, [[s.x, g.stand], [s.x, g.back]], alive, 450))) return;
    await sleep(150); if (!alive()) return;
    if (!(await walkPath(u, w, [[s.x, g.back], [s.x, g.y + g.out]], alive, 350))) return;
    w.classList.add('pose-sit'); w.style.zIndex = g.seatZ;
    await hop(w); if (!alive()) return;
    w.style.transition = 'top .5s ease'; s.chair.style.top = g.y + '%'; w.style.top = g.y + '%';
    await sleep(540); if (!alive()) return;
    w.style.transition = ''; u.state = 'seated'; s.tag.classList.add('on'); applyLive(u, S.cur.get(u.uid));
}

async function startLeave(u) {
    if (u.state === 'joining') {
        u.gen++; cancelAnim(u); const s0 = S.slots[u.slot];
        if (s0) { s0.chair.style.top = GEO[s0.row].y + '%'; s0.uid = null; }
        u.walker.remove(); S.users.delete(u.uid); return;
    }
    const my = ++u.gen, alive = () => u.gen === my && S.users.get(u.uid) === u;
    const s = S.slots[u.slot];
    if (!s) { u.walker.remove(); S.users.delete(u.uid); return; }
    const g = GEO[s.row], w = u.walker;
    u.state = 'leaving'; s.tag.classList.remove('on');
    w.classList.remove('away', 'break', 'pose-sit'); w.style.transition = '';
    place(w, s.x, g.y, g.walkZ);
    await hop(w); if (!alive()) return;
    s.chair.style.top = (g.y + g.out) + '%';
    if (!(await walkPath(u, w, [[s.x, g.y], [s.x, g.back]], alive, 450))) return;
    await sleep(120); if (!alive()) return;
    if (!(await walkPath(u, w, [[s.x, g.back], [DOOR_X, g.back]], alive))) return;
    pulseDoor(1800);
    if (!(await walkPath(u, w, [[DOOR_X, g.back], [DOOR_X, -8]], alive))) return;
    w.remove(); s.chair.style.top = g.y + '%';
    S.users.delete(u.uid); s.uid = null;
    if (S.cur.has(u.uid)) renderScene(S.room, [...S.cur.values()], S.online, S.meId);
}

function renderScene(room, people, online, meId) {
    S.online = online; S.room = room; S.meId = meId;
    S.cur = new Map(people.map((p) => [p.user_id, p]));
    applyTheme(THEMES[room.theme] ? room.theme : 'cozy_library');
    if (S.N !== room.max_participants) buildLayout(room.max_participants);
    S.users.forEach((u) => { if (!S.cur.has(u.uid) && u.state !== 'leaving') startLeave(u).catch(() => { }); });
    people.forEach((p) => {
        const u = S.users.get(p.user_id);
        if (u) { applyLive(u, p); return; }
        const idx = S.slots.findIndex((s) => !s.uid); if (idx < 0) return;
        const nu = newUser(p, idx);
        if (S.first && !(S.animSelf && p.user_id === meId)) seatNow(nu, p);
        else startJoin(nu).catch(() => { });
    });
    S.first = false; S.animSelf = false;
}