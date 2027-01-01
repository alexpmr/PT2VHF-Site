// Carroceria. As medidas vêm da reconstrução feita a partir das fotos do carro real
// (erro mediano de ~6 px nas fotos; escala dada pela placa de 40 cm).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { curve, metric, smooth, roundPoly, roundPolyPath, geometry, split, grid, tube, mesh, group } from './geom.js';

export const WHEEL = { front: 1.131, rear: -1.131, y: 0.31, z: 0.785, r: 0.31 };
export const HEAD = { x: 1.55, y: 0.612, z: 0.595 };

export const NOSE = 1.99;
const TAIL = -1.92, ROUND = 3; // ROUND: curva do bico visto de cima, 2 é elipse e valores maiores deixam a frente reta
const halfWidth = curve([[-1.92, .700], [-1.7, .738], [-1.5, .766], [-1.13, .788], [-.4, .76], [.15, .745], [.7, .755], [1.07, .77], [1.99, .77]]);
const centre = curve([[-1.92, .862], [-1.6, .879], [-1.3, .894], [-1.0, .908], [.7, .85], [.889, .805], [1.2, .727], [1.5, .647], [1.755, .566], [1.88, .512], [1.99, .455]]);
export const edge = curve([[-1.92, .838], [-1.65, .856], [-1.38, .873], [-1.1, .889], [-.75, .855], [-.42, .815], [-.31, .775], [-.2, .69], [-.08, .59], [.05, .535], [.2, .52],
  [.34, .54], [.43, .61], [.49, .72], [.55, .80], [.66, .834], [.85, .806], [1.07, .768], [1.3, .720], [1.55, .655], [1.72, .575], [1.88, .500], [1.99, .455]]);
/** Meia largura da carroceria vista de cima, já com a frente arredondada. */
const plan = x => halfWidth(x) * Math.max(0, 1 - Math.max(0, (x - 1.105) / (NOSE - 1.105)) ** ROUND) ** (1 / ROUND);
const corner = x => .016 + .06 * smooth(-1.94, -1.5, x) * (1 - .62 * smooth(HEAD.x - .14, HEAD.x + .01, x));

/** Quanto da forma da traseira já apareceu: cresce por igual do santantônio até a quina, para a aresta de cima correr sem afundar. */
const rearward = x => Math.min(1, Math.max(0, (-1.0 - x) / .92)) ** 1.35;

/** Altura do capô, para-lamas e tampa traseira em um ponto da planta. */
export function deckY(x, z) {
  const a = Math.min(1, Math.abs(z) / .68);
  let y = centre(x) + (edge(x) - centre(x)) * a * a;
  // Canto de cima da traseira: a tampa cai em arco até a lateral
  if (x < -1) { const d = Math.max(0, Math.abs(z) - .46) / .2; y -= rearward(x) * .016 * d * d; }
  // Farol: um lombo largo corre pelo para-lama e termina no aro. Adiante dele a chapa desce lisa até o para-choque,
  // com uma crista suave do lado do capô e a parede do para-lama por fora, que baixa aos poucos
  if (x > .6) {
    const az = Math.abs(z), d = az - HEAD.z, f = x - HEAD.x, out = Math.abs(d);
    const near = smooth(1.05, HEAD.x, x), e = Math.exp(-((d / (.16 - .042 * near)) ** 2)), grow = Math.min(1, Math.max(0, (x - .66) / (HEAD.x - .66))) * (1 - smooth(HEAD.x + .01, HEAD.x + .36, x)); // a crista nasce no para-brisa e cresce por igual até o aro
    y += grow * (.074 * e - .016 * smooth(-.44, -.16, d) * (1 - e));
    const rim = (plan(x) - az) / Math.hypot(1, (plan(x + .004) - plan(x - .004)) / .008) - corner(x); // distância até a borda, medida de través
    // Fundo redondo que abraça o aro; por fora a parede nasce na altura do meio do farol e baixa até o para-choque
    const floor = HEAD.y - .118 - .026 * smooth(0, .36, f) + .10 * smooth(.03, .135, out) * (1 - smooth(-.02, .27, f)) + .05 * (1 - smooth(0, .045, rim)) * (1 - smooth(.04, .32, f));
    const far = smooth(.045, .12, d), w = smooth(-.016 - .006 * far, -.004 + (d < 0 ? .20 * smooth(.066, .17, out) : .10 * far), f) * /* por fora a queda começa antes do aro, para a borda descer sem degrau */ smooth(-.245, -.07, d); y -= (y - floor + Math.hypot(y - floor, .022 * smooth(.02, .2, f))) / 2 * w; // encontro macio com o bico, sem vinco
  }
  return y;
}

