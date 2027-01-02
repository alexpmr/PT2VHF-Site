// Catálogo do configurador. Para criar uma opção nova, acrescente uma linha aqui
// e, se for uma peça, a geometria correspondente em js/car/parts.js.
const paints = [['#f1f3f2', 'Branco'], ['#d9cdb0', 'Areia'], ['#f2b705', 'Amarelo'], ['#e4572e', 'Laranja'], ['#b3202a', 'Vermelho'], ['#1f5fa8', 'Azul'], ['#6fb7c9', 'Azul-claro'], ['#2f6b46', 'Verde'], ['#7d8488', 'Prata'], ['#17191b', 'Preto']];
const color = (id, label, list, part) => ({ id, label, type: 'color', part, options: list.map(([v, name]) => ({ v, name })) });
const pick = (id, label, list, part, thumb) => ({ id, label, type: 'pick', part, thumb, options: list.map(([v, name, note]) => ({ v, name, note })) });

const range = (id, label, min, max, step, unit, ends, zero = 'original', hint) => ({ id, label, type: 'range', min, max, step, unit, ends, zero, hint });

const RIMS = [['13', 'Aro 13'], ['14', 'Aro 14'], ['15', 'Aro 15', 'estimado pelas fotos'], ['16', 'Aro 16'], ['17', 'Aro 17']];
const WIDTHS = [['165', '165 mm'], ['195', '195 mm', 'estimada pelas fotos'], ['225', '225 mm'], ['255', '255 mm']];

