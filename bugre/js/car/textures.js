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
/** Desenho da banda de rodagem: u ao redor do pneu, v na largura. */
export const tread = () => relief(128, 256, (x, y) => {
  const v = y / 256, u = x / 128, m = Math.abs(v - .5) * 2, groove = [.14, .5].some(g => Math.abs(m - g) < .035);
  const slant = (u * 2 + m * .7) % 1, cut = m > .56 ? slant < .13 : m > .2 ? (slant + .4) % 1 < .07 : false;
  return groove || cut ? .05 : .9;
});