/** Contorno externo visto de cima: lado direito, da frente para trás, com a normal. */
function outline(step) {
  const raw = [];
  const end = (x, x0, x1, n) => Math.pow(Math.max(0, 1 - Math.pow(Math.max(0, (x - x0) / (x1 - x0)), n)), 1 / n);
  const xs = [], K = 1500, nf = ROUND, LR = .125, BOW = .008; // LR: raio da quina traseira; o painel entre as quinas é quase plano
  for (let i = 0; i <= K; i++) xs.push(NOSE - .75 * (i / K) ** nf);
  for (let i = 1; i < K; i++) xs.push(1.105 - (1.105 - TAIL - BOW - LR) * i / K);
  for (const x of xs) raw.push([x, halfWidth(x) * end(x, 1.105, NOSE, nf)]);
  for (let i = 0; i <= K; i++) { const a = Math.PI / 2 * i / K, x = TAIL + BOW + LR * (1 - Math.sin(a)); raw.push([x, halfWidth(x) - LR * (1 - Math.cos(a))]); }
  const face = halfWidth(TAIL + BOW) - LR;
  for (let i = 1; i <= K; i++) { const z = face * (1 - i / K); raw.push([TAIL + BOW * (z / face) ** 2, z]); }
  const N = raw.length - 1;
  const out = [raw[0]]; let acc = 0;
  for (let i = 1; i <= N; i++) {
    acc += Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]);
    if (acc >= step * (step < .012 && raw[i][0] > HEAD.x - .19 && raw[i][0] < HEAD.x + .17 ? .45 : 1)) { /* malha mais fina em volta do farol */ out.push(raw[i]); acc = 0; }
  }
  if (acc > step / 3) out.push(raw[N]); else out[out.length - 1] = raw[N];
  return out.map((p, i) => {
    const a = out[i - 1] || [p[0], -out[1][1]], b = out[i + 1] || [p[0], -out[out.length - 2][1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x: p[0], z: p[1], nx: (a[1] - b[1]) / -l, nz: (a[0] - b[0]) / l };
  });
}

const bottom = curve([[-1.92, .36], [-1.43, .358], [-1.36, .295], [-.8, .262], [.8, .255], [1.3, .262], [1.45, .264], [1.7, .248], [1.99, .226]]); // a saia da frente é uma faixa baixa, um pouco mais funda no meio, até a linha da placa
// Saia traseira: mais baixa no meio, atrás da placa, e sobe para os lados
const skirt = o => bottom(o.x) - .034 * smooth(-1.5, -1.8, o.x) * (1 - smooth(.18, .46, o.z));

