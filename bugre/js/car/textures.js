// Texturas desenhadas em tempo de execução (placa, relógios, couro, lona e borracha).
import * as THREE from 'three';
const canvas = (w, h) => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const wrap = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** Placa de 400 mm de largura e h de altura, em milímetros. */
export function plateTexture(text, h = 130) {
  const H = h * 2, top = H * .223, c = canvas(800, H); if (!c) return null; const g = c.getContext('2d');
  g.fillStyle = '#f5f5f3'; g.fillRect(0, 0, 800, H); g.fillStyle = '#123f94'; g.fillRect(0, 0, 800, top);
  g.fillStyle = '#fff'; g.font = `600 ${Math.round(H * .146)}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRASIL', 400, top * .54);
  g.strokeStyle = '#1b1b1b'; g.lineWidth = 8; g.strokeRect(4, 4, 792, H - 8);
  g.fillStyle = '#161616'; g.font = `700 ${Math.round(H * .646)}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`; g.letterSpacing = '12px'; g.fillText(text, 406, H * .63, 740);
  return wrap(c);
}
/** Plaquinha da traseira: dois paralelogramos em degrau, com M150 em cima e BUGRE embaixo. Contorno, letras e parafusos nas medidas da arte original, 890 por 222. */
export const BADGE = { w: 890, h: 222, edge: [[127, 0], [556, 0], [470, 105], [890, 105], [821, 222], [274, 222], [320, 157], [0, 157]], screws: [[94, 82], [842, 163]] };
/** Nova: chapa preta escovada, com letras e beirada prateadas e lisas. */
export function badgeTexture() {
  const c = canvas(2048, 511); if (!c) return null; const g = c.getContext('2d'), path = p => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); }, fill = p => { path(p); g.fill(); };
  const bar = (x, y, w, h, r = 1) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.fill(); };
  g.scale(2048 / BADGE.w, 511 / BADGE.h); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, BADGE.w, BADGE.h); let s = 11; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(255,255,255,${.015 + .03 * rnd()})`; g.fillRect(rnd() * 940 - 120, rnd() * BADGE.h, 60 + 240 * rnd(), .5); }
  g.strokeStyle = g.fillStyle = '#eef0f4'; g.lineWidth = 7; path(BADGE.edge); g.stroke(); g.translate(-36, -115);
  fill([[133, 263], [238, 136], [267, 136], [255, 199], [345, 136], [374, 136], [269, 263], [241, 263], [322, 168], [228, 235], [238, 171], [162, 263]]); // M
  fill([[366, 153], [401, 134], [363, 202], [344, 202], [379, 152]]); bar(340, 200, 36, 5); // 1
  fill([[422, 136], [478, 136], [471, 149], [420, 148], [411, 168], [407, 168]]); g.beginPath(); g.moveTo(407, 168); g.bezierCurveTo(425, 154, 449, 160, 444, 178); g.bezierCurveTo(439, 200, 410, 212, 389, 203); g.bezierCurveTo(411, 204, 427, 194, 430, 177); g.bezierCurveTo(431, 165, 420, 163, 407, 168); g.fill(); g.beginPath(); g.arc(394, 197, 6, 0, 7); g.fill(); // 5
  g.beginPath(); for (const [a, b] of [[30, 36], [17, 32]]) for (let i = 0; i <= 60; i++) { const t = i * Math.PI / 30; g[i ? 'lineTo' : 'moveTo'](489 + a * Math.cos(t) - .8 * b * Math.sin(t), 170 + b * Math.sin(t)); } g.fill('evenodd'); // 0
  const V = 22, H = 18, T = 236, F = 322, box = (l, r, cut = 7) => { path([[l, T], [r - cut, T], [r, T + cut], [r, F - cut], [r - cut, F], [l + cut, F], [l, F - cut]]); g.fill(); }, hole = (x, y, w, h) => { g.fillStyle = '#0c0d0f'; g.fillRect(x, y, w, h); g.fillStyle = '#eef0f4'; };
  box(378, 459); hole(378 + V, T + H, 81 - 2 * V, 17); hole(378 + V, F - H - 17, 81 - 2 * V, 17); bar(378, F - 12, 12, 12); hole(454, 276, 6, 5); // B
  box(483, 565); hole(483 + V, T - 1, 82 - 2 * V, F - H - T + 1); bar(483, T, V, 12); bar(565 - V, T, V, 12); // U
  box(583, 659); bar(648, T, 11, 12); hole(583 + V, T + H, 76 - 2 * V, F - T - 2 * H); hole(636, T + H, 24, 15); bar(622, 269, 37, 17); // G
  box(682, 759); hole(682 + V, T + H, 77 - 2 * V, 18); hole(682 + V, 290, 60, 34); bar(682, F - 12, V, 12); fill([[716, 288], [740, 288], [753, F], [729, F]]); hole(745, 284, 16, 8); // R
  for (const b of [[774, T, V, F - T], [774, T, 75, H], [774, 270, 71, H], [774, F - H, 75, H]]) bar(...b); return wrap(c); // E
}
const SCALE = { speed: ['0', '20', '40', '60', '80', '100', '120', '140', '160'], fuel: ['R', '½', '1'], amp: ['-30', '0', '30'], oil: ['0', '4', '8'], temp: ['50', '100', '150'], volt: ['8', '12', '16'] };
const NAME = { speed: 'km/h', fuel: 'COMB', amp: 'AMP', oil: 'ÓLEO', temp: '°C', volt: 'VOLT' };
export function dialTexture(kind, style) {
  const c = canvas(256, 256); if (!c) return null; const g = c.getContext('2d');
  const [bg, ink] = { branco: ['#f4f4f0', '#1a1a1a'], preto: ['#141516', '#f1f1ec'], creme: ['#eadfbf', '#3a2a1a'] }[style];
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.translate(128, 128); g.strokeStyle = g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = SCALE[kind], a0 = Math.PI * .75, span = Math.PI * 1.5, sub = kind === 'speed' ? 4 : 5, n = (L.length - 1) * sub;
  for (let i = 0; i <= n; i++) { const a = a0 + span * i / n, big = i % sub === 0; g.lineWidth = big ? 6 : 3; g.beginPath(); g.moveTo(Math.cos(a) * (big ? 94 : 102), Math.sin(a) * (big ? 94 : 102)); g.lineTo(Math.cos(a) * 114, Math.sin(a) * 114); g.stroke(); }
  g.font = `700 ${kind === 'speed' ? 24 : 34}px Arial, sans-serif`; L.forEach((t, i) => { const a = a0 + span * i / (L.length - 1); g.fillText(t, Math.cos(a) * 72, Math.sin(a) * 72); });
  g.font = '700 22px Arial, sans-serif'; g.fillText(NAME[kind], 0, 62);
  g.strokeStyle = '#d2261e'; g.lineWidth = 8; const a = a0 + span * (kind === 'speed' ? 0 : .4); g.beginPath(); g.moveTo(-Math.cos(a) * 18, -Math.sin(a) * 18); g.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); g.stroke();
  g.fillStyle = '#222'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill();
  return wrap(c);
}
/** Escala do toca-fitas e visor do rádio portátil. */
export function screenTexture(kind) {
  const deck = kind === 'deck', c = canvas(deck ? 1024 : 512, deck ? 124 : 410); if (!c) return null; const g = c.getContext('2d'); g.textBaseline = 'middle'; g.textAlign = 'center';
  if (deck) {
    g.fillStyle = '#0b0f0e'; g.fillRect(0, 0, 1024, 124); g.fillStyle = '#8fe3b0'; g.font = '700 34px Arial, sans-serif';
    for (const [y, name, list] of [[36, 'AM', ['53', '60', '70', '90', '120', '160']], [90, 'FM', ['88', '92', '96', '100', '104', '108']]]) { g.fillText(name, 60, y); list.forEach((t, i) => g.fillText(t, 170 + i * 155, y)); }
    g.fillRect(130, 61, 860, 3); for (let i = 0; i <= 50; i++) g.fillRect(150 + i * 16.4, i % 5 ? 57 : 52, 3, i % 5 ? 11 : 21); g.fillStyle = '#ff4a2e'; g.fillRect(606, 6, 7, 112);
  } else {
    g.fillStyle = '#dfe4e2'; g.fillRect(0, 0, 512, 410); g.fillStyle = '#20264a'; g.font = '700 38px Arial, sans-serif'; g.fillText('10:00', 440, 34); g.fillRect(20, 20, 50, 26); g.fillRect(70, 27, 7, 12); g.fillStyle = '#dfe4e2'; g.fillRect(26, 26, 38, 14); g.fillStyle = '#20264a';
    g.fillRect(20, 66, 88, 46); g.fillText('FM', 150, 90); g.fillStyle = '#ffffff'; g.fillText('A', 64, 90); g.fillStyle = '#20264a'; g.font = '700 116px Arial, sans-serif'; g.fillText('146.520', 256, 190);
    for (let i = 0; i < 16; i++) g.fillRect(96 + i * 20, 296 - (i > 8 ? 12 : 4), 14, i > 8 ? 20 : 12); g.font = '400 42px Arial, sans-serif'; g.fillText('VHF', 256, 358);
  }
  return wrap(c);
}
export function speckle() {
  const c = canvas(128, 128); if (!c) return null; const g = c.getContext('2d'), d = g.createImageData(128, 128);
  let s = 7; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; d.data[i] = d.data[i + 1] = d.data[i + 2] = 110 + s % 80; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); return t;
}

