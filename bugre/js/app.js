// Interface do configurador.
import { CATALOG, CIRCUITS, DEFAULTS, FIELDS, PRESETS, TURNS, describe, fromLink, sanitize, slug, summary, toLink, wired } from './catalog.js';
import { Viewer } from './viewer.js';

const $ = id => document.getElementById(id), KEY = 'bugre-config';
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const save = () => { if (shared) return; try { localStorage.setItem(KEY, JSON.stringify(config)); } catch { /* navegação privada: segue sem salvar */ } };

const hot = window.claude?.hot;
// Projeto aberto por link: não mexe no carro salvo neste navegador; o que a pessoa mudar fica só no endereço da página
const shared = fromLink(location.hash);
// O endereço acompanha o que a pessoa muda; o link como chegou fica guardado nesta aba, e é para ele que "Voltar ao original" volta, mesmo depois de recarregar
const origin = shared && (fromLink(window.history.state?.from) ? window.history.state.from : location.hash), arrived = origin && fromLink(origin);
const asArrived = arrived && toLink(arrived.config, { power: wired(arrived.power, arrived.config), open: arrived.open });
let config = hot?.data?.config ? sanitize(hot.data.config) : shared?.config ?? sanitize(load()), tab = CATALOG[0].id, history = [], viewer; const thumbs = {};
hot?.snapshot?.(() => ({ config }));

function set(change, remember = true) {
  const next = sanitize({ ...config, ...change });
  if (JSON.stringify(next) === JSON.stringify(config)) return;
  if (remember) history = [...history.slice(-49), config];
  config = next; viewer?.apply(config); viewer?.lights(wired(power, config)); save(); sync();
}

// Elétrica: o que está ligado vale só para a visita, não entra na configuração salva
const ALL = { noite: true, farol: true, drl: true, farolete: true, milha: true, tras: true, painel: true }; let power = {};
function setPower(next) { power = next; viewer?.lights(wired(power, config)); sync(); }

/** Endereço que abre este carro do jeito que está na tela. */
const link = cam => location.origin + location.pathname + toLink(config, { cam, power: wired(power, config), open: ['lid', 'bonnet', 'bare'].filter(isOpen) });
/** Carro vindo de link abre na posição em que foi salvo; sem posição guardada, inteiro na tela. */
const frame = from => from?.cam ? viewer?.place(from.cam) : viewer?.go(from?.open.includes('lid') ? 'tras34' : 'frente34');
let keeping; const setUrl = url => { try { window.history.replaceState({ from: origin }, '', url); } catch { /* endereço preso: segue sem atualizar */ } };