/** Deslocamento lateral da parede: volume dos para-lamas, vinco e recuo inferior. */
const sillLine = x => .465 + .036 * (x + .56) / 1.27;
function sideOut(x, y, nz = 1) {
  let o = 0;
  const flare = (wx, amp, wide, r = Math.hypot(x - wx, y - .3)) => amp * Math.exp(-(((r - .37) / (r < .37 ? .2 : wide)) ** 2)) * smooth(.24, .42, y);
  // Atrás da roda traseira o arco do para-lama se alonga e some aos poucos, para a lateral seguir quase reta até a quina
  const back = (cy, k) => Math.hypot((x + 1.09) * (x < -1.09 ? k : 1), y - cy), fade = 1 - Math.min(1, Math.max(0, -1.18 - x) / .64) ** 1.15;
  o += flare(WHEEL.rear, .030, .15, back(.3, .62)) * fade + flare(WHEEL.front, .022, .11);
  // Aba do para-lama dianteiro: faixa em volta do arco que sai para cobrir o pneu
  o += .046 * (1 - smooth(.385, .485, Math.hypot(x - 1.112, y - .29))) * smooth(.12, .26, y);
  o += .060 * fade * (1 - smooth(.375, .55, back(.29, .62))) * smooth(.12, .26, y); // e a da roda traseira
  // Entre o arco traseiro e a aresta de cima a chapa é abaulada para fora: preenche o vale que as duas formas deixavam
  o += .007 * Math.exp(-(((y - .735) / .06) ** 2) - ((x + 1.42) / .2) ** 2);
  // Sulco lateral: nasce raso junto à roda dianteira, afunda para trás e termina num corte inclinado
  const line = sillLine(x), cut = -.53 - (line - y) * .5;
  o -= (.002 + .03 * smooth(.72, -.5, x)) * (1 - smooth(line - .012, line, y)) * smooth(cut - .008, cut + .026, x) * (1 - smooth(.70, .76, x));
  o -= .03 * (1 - smooth(.22, .36, y)) * smooth(1.38, 1.62, x);
  // Traseira vista de trás: mais larga no para-choque, fecha para cima e mais ainda para baixo, com o canto redondo
  const t = Math.max(0, .5 - y) / .14;
  o -= smooth(-1.36, -1.6, x) * (.034 * t + .065 * t ** 3) * (.55 + .45 * nz * nz) + rearward(x) * .046 * (Math.max(0, y - .46) / .34) ** 1.7 * nz * nz;
  return o - .012 * (1 - smooth(.27, .4, y));
}

/** Painel traseiro rebaixado sob uma aba que acompanha a tampa e desce pelos cantos até o para-choque. */
const RECESS = .026;
function tailRecess(o, y, top) {
  if (o.x > -1.6) return 0;
  const r = .06, a = y - top + .034 + r, b = o.z - .664 + .055 * smooth(.58, .82, y) + r, d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
  return RECESS * (1 - smooth(-.016, .002, d)) * smooth(.555, .575, y);
}

/** Ponto da frente (ou da traseira) na altura y e lateral z, com o giro que o deixa rente à chapa. */
export function onNose(y, z, off = 0, tail = false) {
  const s = Math.sign(z) || 1, [h, p] = contour(y, off - (tail && y > .6 ? RECESS : 0), o => tail ? o.x < -1.45 : o.x > 1.105, .012);
  const o = h.reduce((a, b) => Math.abs(b.z - Math.abs(z)) < Math.abs(a.z - Math.abs(z)) ? b : a);
  return { pos: p(o, s), turn: -s * Math.atan2(o.nz, o.nx) };
}

/** Leva (u, v, d) à quina da frente: u segue o contorno de fora para dentro, v é a altura e d o quanto sai da chapa. */
export function onCorner(side, y, zOut) {
  const [h, p] = contour(y, 0, o => o.x > 1.3 && o.z <= zOut + .03, .012), len = []; let at = 0;
  const pts = h.map(o => { const q = p(o, 1); return [q[0], q[2], o.nx, o.nz]; }).reverse();
  pts.forEach((q, i) => len.push(i ? at += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0));
  const start = len[pts.findIndex(q => q[1] <= zOut)];
  return (u, v, d) => {
    const t = start + u, i = Math.max(1, len.findIndex(l => l >= t)), k = (t - len[i - 1]) / (len[i] - len[i - 1]), q = pts[i].map((b, n) => pts[i - 1][n] + (b - pts[i - 1][n]) * k);
    return [q[0] + q[2] * d, y + v, side * (q[1] + q[3] * d)];
  };
}
/** Plano reto apoiado no painel traseiro entre duas laterais: centro e giro de uma peça plana. */
export function onTail(side, y, zIn, zOut) {
  const [h, p] = contour(y, -RECESS, o => o.x < -1.6 && o.z >= zIn && o.z <= zOut, .006), q = h.map(o => p(o, 1)), a = q[0], b = q[q.length - 1];
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = [-Math.abs(b[2] - a[2]) / l, Math.abs(b[0] - a[0]) / l], out = Math.max(...q.map(c => (c[0] - a[0]) * n[0] + (c[2] - a[2]) * n[1]));
  return { pos: [(a[0] + b[0]) / 2 + n[0] * out, y, side * ((a[2] + b[2]) / 2 + n[1] * out)], turn: Math.atan2(n[0], side * n[1]) };
}

