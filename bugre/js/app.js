// Interface do configurador.
import { CATALOG, DEFAULTS, FIELDS, PRESETS, describe, sanitize, summary } from './catalog.js';
import { Viewer } from './viewer.js';

const $ = id => document.getElementById(id), KEY = 'bugre-config';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(config)); } catch { /* navegação privada: segue sem salvar */ } };

const hot = window.claude?.hot;
let config = sanitize(hot?.data?.config ?? load()), tab = CATALOG[0].id, history = [], viewer; const thumbs = {};
hot?.snapshot?.(() => ({ config }));

function set(change, remember = true) {
  const next = sanitize({ ...config, ...change });
  if (JSON.stringify(next) === JSON.stringify(config)) return;
  if (remember) history = [...history.slice(-49), config];
  config = next; viewer?.apply(config); save(); sync();
}

/** Atualiza só o estado marcado, para não perder o foco de quem usa teclado. */
function sync() {
  document.querySelectorAll('#panel [data-f]').forEach(b => {
    const v = config[b.dataset.f];
    if (b.type === 'color') b.value = /^#/.test(v) ? v : config.paint;
    else if (b.type === 'range') { b.value = v; b.setAttribute('aria-valuetext', describe(FIELDS.find(f => f.id === b.dataset.f), v)); }
    else if (b.type === 'text') { if (b !== document.activeElement) b.value = v; }
    else b.setAttribute('aria-pressed', b.dataset.v === v);
    if (b.dataset.v === 'igual' || b.dataset.v === 'corpo') b.style.setProperty('--c', config.paint);
  });
  document.querySelectorAll('#panel [data-now]').forEach(s => { const f = CATALOG.flatMap(c => c.fields).find(x => x.id === s.dataset.now); s.textContent = describe(f, config[f.id]); });
  document.querySelectorAll('#panel [data-preset]').forEach(b => b.setAttribute('aria-pressed', JSON.stringify(sanitize({ ...PRESETS[b.dataset.preset].set, plate: config.plate })) === JSON.stringify(config)));
  $('undo').disabled = !history.length; $('reset').disabled = JSON.stringify(config) === JSON.stringify(DEFAULTS);
}

function field(f) {
  if (f.type === 'text') {
    const input = el('input', { type: 'text', id: 'f-' + f.id, maxLength: f.max, autocomplete: 'off', value: config[f.id] });
    input.dataset.f = f.id; let before;
    input.onfocus = () => { before = config; };
    input.oninput = () => set({ [f.id]: input.value }, false);
    input.onblur = () => { if (before && before[f.id] !== config[f.id]) history = [...history.slice(-49), before]; before = null; sync(); };
    const label = el('label', { className: 'name', htmlFor: input.id }, f.label);
    return el('fieldset', {}, label, input);
  }
  if (f.type === 'range') {
    const input = el('input', { type: 'range', id: 'f-' + f.id, min: f.min, max: f.max, step: f.step, value: config[f.id] }), now = el('span'); let before;
    input.dataset.f = f.id; now.dataset.now = f.id;
    input.oninput = () => { before ??= config; set({ [f.id]: input.value }, false); };
    input.onchange = () => { if (before && before[f.id] !== config[f.id]) history = [...history.slice(-49), before]; before = null; sync(); };
    return el('fieldset', {}, el('label', { className: 'name', htmlFor: input.id }, f.label + ': ', now), input, el('div', { className: 'ends' }, ...f.ends.map(t => el('small', {}, t))));
  }
  const box = el('div', { className: f.type === 'color' ? 'swatches' : 'grid' });
  for (const o of f.options) {
    const b = el('button', { type: 'button' }); b.dataset.f = f.id; b.dataset.v = o.v; b.onclick = () => set({ [f.id]: o.v });
    if (f.type === 'color') {
      b.className = /^#/.test(o.v) ? 'sw' : 'sw same'; b.title = o.name; b.ariaLabel = o.name; b.style.setProperty('--c', /^#/.test(o.v) ? o.v : config.paint);
    } else {
      b.className = 'opt';
      if (f.thumb && viewer) b.append(el('img', { alt: '', src: thumbs[f.part + o.v] ??= viewer.thumb(f.part, o.v) }));
      b.append(el('span', { textContent: o.name })); if (o.note) b.append(el('small', { textContent: o.note }));
    }
    box.append(b);
  }
  const now = el('span'); now.dataset.now = f.id;
  const legend = el('legend', {}, f.label); if (f.type === 'color') legend.append(': ', now);
  if (f.type === 'color') {
    const c = el('input', { type: 'color', id: 'c-' + f.id }); c.dataset.f = f.id; let before;
    c.oninput = () => { before ??= config; set({ [f.id]: c.value }, false); };
    c.onchange = () => { if (before) { history = [...history.slice(-49), before]; before = null; sync(); } };
    box.append(el('label', { className: 'custom' }, c, 'Outra cor'));
  }
  return el('fieldset', {}, legend, box);
}

