// Monta o carro e troca apenas as peças afetadas por cada mudança.
import * as THREE from 'three';
import { compact } from './geom.js';
import { WHEEL, archRoom, archLift, bury, deckY, widen, buildBody, buildHoop, buildTub, buildWindshield } from './body.js';
import { axles, chassis, stance } from './chassis.js';
import { cord, engine, tank } from './engine.js';
import { Ghost } from './ghost.js';
import * as P from './parts.js';
import { antenna, audio, handheld } from './audio.js';
import { amberLens, badgeTexture, dialTexture, screenTexture, leather, lining, pile, plateTexture, speckle, tread, weave } from './textures.js';

const std = (color, roughness, metalness = 0, more = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide, ...more });
const glassy = (color, opacity, more = {}) => new THREE.MeshPhysicalMaterial({ color, opacity, transparent: true, roughness: .06, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, ...more });
const paint = () => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, clearcoat: 1, clearcoatRoughness: .035, roughness: .45 });

export function materials() {
  const grain = speckle(), hide = leather(), cloth = weave(), fur = pile(), band = tread(), bump = (map, k) => ({ bumpMap: map, bumpScale: k });
  const lamp = (color, glow = color) => std(color, .25, 0, { emissive: glow, emissiveIntensity: 0 });
  const M = {
    paint: paint(), hood: paint(), hoop: std('#1a1c1e', .55), bumper: std('#1a1c1e', .6, 0, bump(grain, .25)), mirrorShell: std('#17191b', .55),
    trim: std('#1a1c1e', .62, 0, bump(hide, 1.2)), rubber: std('#0d0e0f', .7), black: std('#111213', .5), under: std('#0c0d0d', .95), gap: std('#101112', .9),
    bay: std('#4a4d50', .85), brass: std('#b8923f', .32, .95), engPaint: std('#15171a', .3, .1), engAlu: std('#8e9293', .5, .85), engCap: std('#1a1210', .35), engWire: std('#1c1d20', .5), engPaper: std('#3b3835', .75, .1), engDist: std('#8e2018', .42), engHose: std('#17181a', .38), mechFrame: std('#3a4047', .5, .25), mechArm: std('#565e66', .45, .45), mechPipe: std('#8b8680', .5, .7), engIron: std('#5d5149', .72, .55), engRed: std('#a8141f', .26, .65), engYellow: std('#d8a20f', .45), suspBlue: std('#1443b4', .3, .25), suspYellow: std('#eaa70c', .32, .15), engInj: std('#5b6a3c', .5),
    chrome: std('#e6e8ea', .12, 1), steelDark: std('#6b6e70', .4, .9), rim: std('#c9ccce', .28, .85), rimPolish: std('#eceff1', .045, 1), rimCast: std('#e6e9eb', .11, 1), tyre: std('#232426', .86), whitewall: std('#ece9df', .7),
    white: std('#f4f4f2', .5), glass: glassy('#a9c0c4', .2), lens: glassy('#ffffff', .22), cover: glassy('#f4f8f8', .15), lensSmoke: glassy('#d8cfae', .12), lensYellow: glassy('#ffc400', .62), smoke: std('#2a2b2a', .3, .5), ringBlack: std('#0c0d0e', .32), vinyl: glassy('#dfe5df', .42, { roughness: .3, clearcoat: .6 }), clearVinyl: glassy('#eef3f1', .13, { roughness: .1, clearcoat: .9 }),
    lampWhite: lamp('#e9edf0', '#ffffff'), lampYellow: lamp('#ffd23c', '#ffc400'), lampFog: lamp('#b9c0bf', '#fff6df'), lampClear: std('#d3d2d0', .2, .35), lampReverse: std('#d3d2d0', .2, .35, { emissive: '#ffffff', emissiveIntensity: 0 }), lampDrl: lamp('#d9d2b4', '#fff6e0'), lampRim: std('#e9eaea', .22, .45), lampRed: lamp('#c5161d', '#ff1a1a'), lampAmber: lamp('#e8821a', '#ff8a00'),
    mirror: std('#cfd8dc', .03, 1), carpet: std('#1b1c1d', .97, 0, bump(fur, 3)), tread: std('#2e3032', .88, 0, { ...bump(band, 6), map: band }), seat: std('#26282a', .52, 0, bump(hide, 1.6)), seatIn: std('#26282a', .52, 0, { ...bump(hide, 1.6), map: hide }), seatSeam: std('#1a1b1c', .6), thread: std('#d8d4c8', .7), panel: std('#eceeed', .4),
    grip: std('#151617', .6, 0, bump(hide, .8)), dialGlass: glassy('#ffffff', .1), red: std('#a3161c', .3), green: lamp('#1d7a3a', '#2bff6a'), spoke: std('#1c1d1f', .4, .3), horn: std('#8d7a49', .35, .7), knob: std('#1a1b1c', .3), canvas: std('#1c1e20', .92, 0, bump(cloth, 1.4)), canvasSeam: std('#1c1e20', .8), stripe: std('#1f5fa8', .35, 0, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    bike: std('#17191c', .35), bikeRed: std('#c02032', .35), plate: std('#ffffff', .45, 0, { emissive: '#fff1d6', emissiveIntensity: 0 }), lampPlate: lamp('#dfe0dc', '#fff1d6'), plateLow: std('#ffffff', .45), badge: (map => std('#ffffff', .42, .12, { map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: map ? .3 : 0 }))(badgeTexture()), dials: {}, screens: {}, htGreen: std('#4f7d2c', .5), htBlue: std('#2f6d8c', .5), htKey: std('#27378f', .35),
  };
  const wavy = amberLens(); M.lampBase = std('#e6dfce', .55);
  for (const s of ['R', 'L']) {
    M['frontAmber' + s] = new THREE.MeshPhysicalMaterial({ color: wavy ? '#ffffff' : '#ff9a2e', map: wavy?.map, bumpMap: wavy?.bump, bumpScale: 1.8, roughness: .16, clearcoat: 1, clearcoatRoughness: .08, side: THREE.DoubleSide, emissive: wavy ? '#ffffff' : '#ff8a00', emissiveMap: wavy?.glow, emissiveIntensity: 0 });
    M['rearAmber' + s] = lamp('#e8821a', '#ff8a00'); M['rearTurn' + s] = lamp('#c5161d', '#ff1a1a');
  }
  M.carpet.userData.plain = true; // de longe, o relevo do carpete transparente vira chuvisco
  for (const k of ['speed', 'fuel', 'amp', 'oil', 'temp', 'volt']) M.dials[k] = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .45, emissive: '#ffe7bd', emissiveIntensity: 0, polygonOffset: true, polygonOffsetFactor: -1 });
  for (const k of ['deck', 'ht']) { const map = screenTexture(k); M.screens[k] = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3, map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0 }); }
  return M;
}