const outlines = {};
/** Linha da carroceria na altura y; usada também pelos para-choques. */
export function contour(y, off, filter, step = .03) {
  const half = (outlines[step] ??= outline(step)).filter(filter);
  const p = (o, s) => { const d = sideOut(o.x, y, o.nz) + off; return [o.x + o.nx * d, y, s * (o.z + o.nz * d)]; };
  return [half, p];
}

const HOOD = [[.862, -.455], [1.755, -.388], [1.755, .388], [.862, .455]];
const LID = [[-2.1, -.475], [-1.275, -.43], [-1.275, .43], [-2.1, .475]];
export const EXH = { y: .366, z: .45, r: .052 };
const cowlX = z => .80 - .17 * (z / .66) ** 2;

export function buildBody(M) {
  const half = outline(.0115), n = half.length, C = 136, V = 64;
  const pos = [], idx = [];
  const inner = half.map(o => { const c = corner(o.x), r = c + (o.x < -1 ? Math.max(0, .076 - .028 * rearward(o.x) - c) * o.nz ** 2 : 0); return [o.x - o.nx * r, Math.max(0, o.z - o.nz * r), r]; });
  inner.forEach(([x, z]) => { for (let j = 0; j <= C; j++) { const t = (j / C) * 2 - 1, b = Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.95); pos.push(x, deckY(x, z * b), z * b); } });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j; idx.push(a, a + 1, a + C + 1, a + 1, a + C + 2, a + C + 1); }
  for (const s of [1, -1]) {
    const base = pos.length / 3;
    half.forEach((o, i) => {
      const [x, z, r] = inner[i], top = deckY(x, z), yb = skirt(o);
      for (let v = 1; v <= V; v++) {
        let off, y;
        if (v <= 8) { const a = v / 8 * Math.PI / 2; off = r * Math.sin(a); y = top - r * .9 * (1 - Math.cos(a)); }
        else { // uma fileira da malha acompanha a linha do sulco, para o vinco sair nítido
          const y0 = top - r * .9, t = (v - 8) / (V - 8), k = .62, line = sillLine(o.x), w = smooth(-.95, -.75, o.x) * (1 - smooth(.8, .95, o.x));
          off = r; y = y0 + (yb - y0) * t;
          if (w) y += w * ((t < k ? y0 + (line - y0) * t / k : line + (yb - line) * (t - k) / (1 - k)) - y);
        }
        off += sideOut(o.x, y, o.nz) * Math.min(1, v / 8) - tailRecess(o, y, top);
        pos.push(x + o.nx * off, y, s * (z + o.nz * off));
      }
    });
    const at = (i, v) => v === 0 ? i * (C + 1) + (s > 0 ? C : 0) : base + i * V + v - 1;
    for (let i = 0; i < n - 1; i++) for (let v = 0; v < V; v++) {
      const a = at(i, v), b = at(i, v + 1), c = at(i + 1, v), d = at(i + 1, v + 1);
      if (s > 0) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
    }
  }
  let shell = geometry(pos, idx);
  for (const [wx, r] of [[1.112, .343], [-1.09, .352]]) shell = split(shell, (x, y) => Math.hypot(x - wx, y - .29) - r)[0];
  // Sulco na fibra por onde sai cada escapamento
  shell = split(shell, (x, y, z) => x < -1.6 ? Math.hypot(Math.abs(z) - EXH.z, Math.max(0, y - EXH.y)) - EXH.r : 1)[0];
  // Abertura da cabine
  const open = roundPoly([[-1.075, -2], [2, -2], [2, 2], [-1.075, 2]], .001);
  shell = split(shell, (x, y, z) => {
    const w = halfWidth(x) - corner(x) - .012, a = Math.abs(z);
    const rear = open(x, z), side = w - a, front = cowlX(z) - x, r = .09;
    let d = Math.min(rear, side);
    if (rear < r && side < r) d = r - Math.hypot(r - rear, r - side);
    return y < deckY(x, z) - .02 ? 1 : -Math.min(d, front);
  })[0];
  const inHood = roundPoly(HOOD, .075), inLid = roundPoly(LID, .02);
  const upper = (f) => (x, y, z) => y > deckY(x, z) - .012 ? f(x, z) : -1;
  const [hood, rest] = split(shell, upper(inHood));
  const g = group(mesh(rest, M.paint), mesh(hood, M.hood));
  g.children.forEach((c, i) => { c.name = ['Carroceria', 'Capô'][i]; });

  // Frestas do capô e da tampa do motor
  const on = ([x, z]) => [x, deckY(x, z) + .0005, z];
  const dense = (p, close) => p.flatMap((a, i) => {
    const b = p[(i + 1) % p.length]; if (!close && i === p.length - 1) return [a];
    const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .04));
    return Array.from({ length: k }, (_, j) => [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  });
  g.add(mesh(tube(dense(roundPolyPath(HOOD, .075), true).map(on), .0028, { closed: true, seg: 260, radial: 5 }), M.gap));
  // A tampa do motor é parte do próprio contorno: a junta corre pelo teto, dobra a quina e segue por baixo do rebordo do painel
  const tailAt = z => half.reduce((m, o, k) => o.x < -1.8 && Math.abs(o.z - Math.abs(z)) < Math.abs(half[m].z - Math.abs(z)) ? k : m, n - 1);
  const shoulder = (z, down) => { // ponto da quina traseira: 0 a 1 percorre a curva, depois desce em metros
    const k = tailAt(z), o = half[k], [x, , r] = inner[k], top = deckY(x, z), a = Math.min(1, down) * Math.PI / 2, y = top - r * .9 * (1 - Math.cos(a)) - Math.max(0, down - 1);
    return [x + o.nx * (r * Math.sin(a) + sideOut(o.x, y, o.nz) * Math.min(1, down) - tailRecess(o, y, top) + .0005), y, z];
  };
  const JOINT = .462, edgeX = inner[tailAt(JOINT)][0], fold = [0, .25, .5, .75, 1, 1.008, 1.014, 1.020, 1.027, 1.034].map(d => shoulder(JOINT, d)), side = s => fold.map(([x, y, z]) => [x, y, s * z]);
  const top = dense([[edgeX + .01, -JOINT], ...roundPolyPath(LID, .02).slice(9, 27), [edgeX + .01, JOINT]], false).filter(p => p[0] > edgeX + .004);
  const joint = mesh(tube([...side(-1).reverse(), ...top.map(on), ...side(1)], .0028, { seg: 320, radial: 6 }), M.gap); joint.name = 'Junta da tampa'; g.add(joint);
  g.add(mesh(tube(Array.from({ length: 61 }, (_, i) => shoulder((i / 30 - 1) * JOINT, 1.034)), .0034, { seg: 120, radial: 6 }), M.gap));
  { const [x, y] = shoulder(0, 1.046); g.add(mesh(new RoundedBoxGeometry(.010, .010, .05, 3, .003), M.steelDark, x - .003, y, 0)); } // trinco
  // Dobradiças da tampa: duas folhas arredondadas, largas no pino e afinando até a ponta redonda
  const leaf = new THREE.Shape(); leaf.moveTo(0, -.021); leaf.bezierCurveTo(.016, -.021, .026, -.012, .046, -.0105); leaf.absarc(.046, 0, .0105, -Math.PI / 2, Math.PI / 2); leaf.bezierCurveTo(.026, .012, .016, .021, 0, .021);
  const leafG = new THREE.ExtrudeGeometry(leaf, { depth: .002, bevelSize: .002, bevelThickness: .002, bevelSegments: 4, curveSegments: 20 }).rotateX(-Math.PI / 2);
  for (const z of [-.3, .3]) {
    const px = -1.285, y = deckY(px, z);
    for (const s of [1, -1]) {
      const l = mesh(leafG, M.steelDark, px, y + .004, z); l.name = 'Dobradiça da tampa'; l.rotation.set(0, s > 0 ? 0 : Math.PI, Math.atan2(deckY(px + s * .05, z) - y, .05)); g.add(l);
      g.add(mesh(new THREE.SphereGeometry(.0042, 16, 10).scale(1, .5, 1), M.steelDark, px + s * .04, deckY(px + s * .04, z) + .0085, z));
    }
    g.add(mesh(new THREE.CapsuleGeometry(.0062, .034, 8, 20).rotateX(Math.PI / 2), M.steelDark, px, y + .0075, z));
  }
  // Fundo escuro para fechar as caixas de roda e o assoalho
  g.add(mesh(new THREE.BoxGeometry(1.6, .05, .98), M.under, 0, .27, 0));
  for (const wx of [WHEEL.front, WHEEL.rear]) g.add(mesh(new THREE.BoxGeometry(.56, .36, .96), M.under, wx, .42, 0));
  // Bujão preto atrás do sulco lateral, como no carro
  for (const s of [1, -1]) { const x = -.665, y = .312, o = half.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), b = mesh(new THREE.CylinderGeometry(.013, .013, .008, 20).rotateX(Math.PI / 2), M.black, x, y, s * (o.z + sideOut(x, y))); g.add(b); }
  for (const s of [-1, 1]) { // forro do sulco de cada escapamento
    const half = [[1, -.02], ...Array.from({ length: 15 }, (_, i) => [Math.cos(Math.PI * i / 14), EXH.r * Math.sin(Math.PI * i / 14)]), [-1, -.02]], at = d => half.map(([c, h]) => { const y = EXH.y + h, z = s * EXH.z + EXH.r * c; return [onNose(y, z, 0, true).pos[0] + d, y, z]; });
    g.add(mesh(grid([at(0), at(.006), at(.05)]), M.paint), mesh(grid([at(.05), at(.3)]), M.under));
  }
  return g;
}