// Para-choques, laterais e santantônio são de fibra, parte da carroceria: não entram como opção.
export const CATALOG = [
  { id: 'cores', label: 'Cores', view: 'frente34', fields: [
    color('paint', 'Carroceria', paints),
    pick('finish', 'Acabamento', [['brilho', 'Brilhante'], ['fosco', 'Fosco'], ['metal', 'Metálico']]),
    color('hood', 'Capô', [['igual', 'Igual à carroceria'], ...paints]),
    pick('stripe', 'Faixas', [['sem', 'Sem faixa'], ['dupla', 'Duas centrais'], ['central', 'Uma larga'], ['lateral', 'Laterais']]),
    color('stripeColor', 'Cor das faixas', paints),
  ] },
  { id: 'rodas', label: 'Rodas e pneus', view: 'lado', fields: [
    pick('wheel', 'Modelo', [['original', 'Liga 5 janelas', 'a do carro'], ['fuchs', '5 pétalas'], ['oito', 'Aço 8 raios'], ['fusca', 'Aço com calota'], ['raiada', '12 raios'], ['gaucha', 'Gaúcha', 'offset negativo']], 'wheel', true),
    color('rimColor', 'Cor da roda', [['#c9ccce', 'Alumínio'], ['#eef0ef', 'Branco'], ['#2a2c2e', 'Grafite'], ['#b8924a', 'Dourado'], ['#b3202a', 'Vermelho'], ['#121314', 'Preto']]),
    pick('tyre', 'Pneu', [['cidade', 'Asfalto', 'o do carro'], ['terra', 'Lameiro'], ['branca', 'Faixa branca']]),
    pick('rimF', 'Aro das rodas da frente', RIMS),
    pick('rimR', 'Aro das rodas de trás', RIMS),
    pick('tyreF', 'Largura dos pneus dianteiros', WIDTHS),
    pick('tyreR', 'Largura dos pneus traseiros', WIDTHS),
    pick('susp', 'Suspensão', [['mekatron', 'Mekatron', 'molas reguláveis na frente e atrás'], ['original', 'Original', 'barras de torção']]),
    range('dropF', 'Rebaixamento da frente', 0, 13, .5, 'cm', ['Original', 'Mais baixo']),
    range('dropR', 'Rebaixamento de trás', 0, 13, .5, 'cm', ['Original', 'Mais baixo']),
    range('trackF', 'Distância lateral das rodas da frente', -30, 80, 5, 'mm', ['Para dentro', 'Para fora']),
    range('trackR', 'Distância lateral das rodas de trás', -30, 80, 5, 'mm', ['Para dentro', 'Para fora']),
    range('pokeF', 'Pneu da frente para fora do para-lama', 0, 100, 5, 'mm', ['Sempre coberto', 'Pode sair mais'], 'coberto'),
    range('pokeR', 'Pneu de trás para fora do para-lama', 0, 100, 5, 'mm', ['Sempre coberto', 'Pode sair mais'], 'coberto', 'É o limite: o pneu só aparece para fora se a distância lateral, a largura ou a roda o levarem até lá.'),
  ] },
  { id: 'farois', label: 'Faróis', view: 'frente', fields: [
    pick('head', 'Farol principal', [['led', 'LED com anel', 'o do carro'], ['classico', 'Clássico'], ['amarelo', 'Lente amarela'], ['projetor', 'Projetor duplo'], ['grade', 'Com grade']], 'headlight', true),
    pick('cover', 'Bolha do farol', [['sem', 'Sem bolha', 'como o carro'], ['cromado', 'Com friso cromado'], ['preto', 'Com friso preto']]),
    pick('fog', 'Farol de milha', [['com', 'Ao lado da placa', 'os do carro'], ['sem', 'Sem farol de milha']]),
    pick('aux', 'Farol auxiliar', [['sem', 'Sem auxiliar'], ['milha', 'Par redondo sobre o para-choque'], ['santo', 'Quatro sobre o santantônio'], ['barra', 'Barra de LED']]),
  ] },
  { id: 'lanternas', label: 'Lanternas', view: 'tras34', fields: [
    pick('tail', 'Modelo', [['kombi', 'Kombi deitada', 'a padrão'], ['led', 'LED redonda', 'a do carro das fotos'], ['redonda', 'Redondas', 'âmbar e vermelha'], ['classica', 'Clássica'], ['fume', 'Anel fumê'], ['afterburner', 'Turbina']], 'taillight', true),
    pick('tailFit', 'Montagem', [['saliente', 'Saliente', 'como no carro'], ['embutida', 'Embutida', 'rente à fibra, com uma folga em volta']]),
  ] },
  { id: 'eletrica', label: 'Elétrica', view: 'frente34', fields: [] }, // liga e desliga as luzes: ver CIRCUITS
  { id: 'motor', label: 'Motor', view: 'motor', fields: [
    pick('engine', 'Motor', [['fusca', 'Fusca 1600 a ar', 'o do carro'], ['ej22', 'Subaru EJ22', '2.2, comando simples'], ['ej25', 'Subaru EJ25', '2.5, comando simples'], ['ej20', 'Subaru EJ20', '2.0, comando duplo'], ['ej25d', 'Subaru EJ25 DOHC', '2.5, comando duplo']]),
    { ...pick('turbo', 'Turbo', [['sem', 'Aspirado'], ['com', 'Turbo'], ['intercooler', 'Turbo com intercooler']]), when: c => c.engine !== 'fusca' },
    color('engineColor', 'Pintura do motor', [['#15171a', 'Preto'], ['#a9adae', 'Alumínio'], ['#b3202a', 'Vermelho'], ['#1f5fa8', 'Azul'], ['#e8b411', 'Amarelo'], ['#eef0ef', 'Branco']]),
    { ...color('hoseColor', 'Mangueiras', [['#17181a', 'Preto'], ['#1747c4', 'Azul'], ['#b3202a', 'Vermelho'], ['#6b6f72', 'Cinza']]), when: c => c.engine !== 'fusca' },
  ] },
  { id: 'escapamento', label: 'Escapamento', view: 'escape', fields: [
    pick('pipe', 'Ponteira', [['fina', 'Fina'], ['media', 'Média', 'a do carro'], ['grossa', 'Grossa']]),
    pick('pipeFinish', 'Acabamento da ponteira', [['aco', 'Aço', 'a do carro'], ['preto', 'Preta'], ['cromado', 'Cromada']]),
  ] },
  { id: 'instrumentos', label: 'Instrumentos', view: 'painel', fields: [
    pick('dial', 'Relógios', [['branco', 'Fundo branco', 'os do carro'], ['preto', 'Fundo preto'], ['creme', 'Fundo creme']]),
    color('panel', 'Chapa do painel', [['#eceeed', 'Branca'], ['#1b1d1f', 'Preta'], ['#aeb3b6', 'Alumínio'], ['#6d3d20', 'Madeira'], ['corpo', 'Cor da carroceria']]),
    pick('steering', 'Volante', [['esporte', 'Esportivo preto', 'o do carro'], ['madeira', 'Madeira e cromo'], ['vermelho', 'Preto e vermelho'], ['original', 'Original antigo', 'fino, dois raios'], ['quatro', 'Quatro raios'], ['fundo', 'Cubo fundo', 'raios furados'], ['reto', 'Base reta']]),
    range('steerD', 'Diâmetro do volante', 30, 42, 1, 'cm', ['Menor', 'Maior']),
  ] },
  { id: 'interior', label: 'Interior', view: 'cima', fields: [
    pick('seatKind', 'Formato do banco', [['concha', 'Concha', 'o do carro'], ['encosto', 'Assento e encosto separados']]),
    color('seat', 'Cor dos bancos', [['#26282a', 'Preto'], ['#8a5a34', 'Caramelo'], ['#d8cdb8', 'Creme'], ['#8f1f26', 'Vermelho'], ['#28486e', 'Azul']]),
    pick('seatMat', 'Forro do miolo', [['couro', 'Courvin', 'como no carro'], ['tecido', 'Tecido trançado'], ['perfurado', 'Courvin perfurado'], ['xadrez', 'Tecido xadrez'], ['veludo', 'Veludo']]),
    color('seatIn', 'Cor do miolo', [['igual', 'Igual ao banco'], ['#26282a', 'Preto'], ['#8b8f91', 'Cinza'], ['#8a5a34', 'Caramelo'], ['#d8cdb8', 'Creme'], ['#8f1f26', 'Vermelho'], ['#28486e', 'Azul']]),
    pick('seatSew', 'Costura do miolo', [['deitados', 'Gomos deitados', 'como no carro'], ['empe', 'Gomos em pé'], ['losango', 'Losangos'], ['liso', 'Liso']]),
    color('seatThread', 'Cor da linha', [['auto', 'Combinando'], ['#efece4', 'Branca'], ['#c4161d', 'Vermelha'], ['#e8b411', 'Amarela'], ['#2b62b8', 'Azul'], ['#17181a', 'Preta']]),
    color('trim', 'Acabamento da cabine', [['#1a1c1e', 'Preto'], ['#4a4d50', 'Cinza'], ['#5b3a24', 'Marrom'], ['#d9cdb0', 'Areia']]),
  ] },
  { id: 'som', label: 'Som e antena', view: 'som', fields: [
    { see: 'som', ...pick('deck', 'Toca-fitas', [['sem', 'Sem toca-fitas', 'como o carro'], ['cromado', 'Antigo, cromado', 'embaixo dos três relógios'], ['preto', 'Antigo, preto']]) },
    { see: 'falante', ...pick('speaker', 'Alto-falantes nas laterais', [['sem', 'Sem alto-falantes'], ['cinco', '5 polegadas'], ['seis', '6 polegadas'], ['oval', '6x9, ovais']]) },
    { ...pick('grille', 'Tela e aro', [['preto', 'Pretos'], ['cromado', 'Cromados']]), when: c => c.speaker !== 'sem' || c.sub === 'com' },
    { see: 'caixa', ...pick('sub', 'Subwoofer', [['sem', 'Sem subwoofer'], ['com', 'Caixa atrás dos bancos']]) },
    { see: 'antena', ...pick('antenna', 'Antena', [['sem', 'Sem antena'], ['telescopica', 'Telescópica cromada', 'no para-lama da frente'], ['chicote', 'Chicote preta', 'longa, atrás'], ['curta', 'Curtinha', 'no para-lama da frente']]) },
    { see: 'antena', ...pick('antSide', 'Lado da antena', [['esq', 'Do motorista'], ['dir', 'Do passageiro']]), when: c => c.antenna !== 'sem' },
    { see: 'som', ...pick('ht', 'Rádio HT no painel', [['sem', 'Sem rádio'], ['preto', 'ID-51A Plus2 preto'], ['verde', 'ID-51A Plus2 verde'], ['azul', 'ID-51A Plus2 azul']]) },
  ] },
  { id: 'exterior', label: 'Capota e espelhos', view: 'capota', fields: [
    pick('roof', 'Capota', [['sem', 'Aberto', 'como nas fotos'], ['completa', 'Completa', 'do para-brisa até atrás'], ['fechada', 'Completa, com portas', 'janelas transparentes dos lados'], ['dianteira', 'Dianteira', 'do santantônio ao para-brisa'], ['traseira', 'Traseira', 'do santantônio até atrás']]),
    color('roofColor', 'Cor da capota', [['#1c1e20', 'Preta'], ['#c9b58e', 'Areia'], ['#6b2025', 'Vinho'], ['#26456b', 'Azul']]),
    pick('scoops', 'Tampa do motor', [['com', 'Com entradas de ar', 'duas, viradas para a frente'], ['sem', 'Lisa']]),
    pick('mirror', 'Retrovisores', [['original', 'Retangular preto', 'os do carro'], ['corpo', 'Retangular na cor do carro'], ['redondo', 'Redondo cromado']]),
    { id: 'plate', label: 'Texto da placa', type: 'text', max: 7 },
  ] },
  { id: 'bagagem', label: 'Bicicleta', view: 'bagagem', fields: [
    pick('rack', 'Suporte de bicicleta', [['sem', 'Sem suporte'], ['suporte', 'Só o suporte'], ['bicicleta', 'Com bicicleta']]),
  ] },
  { id: 'cenario', label: 'Cenário', view: 'frente34', fields: [
    pick('floor', 'Piso', [['estudio', 'Estúdio'], ['asfalto', 'Asfalto'], ['concreto', 'Concreto'], ['pedra', 'Bloquete'], ['terra', 'Terra'], ['areia', 'Areia'], ['grama', 'Grama']]),
  ] },
];