/** Cada peça e os campos da configuração que mudam a sua geometria. */
const SLOTS = {
  body: [buildBody, c => c.tailFit === 'embutida' && (c.tail === 'kombi' ? 'kombi' : 'redonda')], windshield: [buildWindshield], hoop: [buildHoop], tub: [buildTub], small: [P.smallLamps, 'fog'], plates: [P.plates], badge: [P.badge], seats: [P.seats, 'seatKind', 'seatSew'],
  wheels: [P.wheels, 'wheel', 'tyre', 'tyreF', 'tyreR', 'rimF', 'rimR', 'trackF', 'trackR'], head: [P.headlights, 'head'], cover: [P.covers, 'cover', 'head'], tail: [P.taillights, 'tail', 'tailFit'], bumpers: [P.bumpers],
  mirrors: [P.mirrors, 'mirror'], dash: [P.dash, 'dial', 'steering', 'steerD'], roof: [P.roof, 'roof'],
  audio: [audio, 'deck', 'speaker', 'grille', 'sub'], antenna: [antenna, 'antenna', 'antSide'], ht: [handheld, 'ht'], rack: [P.rack, 'rack'], exhaust: [P.exhaust, 'pipe', 'pipeFinish'],
  extras: [P.extras, 'aux', 'stripe', 'roof'], lidStripe: [P.lidStripe, 'stripe', 'scoops'], lidScoops: [P.scoops, 'scoops'], bonnetStripe: [P.bonnetStripe, 'stripe'], tank: [tank], engine: [engine, 'engine', c => c.engine !== 'fusca' && c.turbo],
  chassis: [chassis, 'susp', c => c.engine === 'fusca'], axles: [axles, 'susp', 'dropF', 'dropR', 'trackF', 'trackR', 'tyreF', 'tyreR', c => c.wheel === 'gaucha'],
};
/** O que fica transparente para mostrar a mecânica: tudo o que é carroceria. Do painel, só a cobertura e a chapa; volante, relógios, alavancas e pedais ficam. */
const SKIN = ['body', 'bumpers', 'tub', 'seats', 'hoop', 'roof', 'extras', 'lid', 'bonnet', 'windshield', 'mirrors', 'cover', 'badge'], FASCIA = ['trim', 'under', 'panel', 'thread'];