// ---- Para-brisa ----------------------------------------------------------
const glassL = t => [.634 - .40 * t, .822 + .325 * t, .662 - .087 * t];
export function glassPoint(u, t) { // u de -1 a 1, t de 0 (base) a 1 (topo)
  const [x, y, z] = glassL(t), bow = 1 - u * u;
  return [x + bow * (.145 - .075 * t), y + bow * (.022 + .035 * t), z * u];
}
export function buildWindshield(M) {
  const g = group(), U = 28, T = 12;
  const rows = []; for (let i = 0; i <= T; i++) rows.push(Array.from({ length: U + 1 }, (_, j) => glassPoint(j / U * 2 - 1, i / T)));
  const glass = mesh(grid(rows), M.glass); glass.castShadow = false; glass.name = 'Vidro'; g.add(glass);
  const loop = roundPolyPath([[-1, 0], [1, 0], [1, 1], [-1, 1]], .09, 6);
  const path = loop.flatMap((a, i) => { const b = loop[(i + 1) % loop.length], k = Math.hypot(a[0] - b[0], a[1] - b[1]) > .3 ? 8 : 1; return Array.from({ length: k }, (_, j) => glassPoint(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k)); });
  g.add(mesh(tube(path, .013, { closed: true, seg: 220 }), M.rubber));
  // Colunas: superfície entre o vidro e a linha preta da cabine
  const back = curve([[0, .50], [.12, .485], [.35, .40], [.7, .285], [1, .165]]);
  for (const s of [-1, 1]) {
    const R = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, [x, y, z] = glassL(t), xb = back(t), yb = .70 + (1.150 - .70) * Math.pow(t, .8), zb = .705 - .125 * Math.pow(t, .9);
      R.push(Array.from({ length: 9 }, (_, j) => { const k = j / 8; return [x + .012 + (xb - x - .012) * k, y + (yb - y) * k, s * (z + .004 + (zb - z - .004) * k + .02 * Math.sin(k * Math.PI))]; }));
    }
    g.add(mesh(grid(R, { flip: s < 0 }), M.paint));
    g.add(mesh(metric(tube(R.map(r => { const p = r[8]; return [p[0] - .008, p[1], p[2] - s * .008]; }), .017, { radial: 16 }), .09), M.trim));
  }
  const top = (dx, dy) => Array.from({ length: 17 }, (_, i) => { const p = glassPoint(i / 8 - 1, 1); return [p[0] + dx, p[1] + dy, p[2]]; });
  g.add(mesh(grid([top(.012, .006), top(-.005, .024), top(-.04, .026), top(-.07, .012)]), M.paint));
  g.add(mesh(metric(tube(top(-.066, .002), .018, { radial: 16 }), .09), M.trim));
  for (let i = 1; i < 10; i++) { const p = glassPoint(i / 5 - 1, 1); g.add(mesh(new THREE.SphereGeometry(.006, 8, 6), M.chrome, p[0] - .022, p[1] + .028, p[2])); }
  // Limpadores e retrovisor interno
  for (const [u, to] of [[-.62, -.1], [.12, .66]]) {
    const a = glassPoint(to, .0), b = glassPoint(u - .12, .16), c = glassPoint(to - .05, .17), up = .022;
    g.add(mesh(tube([[a[0] + .04, a[1] + .012, a[2]], [(a[0] + b[0]) / 2 + .02, (a[1] + b[1]) / 2 + up, (a[2] + b[2]) / 2], [b[0] + .012, b[1] + .012, b[2]]], .005), M.rubber));
    g.add(mesh(tube([[b[0] + .008, b[1] + .006, b[2] - .02], [(b[0] + c[0]) / 2 + .016, (b[1] + c[1]) / 2 + .008, (b[2] + c[2]) / 2], [c[0] + .01, c[1] + .008, c[2] - .06]], .004), M.rubber));
    g.add(mesh(new THREE.CylinderGeometry(.013, .016, .03, 14), M.rubber, a[0] + .04, a[1] + .012, a[2]));
  }
  const m = glassPoint(0, .86);
  const pill = (h, w, r) => new THREE.Shape(roundPolyPath([[-w, -h], [w, -h], [w, h], [-w, h]], r, 14).map(([z, y]) => new THREE.Vector2(z, y * (1 + .07 * (1 - (z / w) ** 2)))));
  const mir = mesh(new THREE.ExtrudeGeometry(pill(.026, .097, .019), { depth: .010, bevelSize: .005, bevelThickness: .005, bevelSegments: 5 }).translate(0, 0, -.005).rotateY(-Math.PI / 2), M.rubber, m[0] - .085, m[1] - .02, 0); mir.rotation.z = -.15; g.add(mir);
  const face = mesh(new THREE.ShapeGeometry(pill(.0245, .0945, .018)).rotateY(-Math.PI / 2), M.mirror, m[0] - .0955, m[1] - .0216, 0); face.rotation.z = -.15; g.add(face);
  g.add(mesh(tube([[m[0] - .075, m[1], 0], [m[0] - .03, m[1] + .03, 0]], .006), M.rubber));
  return g;
}