/** Circuitos do painel elétrico: [nome, título, observação, condição para existir no carro montado]. Não fazem parte da configuração salva. */
export const CIRCUITS = [
  { label: 'Frente', view: 'frente34', items: [
    ['farol', 'Faróis'], ['drl', 'DRL', 'anel do farol (angel eyes)', c => ['led', 'projetor'].includes(c.head), 'só no farol de LED e no projetor'],
    ['farolete', 'Faroletes', 'e a luz da placa'], ['milha', 'Farol de milha', 'e os auxiliares', c => c.fog === 'com' || c.aux !== 'sem', 'este carro está sem'],
  ] },
  { label: 'Traseira', view: 'tras34', items: [
    ['tras', 'Lanternas', 'e a luz da placa'], ['freio', 'Freio'], ['re', 'Luz de ré', '', c => ['kombi', 'led'].includes(c.tail), 'só na Kombi e na LED'],
  ] },
  { label: 'Interior', view: 'painel', items: [['painel', 'Instrumentos']] },
];
export const TURNS = [['esq', 'Pisca esquerdo'], ['dir', 'Pisca direito'], ['alerta', 'Pisca-alerta']];
/** Tira da lista ligada o que o carro montado não tem. */
export const wired = (power, c) => ({ ...power, ...Object.fromEntries(CIRCUITS.flatMap(g => g.items).filter(([, , , has]) => has && !has(c)).map(([id]) => [id, false])) });