function show(id, focus) {
  tab = id; const cat = CATALOG.find(c => c.id === id), panel = $('panel'); panel.replaceChildren();
  for (const b of $('tabs').children) { const on = b.dataset.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { b.scrollIntoView({ block: 'nearest', inline: 'center' }); if (focus) b.focus(); } }
  if (id === CATALOG[0].id) {
    const box = el('div', { className: 'grid' });
    PRESETS.forEach((p, i) => { const b = el('button', { type: 'button', className: 'opt', textContent: p.name }); b.dataset.preset = i; b.onclick = () => set({ ...DEFAULTS, ...p.set, plate: config.plate }); box.append(b); });
    panel.append(el('fieldset', {}, el('legend', {}, 'Ponto de partida'), box));
  }
  panel.append(...cat.fields.map(field)); panel.scrollTop = 0; panel.setAttribute('aria-labelledby', 'tab-' + id); sync();
}

for (const c of CATALOG) {
  const b = el('button', { type: 'button', id: 'tab-' + c.id, textContent: c.label, role: 'tab' }); b.dataset.id = c.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel');
  b.onclick = () => { show(c.id); viewer?.go(c.view); }; $('tabs').append(b);
}
$('tabs').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
  const i = (CATALOG.findIndex(c => c.id === tab) + d + CATALOG.length) % CATALOG.length; show(CATALOG[i].id, true); viewer?.go(CATALOG[i].view);
};
const toggle = (id, f) => { $(id).onclick = () => { const on = $(id).getAttribute('aria-pressed') !== 'true'; $(id).setAttribute('aria-pressed', on); f(on); }; };
toggle('lights', on => viewer?.lights(on)); toggle('spin', on => viewer?.spin(on));
$('home').onclick = () => viewer?.go(config.rack === 'bicicleta' ? 'bagagem' : 'frente34');
$('undo').onclick = () => { config = history.pop() ?? config; viewer?.apply(config); save(); sync(); };
$('reset').onclick = () => {
  set(DEFAULTS); say('Carro como no primeiro acesso. Use Desfazer para voltar atrás.');
  for (const id of ['lights', 'spin']) if ($(id).getAttribute('aria-pressed') === 'true') $(id).click();
  viewer?.go('frente34');
};
$('photo').onclick = async () => {
  const b = $('photo'); if (!viewer || b.disabled) return; b.disabled = true; say('Preparando a imagem…');
  try {
    const url = URL.createObjectURL(await viewer.photo(matchMedia('(max-width: 820px)').matches ? 1800 : 2400));
    const a = el('a', { href: url, download: 'meu-bugre.jpg' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); say('Imagem salva: meu-bugre.jpg');
  } catch (e) { console.error(e); say('Não deu para salvar a imagem.'); }
  b.disabled = false;
};
let timer; const say = t => { $('msg').textContent = t; clearTimeout(timer); timer = setTimeout(() => { $('msg').textContent = ''; }, 4000); };
$('copy').onclick = async () => { try { await navigator.clipboard.writeText(summary(config)); say('Ficha copiada.'); } catch { say('O navegador não deixou copiar.'); } };

// A fonte da placa precisa estar pronta antes de desenhar a textura
await Promise.race([document.fonts?.load('700 40px "Barlow Condensed"').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
try {
  viewer = new Viewer($('view')); viewer.apply(config); $('loading').remove();
  $('view').addEventListener('pointerdown', () => { viewer.touched = true; });
} catch (e) {
  console.error(e); $('loading').textContent = 'Este navegador não conseguiu abrir o 3D. Tente ativar a aceleração gráfica (WebGL) ou usar outro navegador.';
}
show(tab);