// ---- Santantônio e acabamento preto da cabine ----------------------------
export const hoopFront = curve([[.80, -.355], [1.0, -.42], [1.15, -.45], [1.2, -.465], [1.23, -.472]]);
export function buildHoop(M) {
  const path = [[.712, .80], [.700, .88], [.683, .97], [.663, 1.06], [.640, 1.13], [.60, 1.178], [.53, 1.200], [.36, 1.213], [.18, 1.220], [0, 1.223]];
  const full = [...path, ...path.slice(0, -1).reverse().map(([z, y]) => [-z, y])];
  const c = new THREE.CatmullRomCurve3(full.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal');
  const xr = curve([[.80, -1.07], [.885, -.98], [.92, -.79], [1.0, -.675], [1.08, -.622], [1.15, -.603], [1.2, -.597], [1.23, -.595]]);
  const N = 120, faces = [[], [], [], []];
  for (let i = 0; i <= N; i++) {
    const p = c.getPointAt(i / N), t = c.getTangentAt(i / N), ny = -t.z, nz = t.y, h = .02;
    const q = (x, s) => [x, p.y + ny * h * s, p.z + nz * h * s];
    const f = hoopFront(p.y), r = xr(p.y), xs = [0, .33, .66, 1].map(k => f + (r - f) * k);
    faces[0].push(xs.map(x => q(x, 1))); faces[1].push(xs.map(x => q(x, -1)));
    faces[2].push([q(f, -1), [f + .008, p.y, p.z], q(f, 1)]); faces[3].push([q(r, -1), [r - .008, p.y, p.z], q(r, 1)]);
  }
  return group(...faces.map((f, i) => mesh(grid(f, { flip: i === 1 || i === 2 }), M.hoop)));
}

/** Contorno da cabine: [x, y, z, normal x, normal z] começando na coluna direita. */
function rimPath() {
  const w = x => halfWidth(x) - corner(x) - .012, P = [];
  for (let x = .74; x > -.985; x -= .015) P.push([x, edge(x) - .05 * smooth(.52, .57, x), w(x)]);
  const z0 = w(-.985);
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; const x = -.985 - .09 * Math.sin(a), z = z0 - .09 + .09 * Math.cos(a); P.push([x, deckY(x, z), z]); }
  for (let z = z0 - .13; z > .01; z -= .04) P.push([-1.075, deckY(-1.075, z), z]);
  const all = [...P, ...P.slice().reverse().map(([x, y, z]) => [x, y, -z])];
  return all.map((p, i) => {
    const a = all[Math.max(0, i - 1)], b = all[Math.min(all.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
    return [...p, (b[2] - a[2]) / l, -(b[0] - a[0]) / l];
  });
}
export function buildTub(M) {
  const g = group(), prof = [[.027, -.008], [.026, .006], [.02, .014], [-.02, .021], [-.05, .017], [-.062, .0], [-.07, -.05], [-.085, null]];
  // Na descida da borda a guarnição sobe mais, para manter a espessura e não deixar a fibra aparecer por cima
  const low = x => smooth(-.35, -.15, x) * (1 - smooth(.45, .6, x)), path = rimPath(), lift = path.map((p, i) => { const a = path[Math.max(0, i - 2)], b = path[Math.min(path.length - 1, i + 2)]; return Math.min(2.2, Math.hypot(1, (b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[2] - a[2]) || 1))); });
  const R = path.map(([x, y, z, nx, nz], i) => prof.map(([o, dy]) => [x + nx * o, dy === null ? .28 : y + (dy > 0 ? dy * lift[i] + .008 * (lift[i] - 1) + .007 * low(x) : dy), z + nz * o]));
  g.add(mesh(metric(grid(R), .09), M.trim));
  // Parafusos cromados
  R.forEach((r, i) => { const [x, y, z] = r[2]; if (i % 11 === 5 && Math.abs(z) > .5 && x < .5) g.add(mesh(new THREE.SphereGeometry(.007, 16, 10), M.chrome, x, y + .001, z)); });
  const soft = (geo, x, y, z) => mesh(metric(geo, .12), M.carpet, x, y, z);
  g.add(soft(new THREE.BoxGeometry(2.0, .02, 1.34), -.12, .285, 0));
  g.add(soft(new THREE.BoxGeometry(.02, .56, 1.3), .75, .54, 0));
  g.add(soft(new RoundedBoxGeometry(.32, .26, 1.18, 4, .03), -.9, .42, 0));        // prateleira traseira
  const tunnel = soft(new THREE.CylinderGeometry(.09, .11, 1.5, 32, 1, false, 0, Math.PI * 2), -.02, .31, 0);
  tunnel.rotation.z = Math.PI / 2; g.add(tunnel);
  return g;
}