/** Configuração padrão: o carro das fotos, com a lanterna original da Kombi. */
export const DEFAULTS = {
  paint: '#f1f3f2', finish: 'brilho', hood: 'igual', stripe: 'sem', stripeColor: '#1f5fa8',
  wheel: 'original', rimColor: '#c9ccce', tyre: 'cidade', tyreF: '195', tyreR: '195', rimF: '15', rimR: '15', susp: 'mekatron', dropF: '0', dropR: '0', trackF: '0', trackR: '0', pokeF: '0', pokeR: '0', head: 'led', cover: 'sem', fog: 'com', aux: 'sem', tail: 'kombi', tailFit: 'saliente', engine: 'fusca', engineColor: '#15171a', turbo: 'sem', hoseColor: '#17181a', pipe: 'media', pipeFinish: 'aco',
  dial: 'branco', panel: '#eceeed', steering: 'esporte', steerD: '36', seat: '#26282a', seatKind: 'concha', seatMat: 'couro', seatIn: 'igual', seatSew: 'deitados', seatThread: 'auto', trim: '#1a1c1e',
  roof: 'sem', roofColor: '#1c1e20', scoops: 'com', mirror: 'original', rack: 'sem', deck: 'sem', speaker: 'sem', grille: 'preto', sub: 'sem', antenna: 'sem', antSide: 'esq', ht: 'sem', floor: 'estudio', plate: 'BUGRE',
};