/** Cada tampa: ângulo aberta, em radianos, e a peça que aparece embaixo, montada só quando ela abre pela primeira vez. */
const LIDS = { lid: { open: 1.99, under: 'engine', seen: 'opened' }, bonnet: { open: 1.27, under: 'tank', seen: 'openedFront' } };
export class Car extends THREE.Group {
  constructor({ joined = false } = {}) { super(); this.joined = joined; this.M = materials(); this.slots = {}; this.power = {}; this.blink = true; this.ghost = new Ghost(); this.xray = 0; this.shell = new THREE.Group(); this.add(this.shell); }

  apply(c) {
    this.ghost.strip(); this.paintAll(c); this.bike = c.rack === 'bicicleta';
    // Rebaixar desce tudo, menos as rodas; alturas diferentes inclinam a carroceria sobre os eixos
    const { y, angle } = stance(c); this.shell.rotation.z = angle; this.shell.position.y = y;
    for (const [name, [build, ...deps]] of Object.entries(SLOTS)) {
      if ((name === 'engine' && !this.opened) || (name === 'tank' && !this.openedFront) || ((name === 'chassis' || name === 'axles') && !this.bare)) continue;
      const key = deps.map(d => typeof d === 'function' ? d(c) : c[d]).join('|'), old = this.slots[name];
      if (old && old.key === key) continue;
      if (old) { old.g.removeFromParent(); old.g.traverse(o => o.geometry?.dispose()); }
      const g = build(this.M, c);
      for (const id of Object.keys(LIDS)) { const lid = g.userData[id]; if (!lid) continue; this.slots[id]?.g.removeFromParent(); this.slots[id]?.g.traverse(o => o.geometry?.dispose()); if (this.joined) compact(lid); this.shell.add(lid); this.slots[id] = { g: lid, key: '' }; }
      if (this.joined) compact(g); g.name = name; (name === 'wheels' || name === 'axles' ? this : this.shell).add(g); this.slots[name] = { g, key };
    }
    for (const id of Object.keys(LIDS)) { const l = this.slots[id].g; for (const on of ['Stripe', 'Scoops']) { const s = this.slots[id + on]?.g; if (s) { s.position.copy(l.position).negate(); l.add(s); } } this.setLid(this[id] ?? 0, id); }
    // Para-lamas: só se alargam quando a lateral do pneu (12 mm além da roda) passaria da aba, com 6 mm de sobra.
    // Com folga escolhida (pokeF, pokeR), o pneu pode passar da aba até esse tanto, e a chapa só cobre o resto.
    // Rebaixado, o pneu sobe por trás da chapa: ou ela passa por fora dele, ou o arco sobe para ele caber na abertura.
    this.updateMatrixWorld(true);
    const skin = this.slots.body.g.children.find(o => o.material === this.M.paint), up4 = x => Math.ceil(Math.max(0, x) * 1e4) / 1e4, fit = (axle, end) => {
      const out = P.wheelOut(c, axle === 'front'), at = this.shell.worldToLocal(new THREE.Vector3(WHEEL[axle], WHEEL.y, 0).applyMatrix4(this.matrixWorld)), poke = c['poke' + end] / 1000, deep = axle === 'front' ? Math.max(0, c.dropF / 100 - .09) : 0; // com mais de 9 cm o pneu chega ao alto do para-lama da frente, e daí a chapa sobe junto com ele
      const room = archRoom(axle, out + .012), hit = c['drop' + end] > 0 ? bury(skin, axle, at.x, at.y - deep, out) : 0;
      if (!(poke > 0)) return [up4(Math.max(.006 - room, hit)), up4(deep)];
      const g = up4(-room - poke); return [g, hit > g ? up4(archLift(axle, at.y - WHEEL.y)) : 0];
    };
    const [[front, liftF], [rear, liftR]] = [fit('front', 'F'), fit('rear', 'R')], k = [front, rear, liftF, liftR].join('|'); this.fenders = { front, rear }; this.arches = { front: liftF, rear: liftR };
    for (const name of ['body', 'bumpers', 'tub', 'hoop', 'extras', 'windshield', 'cover']) { const s = this.slots[name]; if ((s.wide ?? '0|0|0|0') !== k) { s.wide = k; widen(s.g, front, rear, name === 'tub' ? .42 : -1, [liftF, liftR]); } }
    this.setXray(this.xray);
  }