const relief = (w, h, f) => { // relevo em cinza que se repete sem emenda
  const c = canvas(w, h); if (!c) return null; const g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * Math.min(1, Math.max(0, f(x, y))); d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
};
const rand = (x, y, k) => { const v = Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
/** Grão de couro: gomos irregulares separados por sulcos finos. */
export function leather() {
  const n = 22, S = 256, q = S / n;
  return relief(S, S, (x, y) => {
    const cx = Math.floor(x / q), cy = Math.floor(y / q); let a = 9, b = 9;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const u = (cx + i + n) % n, v = (cy + j + n) % n, d = Math.hypot(cx + i + .15 + .7 * rand(u, v, 1) - x / q, cy + j + .15 + .7 * rand(u, v, 2) - y / q); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    return .25 + .75 * Math.min(1, (b - a) * 3.2) - a * .18;
  });
}
/** Trama de lona. */
export const weave = () => relief(128, 128, (x, y) => { const p = 8, u = x % p / p - .5, v = y % p / p - .5, over = (Math.floor(x / p) + Math.floor(y / p)) % 2; return .35 + .6 * Math.cos((over ? v : u) * Math.PI) * (.75 + .25 * Math.cos((over ? u : v) * Math.PI)); });
/** Pelo curto de carpete. */
export const pile = () => relief(128, 128, (x, y) => .35 * rand(x, y, 3) + .65 * rand(Math.floor(x / 2), Math.floor(y / 2), 4));
/** Forros do miolo do banco: relevo (bump), cor por cima (map) e o acabamento. rep: repetições a cada 7,5 cm. */
const size = (t, rep) => { if (t) t.repeat.set(rep, rep); return t; }, flat = () => { const c = canvas(4, 4); if (!c) return null; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 4, 4); return new THREE.CanvasTexture(c); };
const holes = k => (x, y) => { const q = 32, odd = Math.floor(y / q) % 2, d = Math.hypot((x + odd * q / 2) % q - q / 2, y % q - q / 2); return 1 - k * (1 - Math.min(1, Math.max(0, (d - 5) / 3))); };
function plaid(base) { // xadrez: faixas do tom oposto e fios vermelhos, cruzados em sarja
  const c = canvas(256, 256); if (!c) return null; const g = c.getContext('2d'), b = new THREE.Color(base), dark = b.getHSL({}).l < .45, other = b.clone().lerp(new THREE.Color(dark ? '#e9e4d8' : '#16181a'), .62), red = new THREE.Color('#b3202a'), rgb = [b, other, red].map(q => { const h = q.getHex(); return [h >> 16, h >> 8 & 255, h & 255]; }), d = g.createImageData(256, 256);
  const band = v => v > 46 && v < 110 || v > 174 && v < 190 ? 1 : v > 224 && v < 232 ? 2 : 0;
  for (let y = 0, i = 0; y < 256; y++) for (let x = 0; x < 256; x++, i += 4) { const p = rgb[(x + y >> 1) % 4 < 2 ? band(x) : band(y)], k = .9 + .1 * ((x + y) % 4 < 2); for (let n = 0; n < 3; n++) d.data[i + n] = p[n] * k; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const LINING = {
  couro: () => ({ bump: leather(), map: flat(), k: 1.6, rough: .52 }),
  tecido: () => ({ bump: size(weave(), 2), map: flat(), k: 2.2, rough: .96 }),
  perfurado: () => ({ bump: size(relief(128, 128, holes(1)), 2.6), map: size(relief(128, 128, holes(.8)), 2.6), k: 2, rough: .56 }),
  veludo: () => ({ bump: size(pile(), 1.4), map: flat(), k: 1.2, rough: 1 }),
}, linings = {};
/** Forro pronto; os que não dependem da cor ficam guardados. */
export const lining = (kind, color) => kind === 'xadrez' ? { bump: (linings.tecido ??= LINING.tecido()).bump, map: size(plaid(color), .75), k: 1.2, rough: .94, own: true } : linings[kind] ??= LINING[kind]();
/** Desenho da banda de rodagem: u ao redor do pneu, v na largura. */
export const TREAD = [.20, .40, .60, .80]; // sulcos que correm em volta do pneu, na largura de 0 a 1
export const tread = () => relief(256, 512, (x, y) => { // um passo do desenho: nervura central, blocos com cortes finos e ombros abertos
  const v = y / 512, u = x / 256, side = Math.abs(v - .5), m = (a, n) => { const k = (a * n) % 1; return Math.abs((k + 1) % 1 - .5) * 2; }; // m: 1 no centro do corte
  for (const g of TREAD) if (Math.abs(v - g) < .024) return .04;
  const bend = u + (v < .5 ? 1 : -1) * side * .9, cut = (a, n, w) => m(a, n) > 1 - w;
  if (side > .32) return cut(u + side * .5, 2, .16) ? .06 : cut(u + side * .5 + .25, 2, .035) ? .25 : .92;
  if (side > .12) return cut(bend, 2, .12) ? .08 : cut(bend + .17, 2, .035) || cut(bend + .33, 2, .035) ? .25 : .92;
  return side > .045 && cut(bend, 4, .07) ? .2 : .92;
});
/** Lateral do pneu: meia volta com letras em relevo, frisos e a faixa serrilhada junto ao ombro. */
export function sidewall(size) {
  const W = 2048, H = 256, c = canvas(W, H); if (!c) return null; const g = c.getContext('2d'), n = v => `rgb(${v},${v},${v})`;
  g.fillStyle = n(150); g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 8) { g.fillStyle = n(x % 16 ? 105 : 195); g.fillRect(x, 14, 8, 34); } // y = 0 é o ombro
  for (const [y, h, v] of [[8, 5, 225], [50, 5, 225], [178, 4, 205], [186, 4, 205], [224, 8, 220]]) { g.fillStyle = n(v); g.fillRect(0, y, W, h); }
  g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = n(250); g.strokeStyle = n(70); g.lineJoin = 'round';
  const put = (t, x, y, px, space = 4) => { g.font = `900 ${px}px "Arial Black", Arial, sans-serif`; g.letterSpacing = space + 'px'; g.lineWidth = px * .1; g.strokeText(t, x, y); g.fillText(t, x, y); };
  put('BUGRE', 420, 116, 88, 22); put(size, 1240, 104, 58, 8); put('RADIAL  TUBELESS', 1240, 154, 24, 6); put('M+S', 1800, 116, 44, 6);
  for (let i = 0; i < 26; i++) { g.fillStyle = n(200); g.fillRect(760 + i * 7, 104, 3, 26); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}

/** Pisos do cenário: um quadrado que se repete, pintado uma vez e guardado. Medida do lado em metros em FLOOR_SIZE. */
export const FLOOR_SIZE = { asfalto: 2, concreto: 3, pedra: 2.4, terra: 3, areia: 3, grama: 2 };
export function floorTexture(kind) {
  const S = 1024, c = canvas(S, S); if (!c) return null; const g = c.getContext('2d'); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const base = { asfalto: '#5d6063', concreto: '#b3b1ab', pedra: '#6f6a63', terra: '#9a7a62', areia: '#dcc59a', grama: '#66774a' }[kind];
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  // Desenha também nas bordas opostas, para a emenda não aparecer
  const near = (a, r) => a < r ? [0, S] : a > S - r ? [0, -S] : [0], tile = (x, y, r, f) => { for (const dx of near(x, r)) for (const dy of near(y, r)) f(x + dx, y + dy); };
  const blot = (n, r0, r1, colors, a) => { for (let i = 0; i < n; i++) { const x = rnd() * S, y = rnd() * S, r = r0 + rnd() * (r1 - r0), col = colors[i % colors.length]; tile(x, y, r, (u, v) => { const k = g.createRadialGradient(u, v, 0, u, v, r); k.addColorStop(0, col + a); k.addColorStop(1, col + '00'); g.fillStyle = k; g.fillRect(u - r, v - r, r * 2, r * 2); }); } };
  const grit = (n, r0, r1, colors) => { for (let i = 0; i < n; i++) { const x = rnd() * S, y = rnd() * S, r = r0 + rnd() * (r1 - r0); g.fillStyle = colors[i % colors.length]; tile(x, y, r, (u, v) => { g.beginPath(); g.ellipse(u, v, r, r * (.6 + rnd() * .4), rnd() * 3, 0, 7); g.fill(); }); } };
  if (kind === 'asfalto') { blot(40, 90, 240, ['#4a4d50', '#73767a'], '30'); grit(26000, .8, 2.6, ['#3f4245', '#808387', '#55585b', '#9a9c9d', '#484b4e']); }
  if (kind === 'concreto') { blot(60, 80, 260, ['#9a9790', '#c9c7c1'], '38'); grit(9000, .5, 1.4, ['#9b9993', '#c4c2bc', '#8c8a85']); g.strokeStyle = '#7d7b76'; g.lineWidth = 5; g.strokeRect(0, 0, S, S); }
  if (kind === 'pedra') { const n = 12, w = S / n, h = w / 2; for (let j = 0; j < n * 2; j++) for (let i = 0; i < n; i++) { const x = i * w + (j % 2) * w / 2, y = j * h, l = 44 + rnd() * 14; for (const dx of [0, -S]) { g.fillStyle = `hsl(30 7% ${l}%)`; g.beginPath(); g.roundRect(x + dx + 3, y + 3, w - 6, h - 6, 8); g.fill(); } } grit(16000, .6, 1.8, ['#5e5a54', '#9a958c', '#7f7a72']); }
  if (kind === 'terra') { blot(70, 60, 240, ['#7d6350', '#b39a84', '#8d7059'], '48'); grit(14000, .7, 2.6, ['#78604d', '#b09a86', '#8f735d', '#c0ac98']); grit(240, 3, 8, ['#8d7358', '#a98d70', '#7b6049']); }
  if (kind === 'areia') { blot(70, 60, 220, ['#c9ae7e', '#eddcb8'], '50'); grit(24000, .5, 1.5, ['#c4a878', '#f0e2c2', '#b59a6c', '#e6d3aa']); }
  if (kind === 'grama') { blot(60, 60, 200, ['#505f3a', '#80905c'], '60'); g.lineCap = 'round'; for (let i = 0; i < 30000; i++) { const x = rnd() * S, y = rnd() * S, a = rnd() * 7, l = 7 + rnd() * 13; g.strokeStyle = ['#52643c', '#748656', '#8a9a68', '#44542f', '#a0aa78'][i % 5]; g.lineWidth = 1 + rnd() * 1.3; tile(x, y, 22, (u, v) => { g.beginPath(); g.moveTo(u, v); g.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); g.stroke(); }); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

/** Lente laranja do farolete dianteiro: ondas deitadas cruzadas por colunas, frisos finos na borda de baixo e, acesa, quatro lâmpadas atrás do relevo. */
export function amberLens() {
  const w = 1024, h = 272; if (!canvas(1, 1)) return null;
  const wave = (u, v) => { // u de ponta a ponta, v de baixo para cima
    if (v < .15) return .45 + .45 * Math.cos(u * 150 * Math.PI);
    const col = u * 15, n = Math.floor(col), x = col - n - .5, row = (v - .15) * 13 + .22 * Math.sin(n * 2.4) + .5 * x * x;
    return .5 + .36 * Math.cos(row * 2 * Math.PI) - .22 * (2 * Math.abs(x)) ** 6;
  };
  const draw = f => { const c = canvas(w, h), g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = f(x / w, 1 - y / h); d.data[i] = p[0]; d.data[i + 1] = p[1]; d.data[i + 2] = p[2]; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; };
  const mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * Math.min(1, Math.max(0, t)));
  const map = wrap(draw((u, v) => { const k = wave(u, v), edge = Math.min(u * 24, (1 - u) * 24, v * 9, (1 - v) * 9, 1); return mix(mix([214, 88, 8], [255, 150, 40], k), [214, 84, 6], (1 - edge) * .8); }));
  const glow = wrap(draw((u, v) => {
    let s = .16; for (const q of [.26, .43, .60, .77]) s += .95 * Math.exp(-(((u - q) / .026) ** 2) - ((v - .42) / .20) ** 2) + .30 * Math.exp(-(((u - q) / .085) ** 2) - ((v - .46) / .42) ** 2);
    s *= .62 + .55 * wave(u, v); return s < .5 ? mix([40, 8, 0], [255, 108, 8], s * 2) : mix([255, 108, 8], [255, 244, 205], (s - .5) * 1.7);
  }));
  const bump = new THREE.CanvasTexture(draw((u, v) => { const k = 255 * Math.min(1, Math.max(0, wave(u, v))); return [k, k, k]; })); bump.anisotropy = 8;
  return { map, glow, bump };
}