export const PRESETS = [
  { name: 'Padrão', set: {} },
  { name: 'Como nas fotos', set: { tail: 'led' } },
  { name: 'De fábrica', set: { paint: '#f0a21a', head: 'classico' } },
  { name: 'Praia', set: { paint: '#6fb7c9', hood: 'igual', wheel: 'oito', rimColor: '#eef0ef', seat: '#d8cdb8', head: 'classico', tail: 'classica', roof: 'completa', roofColor: '#c9b58e', mirror: 'redondo' } },
  { name: 'Trilha', set: { paint: '#e4572e', finish: 'fosco', hood: '#17191b', wheel: 'oito', rimColor: '#121314', tyre: 'terra', head: 'grade', aux: 'santo', tail: 'fume', tyreF: '225', tyreR: '225', dial: 'preto', panel: '#1b1d1f' } },
  { name: 'Anos 70', set: { paint: '#f2b705', stripe: 'dupla', stripeColor: '#17191b', wheel: 'fuchs', head: 'amarelo', tail: 'classica', tyreR: '225', dropF: '3', dropR: '3', mirror: 'redondo', steering: 'madeira', panel: '#6d3d20', dial: 'creme', seat: '#8a5a34' } },
];

export const FIELDS = CATALOG.flatMap(c => c.fields);
const hex = /^#[0-9a-f]{6}$/i;

/** Aceita qualquer objeto (inclusive um salvo por versão antiga) e devolve uma configuração válida; o que falta vem de base. */
export function sanitize(input, base = DEFAULTS) {
  const out = { ...base }, src = input && typeof input === 'object' ? { ...input } : {};
  if (typeof src.drop === 'string') { src.dropF ??= src.drop; src.dropR ??= src.drop; } // versão antiga: uma altura só para os dois eixos
  for (const f of FIELDS) {
    const v = src[f.id]; if (typeof v !== 'string') continue;
    if (f.type === 'range') { if (v.trim() && Number.isFinite(+v)) out[f.id] = String(Math.min(f.max, Math.max(f.min, Math.round(v / f.step) * f.step))); }
    else if (f.type === 'text') out[f.id] = v.toUpperCase().replace(/[^A-Z0-9 ]/g, '').slice(0, f.max);
    else if (f.options.some(o => o.v === v) || (f.type === 'color' && hex.test(v))) out[f.id] = v;
  }
  return out;
}
export function describe(field, value) {
  if (field.type === 'text') return value || 'sem texto';
  if (field.type === 'range') return +value ? `${field.min < 0 && value > 0 ? '+' : ''}${String(value).replace('.', ',')} ${field.unit}` : field.zero;
  return field.options.find(o => o.v === value)?.name || value;
}
/** Texto da ficha, com as mudanças em relação ao padrão marcadas. */
export function summary(c) {
  return ['Meu Bugre', ...CATALOG.filter(s => s.fields.length).map(s => `\n${s.label}\n` + s.fields.filter(f => !f.when || f.when(c)).map(f => `  ${f.label}: ${describe(f, c[f.id])}${c[f.id] !== DEFAULTS[f.id] ? ' *' : ''}`).join('\n')), '\n* diferente do padrão'].join('\n');
}

/* Projeto salvo em link: #v=1&paint=b3202a&wheel=fuchs&luz=farol.drl&aberto=lid
   O link guarda só o que difere de LINK_BASE, que fica congelada: mudar DEFAULTS não muda o carro de quem já salvou.
   Ao criar uma opção, acrescente aqui o valor que deixa o carro como era antes dela. Nunca altere uma linha existente
   nem apague o valor de uma opção do catálogo: links antigos dependem dos dois. */