  /** Carroceria transparente: 0 normal, 1 transparente, com a mecânica à mostra. */
  setXray(k) {
    this.xray = k; this.ghost.k.value = k; const on = k > 0; if (on !== this.ghost.worn.length > 0) on ? (this.ghost.wear(SKIN.map(n => this.slots[n]?.g)), this.ghost.wear([this.slots.dash.g], FASCIA.map(n => this.M[n]))) : this.ghost.strip();
    for (const n of ['chassis', 'axles']) if (this.slots[n]) this.slots[n].g.visible = on; for (const id of Object.keys(LIDS)) this.setLid(this[id] ?? 0, id);
  }
  /** Monta a mecânica, o motor e o tanque na primeira vez que a carroceria fica transparente. */
  strip(c) { if (this.bare) return false; this.bare = this.opened = this.openedFront = true; this.apply(c); return true; }

  /** Abre uma tampa, 'lid' a do motor ou 'bonnet' a do tanque: 0 fechada, 1 aberta. */
  setLid(k, id = 'lid') { const { open, under } = LIDS[id]; this[id] = k; this.slots[id].g.rotation.z = -k * (id === 'lid' && this.bike ? 1.80 : open); // com a bicicleta no suporte, para antes da roda dela
    if (this.slots[under]) this.slots[under].g.visible = k > 0 || this.xray > 0; if (id === 'lid') this.hang(k > 0); }
  /** A cordinha vai da borda esquerda da tampa até a borda da abertura. */
  hang(on) {
    const lid = this.slots.lid.g, tip = new THREE.Vector3(-1.640, deckY(-1.640, -.43) - .022, -.436).sub(lid.position), foot = new THREE.Vector3(-1.615, deckY(-1.615, -.40) - .040, -.404), at = a => tip.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), a).add(lid.position);
    if (!this.cord) { if (!on) return; this.cord = cord(this.M, at(-LIDS.lid.open).distanceTo(foot) * 1.004); this.shell.add(this.cord); }
    this.cord.visible = on; if (on) this.cord.userData.place(at(lid.rotation.z), foot);
  }
  /** Monta o que fica embaixo da tampa, na primeira vez que ela abre. */
  reveal(id, c) { const k = LIDS[id].seen; if (this[k]) return false; this[k] = true; this.apply(c); return true; }

  paintAll(c) {
    this.M.engPaint.color.set(c.engineColor); this.M.engHose.color.set(c.hoseColor); { const bare = c.engineColor === '#a9adae'; this.M.engPaint.metalness = bare ? .85 : .1; this.M.engPaint.roughness = bare ? .42 : .34; }
    const M = this.M, body = c.paint;
    const finish = { brilho: [.4, 0, 1], fosco: [.8, 0, 0], metal: [.36, .6, 1] }[c.finish];
    for (const [m, col] of [[M.paint, body], [M.hood, c.hood === 'igual' ? body : c.hood]]) { m.color.set(col); [m.roughness, m.metalness, m.clearcoat] = finish; }
    const metalRim = ['#c9ccce', '#b8924a'].includes(c.rimColor); M.rim.color.set(c.rimColor); M.rim.metalness = metalRim ? .85 : .15; M.rim.roughness = metalRim ? .28 : .4;
    { const own = c.rimColor !== '#c9ccce'; M.rimCast.color.set(own ? c.rimColor : '#e6e9eb'); M.rimCast.metalness = own && !metalRim ? .15 : 1; M.rimCast.roughness = own && !metalRim ? .3 : .11; } // gaúcha: cromada; com outra cor, pinta os braços e a aba continua cromada
    M.stripe.color.set(c.stripeColor); M.seat.color.set(c.seat); M.seatSeam.color.set(c.seat).multiplyScalar(.6); M.trim.color.set(c.trim); M.canvas.color.set(c.roofColor); M.canvasSeam.color.set(c.roofColor).multiplyScalar(.75);
    const l = M.seat.color.getHSL({}).l; if (c.seatThread === 'auto') M.thread.color.set(c.seat).lerp(new THREE.Color(l > .5 ? '#3a3128' : '#f2ead8'), .55); else M.thread.color.set(c.seatThread); // no automático, a linha contrasta com o banco
    const core = c.seatIn === 'igual' ? c.seat : c.seatIn, key = c.seatMat + core; if (this.seatKey !== key) { this.seatKey = key; const m = M.seatIn, q = lining(c.seatMat, core); this.seatOwn?.map?.dispose(); this.seatOwn = q.own && q; m.map = q.map; m.bumpMap = q.bump; m.bumpScale = q.k; m.roughness = q.rough; m.color.set(q.own ? '#ffffff' : core); }
    M.panel.color.set(c.panel === 'corpo' ? body : c.panel); M.panel.metalness = c.panel === '#aeb3b6' ? .8 : 0;
    M.grip.bumpScale = c.steering === 'madeira' ? 0 : .8; M.grip.roughness = c.steering === 'madeira' ? .25 : .6; M.grip.color.set(c.steering === 'madeira' ? '#6f3a1c' : '#151617'); const shiny = ['madeira', 'fundo'].includes(c.steering); M.spoke.color.set(shiny ? '#dfe2e4' : c.steering === 'vermelho' ? '#b3202a' : '#1c1d1f'); M.spoke.metalness = shiny ? 1 : .3; M.spoke.roughness = shiny ? .18 : .4;
    if (this.dialKey !== c.dial) { this.dialKey = c.dial; for (const [k, m] of Object.entries(M.dials)) { m.map?.dispose(); m.map = m.emissiveMap = dialTexture(k, c.dial); m.needsUpdate = true; } }
    if (this.plateKey !== c.plate) { this.plateKey = c.plate; for (const [m, h] of [[M.plate, 130], [M.plateLow, 106]]) { m.map?.dispose(); m.map = plateTexture(c.plate, h); if (m === M.plate) m.emissiveMap = m.map; m.needsUpdate = true; } }
  }

  /** Liga cada circuito: farol, drl, farolete, milha, tras, freio, re e painel; pisca é 'esq', 'dir' ou 'alerta'. */
  setLights(power, blink = this.blink) {
    this.power = power; this.blink = blink; const M = this.M, p = power, set = (k, v) => { M[k].emissiveIntensity = v || 0; };
    set('lampWhite', p.farol && 3); set('lampYellow', p.farol && 2.6); set('lampDrl', p.drl && 3); set('lampFog', p.milha && 2.4); set('lampAmber', p.milha && .9); set('lampReverse', p.re && 1.6);
    const red = p.freio ? 1.1 : p.tras ? .4 : 0; set('lampRed', red);
    for (const [k, side] of [['R', 'dir'], ['L', 'esq']]) {
      const turning = p.pisca === side || p.pisca === 'alerta', on = turning && blink;
      set('frontAmber' + k, on ? 2.6 : p.farolete && !turning ? 1.1 : 0); set('rearAmber' + k, on && 1); set('rearTurn' + k, turning ? on && 1.1 : red);
    }
    const tag = p.farolete || p.tras; set('plate', tag && .55); set('lampPlate', tag && 2.2); // a luz da placa acende junto com as luzes de posição
    set('green', p.pisca && blink && 2); for (const m of Object.values(M.dials)) m.emissiveIntensity = p.painel ? .75 : 0; for (const m of Object.values(M.screens)) m.emissiveIntensity = p.painel ? .9 : 0;
  }
}