/** Atualiza só o estado marcado, para não perder o foco de quem usa teclado. */
function sync() {
  document.querySelectorAll('#panel [data-f]').forEach(b => {
    const v = config[b.dataset.f];
    if (b.type === 'color') b.value = /^#/.test(v) ? v : config.paint;
    else if (b.type === 'range') { b.value = v; b.setAttribute('aria-valuetext', describe(FIELDS.find(f => f.id === b.dataset.f), v)); }
    else if (b.type === 'text') { if (b !== document.activeElement) b.value = v; }
    else b.setAttribute('aria-pressed', b.dataset.v === v);
    if (b.dataset.v === 'igual' || b.dataset.v === 'corpo') b.style.setProperty('--c', b.dataset.f === 'seatIn' ? config.seat : config.paint);
  });
  for (const b of document.querySelectorAll('#panel [data-bare]')) { b.setAttribute('aria-pressed', isOpen('bare')); b.querySelector('small').textContent = isOpen('bare') ? 'transparente' : 'normal'; }
  document.querySelectorAll('#panel [data-lid]').forEach(b => { const on = isOpen(b.dataset.lid); b.setAttribute('aria-pressed', on); b.querySelector('small').textContent = on ? 'aberta' : 'fechada'; });
  document.querySelectorAll('#panel [data-when]').forEach(b => { b.hidden = !FIELDS.find(f => f.id === b.dataset.when).when(config); }); // só aparece quando vale para a escolha atual
  document.querySelectorAll('#panel [data-now]').forEach(s => { const f = CATALOG.flatMap(c => c.fields).find(x => x.id === s.dataset.now); s.textContent = describe(f, config[f.id]); });
  document.querySelectorAll('#panel [data-preset]').forEach(b => b.setAttribute('aria-pressed', JSON.stringify(sanitize({ ...PRESETS[b.dataset.preset].set, plate: config.plate })) === JSON.stringify(config)));
  document.querySelectorAll('#panel [data-p]').forEach(b => {
    const [id, , note, has, missing] = CIRCUITS.flatMap(g => g.items).find(i => i[0] === b.dataset.p) ?? [], ok = !has || has(config);
    b.setAttribute('aria-pressed', b.dataset.turn ? power.pisca === b.dataset.turn : ok && !!power[b.dataset.p]); b.disabled = !ok; const s = b.querySelector('small'); if (id && s) s.textContent = ok ? note : missing;
  });
  if (shared) { clearTimeout(keeping); keeping = setTimeout(() => setUrl(link()), 400); }
  $('lights').setAttribute('aria-pressed', !!power.noite);
  $('undo').disabled = !history.length; $('reset').disabled = arrived ? link().endsWith(asArrived) : JSON.stringify(config) === JSON.stringify(DEFAULTS) && !Object.values(power).some(Boolean);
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
    return el('fieldset', {}, el('label', { className: 'name', htmlFor: input.id }, f.label + ': ', now), input, el('div', { className: 'ends' }, ...f.ends.map(t => el('small', {}, t))), ...(f.hint ? [el('p', { className: 'hint' }, f.hint)] : []));
  }
  const box = el('div', { className: f.type === 'color' ? 'swatches' : 'grid' });
  for (const o of f.options) {
    const b = el('button', { type: 'button' }); b.dataset.f = f.id; b.dataset.v = o.v; b.onclick = () => { set({ [f.id]: o.v }); if (f.id === 'susp') bare(true); if (f.see && o.v !== 'sem' && viewer?.viewName !== f.see) viewer?.go(f.see); }; // a suspensão só se vê com a carroceria transparente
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

/** Painel elétrico: um interruptor por circuito. Ao ligar, a câmera vai para onde a luz aparece. */
function electrics() {
  const sw = (id, name, note, view, turn) => {
    const b = el('button', { type: 'button', className: 'opt' }, el('span', { textContent: name })); b.dataset.p = id; if (turn) b.dataset.turn = turn; if (note !== undefined) b.append(el('small'));
    b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; setPower({ ...power, [id]: turn ? (on ? turn : '') : on }); if (on && view && viewer?.viewName !== view) viewer?.go(view); };
    return b;
  };
  const box = (label, ...kids) => el('fieldset', {}, el('legend', {}, label), el('div', { className: 'grid' }, ...kids));
  const all = el('button', { type: 'button', className: 'opt', textContent: 'Ligar tudo' }), none = el('button', { type: 'button', className: 'opt', textContent: 'Desligar tudo' });
  all.onclick = () => setPower({ ...power, ...ALL }); none.onclick = () => setPower({});
  return [box('Geral', sw('noite', 'Ambiente noturno'), all, none), ...CIRCUITS.map(g => box(g.label, ...g.items.map(([id, name, note, has]) => sw(id, name, has || note ? note : undefined, g.view)))), box('Pisca, na frente e atrás', ...TURNS.map(([v, name]) => sw('pisca', name, undefined, '', v)))];
}

/** As duas tampas, também na aba Motor. */
function lids() {
  return el('fieldset', {}, el('legend', {}, 'Tampas e carroceria'), el('div', { className: 'grid' }, ...[['lid', 'Tampa do motor'], ['bonnet', 'Tampa do tanque']].map(([id, name]) => { const b = el('button', { type: 'button', className: 'opt' }, el('span', { textContent: name }), el('small')); b.dataset.lid = id; b.onclick = () => lid(!isOpen(id), id); return b; })));
}

function show(id, focus) {
  tab = id; const cat = CATALOG.find(c => c.id === id), panel = $('panel'); panel.replaceChildren();
  for (const b of $('tabs').children) { const on = b.dataset.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; if (on) { b.scrollIntoView({ block: 'nearest', inline: 'center' }); if (focus) b.focus(); } }
  if (id === CATALOG[0].id) {
    const box = el('div', { className: 'grid' });
    PRESETS.forEach((p, i) => { const b = el('button', { type: 'button', className: 'opt', textContent: p.name }); b.dataset.preset = i; b.onclick = () => set({ ...DEFAULTS, ...p.set, plate: config.plate }); box.append(b); });
    panel.append(el('fieldset', {}, el('legend', {}, 'Ponto de partida'), box));
  }
  if (id === 'motor') { const box = lids(), b = el('button', { type: 'button', className: 'opt' }, el('span', { textContent: 'Carroceria' }), el('small')); b.dataset.bare = ''; b.onclick = () => bare(!isOpen('bare')); box.querySelector('.grid').append(b); panel.append(box); }
  panel.append(...(id === 'eletrica' ? electrics() : cat.fields.map(f => { const box = field(f); if (f.when) box.dataset.when = f.id; return box; }))); panel.scrollTop = 0; panel.setAttribute('aria-labelledby', 'tab-' + id); sync();
}