export const LINK_BASE = Object.freeze({
  paint: '#f1f3f2', finish: 'brilho', hood: 'igual', stripe: 'sem', stripeColor: '#1f5fa8',
  wheel: 'original', rimColor: '#c9ccce', tyre: 'cidade', tyreF: '195', tyreR: '195', rimF: '15', rimR: '15', dropF: '0', dropR: '0', trackF: '0', trackR: '0', pokeF: '0', pokeR: '0', head: 'led', cover: 'sem', fog: 'com', aux: 'sem', tail: 'kombi', tailFit: 'saliente', engine: 'fusca', engineColor: '#15171a', turbo: 'sem', hoseColor: '#17181a', pipe: 'media', pipeFinish: 'aco',
  dial: 'branco', panel: '#eceeed', steering: 'esporte', steerD: '36', seat: '#26282a', seatKind: 'concha', seatMat: 'couro', seatIn: 'igual', seatSew: 'deitados', seatThread: 'auto', trim: '#1a1c1e',
  roof: 'sem', roofColor: '#1c1e20', scoops: 'com', mirror: 'original', rack: 'sem', deck: 'sem', speaker: 'sem', grille: 'preto', sub: 'sem', antenna: 'sem', antSide: 'esq', ht: 'sem', floor: 'estudio', plate: 'BUGRE',
  susp: 'original', // versão 36
});
/** Nome do link curto a partir do que a pessoa digitou: "Bugre do Zé" vira bugre-do-ze. */
export const slug = text => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40).replace(/^-+|-+$/g, '');
const SWITCHES = ['noite', ...CIRCUITS.flatMap(g => g.items.map(i => i[0]))], OPENS = ['lid', 'bonnet', 'bare'];
/** Escreve o carro, as luzes ligadas e o que está aberto (tampas e carroceria transparente) no formato do link. */
export function toLink(config, { power = {}, open = [], cam } = {}) {
  const q = new URLSearchParams({ v: '1' }), c = sanitize(config);
  for (const { id } of FIELDS) if (c[id] !== LINK_BASE[id]) q.set(id, c[id].replace(/^#/, '').toLowerCase().replace(/ /g, '_'));
  const on = SWITCHES.filter(k => power[k]); if (TURNS.some(([t]) => t === power.pisca)) on.push(power.pisca);
  if (on.length) q.set('luz', on.join('.')); const out = OPENS.filter(k => open.includes(k)); if (out.length) q.set('aberto', out.join('.'));
  if (cam) q.set('cam', cam.map(v => +v.toFixed(2)).join('_')); return '#' + q;
}
/** Posição de quem criou o link: câmera (x, y, z), ponto para onde olha (x, y, z), proporção da tela e 1 se a lente é a de dentro. Nula se não veio ou não serve. */
function readCam(s) { const n = (s ?? '').split('_').map(v => v.trim() === '' ? NaN : Number(v)); return n.length === 8 && n.every(v => Number.isFinite(v) && Math.abs(v) <= 40) && Math.hypot(n[0] - n[3], n[1] - n[4], n[2] - n[5]) >= .3 && n[1] > 0 && n[6] > .1 && n[6] < 10 ? n : null; }
/** Lê um link; devolve null se o endereço não traz um projeto. Valores desconhecidos são ignorados. */
export function fromLink(hash) {
  const q = new URLSearchParams(String(hash ?? '').replace(/^#/, '')); if (q.get('v') !== '1') return null;
  const src = { ...LINK_BASE }; for (const { id, type } of FIELDS) if (q.has(id)) { const v = q.get(id); src[id] = type === 'color' && hex.test('#' + v) ? '#' + v : type === 'text' ? v.replace(/_/g, ' ') : v; }
  const on = (q.get('luz') ?? '').split('.'), power = Object.fromEntries(SWITCHES.filter(k => on.includes(k)).map(k => [k, true])), turn = TURNS.find(([t]) => on.includes(t)); if (turn) power.pisca = turn[0];
  return { config: sanitize(src, LINK_BASE), power, open: OPENS.filter(k => (q.get('aberto') ?? '').split('.').includes(k)), cam: readCam(q.get('cam')) };
}