for (const c of CATALOG) {
  const b = el('button', { type: 'button', id: 'tab-' + c.id, textContent: c.label, role: 'tab' }); b.dataset.id = c.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', 'panel');
  b.onclick = () => { show(c.id); viewer?.go(c.view); if (c.id === 'motor') lid(true); }; $('tabs').append(b);
}
$('tabs').onkeydown = e => {
  const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
  const i = (CATALOG.findIndex(c => c.id === tab) + d + CATALOG.length) % CATALOG.length; show(CATALOG[i].id, true); viewer?.go(CATALOG[i].view); if (CATALOG[i].id === 'motor') lid(true);
};
const toggle = (id, f) => { $(id).onclick = () => { const on = $(id).getAttribute('aria-pressed') !== 'true'; $(id).setAttribute('aria-pressed', on); f(on); }; };
$('lights').onclick = () => setPower(power.noite ? {} : { ...power, ...ALL }); toggle('spin', on => viewer?.spin(on));
$('home').onclick = () => viewer?.go(config.rack === 'bicicleta' ? 'bagagem' : 'frente34');
// Tampas: cada botão abre e fecha a sua; a aba Motor abre a do motor sozinha para mostrar a escolha
const isOpen = id => $(id).getAttribute('aria-pressed') === 'true';
const lid = (on, id = 'lid') => { if (isOpen(id) === on) return; const b = $(id); b.setAttribute('aria-pressed', on); b.textContent = (on ? 'Fechar ' : 'Abrir ') + (id === 'lid' ? 'motor' : 'tanque'); viewer?.lid(on, config, id); sync(); };
for (const id of ['lid', 'bonnet']) $(id).onclick = () => lid(!isOpen(id), id);
// Carroceria transparente, para ver a mecânica
const bare = on => { if (isOpen('bare') === on) return; const b = $('bare'); b.setAttribute('aria-pressed', on); b.textContent = on ? 'Ver carroceria' : 'Ver mecânica'; viewer?.bare(on, config); sync(); };
$('bare').onclick = () => bare(!isOpen('bare'));
const AIR = 'Estimativa por carros parecidos, com erro de uns 15%. Não é medição.';
const num = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const drag = () => { const f = viewer?.wind.figures(config); $('drag').hidden = !f; if (f) { $('cx').textContent = num(f.cx, 2); $('area').textContent = num(f.area, 2) + ' m²'; $('force').textContent = `${num(f.force)} N (${num(f.force / 9.81)} kgf)`; $('power').textContent = num(f.power, f.power < 10 ? 1 : 0) + ' cv'; } };
toggle('wind', on => {
  $('tunnel').hidden = !on;
  viewer?.tunnel(on, config, k => { $('windmsg').textContent = k === null ? 'Não deu para calcular o ar neste navegador.' : k < 1 ? `Calculando o ar em volta do carro… ${Math.round(k * 100)}%` : AIR; drag(); });
});
$('speed').oninput = () => { const v = $('speed').value; $('kmh').textContent = v + ' km/h'; if (viewer) viewer.wind.speed = +v; drag(); };
$('undo').onclick = () => { config = history.pop() ?? config; viewer?.apply(config); viewer?.lights(wired(power, config)); save(); sync(); };
$('reset').onclick = () => {
  set(arrived ? arrived.config : DEFAULTS); say(`Carro como ${arrived ? 'chegou no link' : 'no primeiro acesso'}. Use Desfazer para voltar atrás.`);
  setPower(arrived ? arrived.power : {}); if ($('spin').getAttribute('aria-pressed') === 'true') $('spin').click(); if ($('wind').getAttribute('aria-pressed') === 'true') $('wind').click(); for (const id of ['lid', 'bonnet']) lid(!!arrived?.open.includes(id), id); bare(!!arrived?.open.includes('bare'));
  frame(arrived);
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

// Link curto: o servidor guarda o projeto com o nome escolhido (projeto.php) e nunca troca um nome já usado
const short = name => location.host.replace(/^www\./, '') + location.pathname.replace(/[^/]*$/, '') + name;
const showName = () => { const n = slug($('linkname').value); $('linkshow').textContent = n ? short(n) : 'De 3 a 40 letras e números.'; $('linkmake').disabled = n.length < 3; };
const ready = (url, note) => { $('linkform').hidden = true; $('linkdone').hidden = false; $('linkurl').value = url; $('linksend').hidden = !navigator.share; $('linkurl').select(); $('linkurl').scrollLeft = 0; return copyLink(note); };
$('share').onclick = () => { $('linkform').hidden = false; $('linkdone').hidden = true; $('linkmsg').textContent = ''; showName(); $('linkbox').showModal(); $('linkname').focus(); };
$('linkname').oninput = () => { $('linkmsg').textContent = ''; showName(); };
$('linkform').onsubmit = async e => {
  e.preventDefault(); const nome = slug($('linkname').value), long = link(viewer?.pose()); if (nome.length < 3 || $('linkmake').disabled) return;
  $('linkmake').disabled = true; $('linkmsg').textContent = 'Criando o link…'; let r = {}, ok = false;
  try { const a = await fetch('projeto.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome, projeto: long.split('#')[1] }), signal: AbortSignal.timeout?.(15000) }); ok = a.ok; r = await a.json(); ok &&= r.nome === nome; } catch { ok = false; }
  showName(); if (!$('linkbox').open) return;
  if (ok) return ready(location.protocol + '//' + short(nome), '');
  if (r.erro === 'usado') { if (r.livre) $('linkname').value = r.livre; showName(); $('linkname').focus(); $('linkmsg').textContent = `O nome ${nome} já está em uso.` + (r.livre ? ' Troque o nome ou aceite a sugestão acima.' : ' Escolha outro.'); return; }
  if (r.erro === 'nome') { $('linkmsg').textContent = 'Este nome não serve. Use letras e números.'; return; }
  await ready(long, (r.erro === 'limite' ? 'O limite de links curtos por hoje acabou.' : 'Não deu para criar o link curto agora.') + ' Este, comprido, abre o mesmo carro. ');
};
const copyLink = async note => { try { await navigator.clipboard.writeText($('linkurl').value); $('linkmsg').textContent = note + 'Link copiado. É só colar na conversa.'; } catch { $('linkurl').select(); $('linkmsg').textContent = note + 'Link pronto. Se o botão Copiar não funcionar, selecione o endereço acima e copie.'; } };
$('linkcopy').onclick = () => copyLink(''); for (const b of document.querySelectorAll('.linkclose')) b.onclick = () => $('linkbox').close();
$('linksend').onclick = () => navigator.share({ title: 'Meu Bugre M150', url: $('linkurl').value }).catch(() => {}); // a pessoa pode desistir de enviar
$('linkbox').onclick = e => { if (e.target === $('linkbox')) $('linkbox').close(); };
$('guest').hidden = !shared; $('mine').onclick = () => { clearTimeout(keeping); location.assign(location.pathname); };
window.addEventListener('hashchange', () => { if (fromLink(location.hash)) location.reload(); }); // outro link colado na mesma aba

// A fonte da placa precisa estar pronta antes de desenhar a textura
await Promise.race([document.fonts?.load('700 40px "Barlow Condensed"').catch(() => {}), new Promise(r => setTimeout(r, 1500))]);
try {
  viewer = new Viewer($('view')); viewer.apply(config); await viewer.start(k => { $('loading').textContent = `Montando o carro… ${Math.round(k * 100)}%`; }); $('loading').remove();
  $('view').addEventListener('pointerdown', () => { viewer.touched = true; });
} catch (e) {
  console.error(e); $('loading').textContent = 'Este navegador não conseguiu abrir o 3D. Tente ativar a aceleração gráfica (WebGL) ou usar outro navegador.';
}
if (shared && !hot?.data?.config) { power = shared.power; viewer?.lights(wired(power, config)); for (const id of shared.open) id === 'bare' ? bare(true) : lid(true, id); frame(shared); }
show(tab);
