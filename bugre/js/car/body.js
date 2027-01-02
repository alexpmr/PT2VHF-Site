// Carroceria. As medidas vêm da reconstrução feita a partir das fotos do carro real
// e, depois, do escaneamento em 3D do carro, posto na escala pelo entre-eixos medido.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { curve, metric, smooth, roundPoly, roundPolyPath, geometry, split, grid, tube, mesh, group } from './geom.js';

/** Entre eixos medido no carro: 2,23 m. */
export const WHEEL = { front: 1.115, rear: -1.115, y: 0.31, z: 0.785, r: 0.31 };
export const HEAD = { x: 1.525, y: 0.608, z: 0.572 };

export const NOSE = 1.91;
const TAIL = -1.92, ROUND = 4; // ROUND: curva do bico visto de cima, 2 é elipse e valores maiores deixam a frente reta
const halfWidth = curve([[-1.92, .700], [-1.7, .738], [-1.5, .766], [-1.13, .788], [-.5, .762], [.1, .728], [.5, .702], [.7, .698], [1.07, .708], [1.3, .732], [1.5, .756], [NOSE, .766]]);
// Atrás do santantônio o topo desce em linha reta até a ponta, cerca de 6 graus, medido no escaneamento
const centre = curve([[-1.92, .825], [-1.6, .857], [-1.3, .887], [-1.0, .908], [.7, .85], [.889, .815], [1.2, .732], [1.5, .645], [1.73, .556], [1.83, .505], [NOSE, .440]]);
export const edge = curve([[-1.92, .784], [-1.65, .819], [-1.38, .854], [-1.1, .884], [-.75, .855], [-.42, .815], [-.31, .775], [-.2, .69], [-.08, .605], [.05, .570], [.2, .562],
  [.34, .58], [.43, .635], [.49, .70], [.55, .772], [.66, .800], [.85, .776], [1.07, .742], [1.3, .694], [1.50, .632], [1.65, .562], [1.74, .508], [1.83, .470], [NOSE, .430]]);
/** Meia largura da carroceria vista de cima, já com a frente arredondada. */
const plan = x => halfWidth(x) * Math.max(0, 1 - Math.max(0, (x - 1.105) / (NOSE - 1.105)) ** ROUND) ** (1 / ROUND);
const corner = x => (.016 + .06 * smooth(-1.94, -1.5, x)) * (1 - .55 * smooth(HEAD.x - .45, HEAD.x + .05, x) - .31 * smooth(HEAD.x + .04, HEAD.x + .24, x));

/** Quanto da forma da traseira já apareceu: cresce por igual do santantônio até a quina, para a aresta de cima correr sem afundar. */
const rearward = x => Math.min(1, Math.max(0, (-1.0 - x) / .92)) ** 1.35;

/** Correções suaves tiradas do escaneamento, em milímetros, numa malha de nós a cada 12 cm; entre eles a superfície é uma spline cúbica. */
const SCAN_SIDE = [[20,13,8,9,14,20,26,32,37],[28,22,17,15,17,19,21,21,21],[34,29,24,18,15,15,13,9,5],[35,30,23,12,4,2,0,-4,-9],[30,23,12,0,-11,-17,-18,-20,-23],[19,9,-1,-12,-22,-30,-34,-34,-33],[4,-5,-14,-22,-29,-37,-44,-43,-40],[-11,-19,-26,-32,-36,-42,-47,-44,-39],[-21,-29,-35,-39,-41,-42,-42,-38,-33],[-25,-33,-38,-40,-39,-34,-28,-25,-24],[-22,-28,-32,-31,-24,-16,-11,-12,-17],[-10,-12,-12,-7,1,4,1,-5,-13],[7,13,19,23,24,17,7,-2,-10],[25,35,42,44,36,23,11,1,-8],[37,46,51,50,41,27,15,5,-3],[43,47,50,48,41,30,20,12,4],[43,43,44,42,38,32,25,19,12],[39,38,38,36,35,33,30,26,22],[34,34,35,34,34,35,35,33,30],[29,32,36,36,37,39,39,39,37],[22,31,38,41,42,43,43,42,40],[14,25,35,40,43,45,45,43,40],[5,12,18,23,30,38,40,38,37],[-7,-6,-5,-2,6,18,25,27,30],[-18,-20,-22,-22,-18,-9,2,12,21],[-27,-31,-34,-36,-35,-29,-18,-4,9],[-33,-36,-40,-42,-42,-38,-29,-16,-3],[-33,-37,-41,-42,-42,-39,-33,-24,-13],[-27,-32,-36,-38,-37,-36,-32,-27,-22],[-15,-22,-27,-30,-31,-30,-30,-29,-27],[2,-4,-11,-17,-21,-24,-26,-28,-30],[23,16,8,-1,-9,-16,-21,-27,-32],[44,35,26,15,4,-6,-15,-24,-33],[65,54,43,30,17,4,-9,-22,-34],[86,73,59,45,29,14,-3,-19,-34]], SCAN_DECK = [[-1,-4,-1,4,7,5,2,-2,-7],[-1,-3,-1,4,6,4,0,-4,-9],[0,-2,0,4,6,2,-2,-7,-11],[1,0,1,4,5,1,-4,-9,-14],[2,1,2,4,4,-1,-7,-12,-16],[2,2,2,4,3,-3,-9,-14,-19],[2,2,2,2,0,-5,-12,-17,-21],[2,2,2,1,-2,-8,-14,-20,-24],[1,1,1,-1,-5,-11,-17,-22,-26],[0,1,0,-2,-7,-13,-19,-25,-28],[-1,0,-1,-4,-8,-14,-19,-24,-28],[-2,-2,-2,-5,-9,-13,-17,-21,-25],[-4,-3,-4,-6,-8,-11,-15,-18,-22],[-5,-4,-5,-6,-8,-10,-12,-15,-18],[-5,-5,-5,-6,-7,-9,-10,-12,-14],[-6,-5,-6,-6,-7,-7,-8,-10,-11],[-6,-6,-6,-6,-6,-6,-7,-8,-9],[-6,-6,-6,-6,-6,-6,-6,-6,-7],[-6,-6,-6,-6,-6,-6,-6,-6,-6],[-6,-6,-6,-6,-6,-6,-6,-6,-6],[-5,-5,-5,-6,-6,-6,-7,-7,-7],[-5,-5,-5,-6,-6,-7,-8,-9,-9],[-4,-4,-4,-4,-6,-8,-10,-11,-12],[-3,-4,-3,-2,-3,-9,-13,-14,-14],[-3,-5,-3,2,2,-10,-17,-17,-17],[1,-2,1,7,6,-11,-20,-20,-20],[8,5,8,13,10,-9,-22,-23,-23],[15,13,15,18,14,-3,-16,-22,-25],[21,20,21,21,14,2,-10,-18,-24],[24,24,24,22,13,3,-7,-15,-22],[20,20,20,18,12,2,-6,-13,-20],[10,10,10,10,6,0,-6,-11,-16],[0,0,0,-1,-3,-4,-7,-10,-13],[-10,-9,-10,-10,-10,-10,-9,-9,-9],[-19,-19,-19,-19,-17,-15,-12,-9,-6]];
const spline = t => { const i = Math.floor(t), u = t - i, v = 1 - u; return [i - 1, v * v * v / 6, (3 * u * u * u - 6 * u * u + 4) / 6, (3 * v * v * v - 6 * v * v + 4) / 6, u * u * u / 6]; };
function scanned(G, x, v, v0, dv) {
  const [i, ...a] = spline((x + 1.98) / .12), [j, ...b] = spline((v - v0) / dv), at = (k, n) => Math.min(n - 1, Math.max(0, k)); let o = 0;
  for (let p = 0; p < 4; p++) { const row = G[at(i + p, G.length)]; for (let q = 0; q < 4; q++) o += a[p] * b[q] * row[at(j + q, row.length)]; }
  return o / 1000;
}
/** Largura do rebaixo do farol a f metros à frente do aro: a borda de dentro e a de fora, medidas do centro do farol. */
const well = f => { const g = Math.max(0, f), out = plan(HEAD.x + f) - .014 - HEAD.z; return [-.126 + .018 * smooth(.16, .28, g) + .030 * Math.max(0, (g - .16) / .18) ** 2, (out + .108 - Math.hypot(out - .108, .012)) / 2]; };
/** Altura do capô, para-lamas e tampa traseira em um ponto da planta. filled: como se o rebaixo do farol não existisse. */
export function deckY(x, z, filled) {
  const a = Math.min(1, Math.abs(z) / .68);
  let y = centre(x) + (edge(x) - centre(x)) * a * a;
  if (x < -.9 || x > .6) y += scanned(SCAN_DECK, x, Math.abs(z), -.12, .12) * (x < 0 ? smooth(-.9, -1.1, x) : smooth(.6, .8, x));
  // Na cabine a soleira é uma faixa plana, na altura da borda, e a guarnição assenta nela
  if (x > -.95 && x < .62) y += (edge(x) - y) * smooth(.52, .62, Math.abs(z)) * smooth(-.95, -.8, x) * (1 - smooth(.5, .62, x));
  // Canto de cima da traseira: a tampa cai em arco até a lateral
  if (x < -1) { const d = Math.max(0, Math.abs(z) - .46) / .2; y -= rearward(x) * .016 * d * d; }
  // Farol: uma crista larga nasce no para-brisa, cresce até o aro e desce em rampa até o bico. Nela se abre um rebaixo de uma forma só,
  // um canal em U que começa no aro e acaba redondo pouco antes do para-choque; a borda é onde as duas superfícies se encontram
  if (x > .6) {
    const az = Math.abs(z), f = x - HEAD.x, d = az - HEAD.z;
    const grow = f < 0 ? Math.max(0, (x - .66) / (HEAD.x - .66)) : Math.max(0, 1 - f / .31);
    y += .104 * grow * Math.exp(-((d / (d < 0 ? .125 : .15 + .16 * smooth(1.15, HEAD.x, x))) ** 2));
    // Logo atrás do farol a chapa vira um arco em volta do aro, com a mesma folga em cima e dos dois lados
    if (f > -.36 && f < .2) { const w = d > 0 ? .40 : .48, cap = HEAD.y + .130 * (1 - w + w * Math.exp(-((Math.abs(d) / .1) ** 2.5))), o = y - cap; y -= (o + Math.hypot(o, .016)) / 2 * smooth(-.36, -.03, f) * (1 - smooth(.04, .2, f)) * smooth(-.18, -.10, d); }
    // A borda de fora começa a descer antes do farol e chega à frente da lente já abaixo dela, numa curva só
    y -= (.030 * smooth(-.10, .12, f) * (1 - smooth(.12, .34, f)) + .012 * Math.exp(-((f / .07) ** 2))) * smooth(.01, .09, d);
    if (f > -.05 && !filled) {
      // Gota: por dentro e por fora a parede desce quase reta; a de fora acompanha a quina do carro, sempre com um filete de chapa entre as duas
      const g = Math.max(0, f), [inner, outer] = well(f), half = Math.max(.012, (outer - inner) / 2);
      const e = d - (outer + inner) / 2, q = Math.abs(e) / half, steep = e < 0 ? 3.6 - 1.7 * smooth(.06, .28, f) : 4.4 - 1.6 * smooth(0, .16, f), floor = HEAD.y - .140 - .07 * f + .165 * q ** steep, over = y - floor;
      y -= (over + Math.hypot(over, .040 - .020 * smooth(-.05, .05, e) + (.002 + .048 * smooth(.04, -.04, e)) * smooth(.10, .28, g))) / 2 * smooth(-.035, .026, f - .032 * (1 - Math.sqrt(1 - Math.min(.98, q) ** 4))) ** 4; // a chapa passa por cima do farol e vira para baixo numa curva, sem quina
      const sag = .449 - y; y += (sag + Math.hypot(sag, .008)) / 2 * smooth(.12, .22, f); // o fundo segue reto até o para-choque, sem cova
    }
    // Borda acima do para-choque: uma linha só, paralela a ele de ponta a ponta, que sobe suave para o para-lama depois da quina
    if (x > NOSE - .27) {
      const u = (Math.max(0, (x - 1.105) / (NOSE - 1.105)) ** ROUND + (az / halfWidth(x)) ** ROUND) ** (1 / ROUND), h = NOSE - .15 - x, lane = filled ? 0 : Math.exp(-(((d + .02) / .11) ** 2)); // lane: onde o rebaixo se abre para o para-choque
      y += (.447 + .4 * (h + Math.hypot(h, .05)) * (1 - .85 * lane) - y) * smooth(.95, .995, u) * smooth(NOSE - .27, NOSE - .17, x);
    }
  }
  return y;
}

/**
 * Bolha que fecha o rebaixo do farol inteiro, do lado direito. rim é a borda, na chapa logo depois de onde o rebaixo acaba;
 * at(r, i) vai do meio, r = 0, até o ponto i da borda, r = 1, pela superfície que a carroceria teria sem o rebaixo. dome: quanto o meio sobe além dela.
 */
export function bubble(N, dome = .005) {
  const F = .13, D = -.02, K = [-3, -2, -1, 0, 1, 2, 3].map(k => Math.exp(-k * k / 5)), sum = K.reduce((a, b) => a + b);
  const even = l => l.map((_, i) => K.reduce((t, k, n) => t + k * l[(i + n - 3 + N) % N], 0) / sum), fill = (f, d) => deckY(HEAD.x + f, HEAD.z + d, true), deep = (f, d) => fill(f, d) - deckY(HEAD.x + f, HEAD.z + d);
  const dir = Array.from({ length: N }, (_, i) => [Math.cos(i / N * Math.PI * 2), Math.sin(i / N * Math.PI * 2)]), last = x => plan(x) - corner(x) - .001 - HEAD.z;
  let r = dir.map(([a, b]) => { let q = .03; while (q < .3 && deep(F + a * q, D + b * q) > .005) q += .001; return q + .007; }); const need = r; for (let k = 0; k < 12; k++) r = even(r).map((v, i) => k < 8 ? Math.max(v, need[i]) : v); const lack = Math.max(0, ...need.map((v, i) => v - .002 - r[i])); r = r.map(v => v + lack); // borda lisa, sem deixar nada do rebaixo de fora
  const f = r.map((v, i) => F + dir[i][0] * v), edge = r.map((v, i) => Math.min(D + dir[i][1] * v, last(HEAD.x + f[i]))), d = even(edge).map((v, i) => Math.max(v, edge[i] - .0015));
  const y = even(f.map((v, i) => Math.max(fill(v, d[i]), deckY(HEAD.x + v, HEAD.z + d[i])) + .0015)), gap = y.map((v, i) => v - fill(f[i], d[i]));
  return {
    rim: y.map((v, i) => [HEAD.x + f[i], v, HEAD.z + d[i]]), foot: y.map((v, i) => { const x = HEAD.x + f[i] + dir[i][0] * .008, z = HEAD.z + Math.min(d[i] + dir[i][1] * .008, last(x)); return [x, deckY(x, z) - .003, z]; }),
    at: (r, i) => { const v = F + (f[i] - F) * r, e = D + (d[i] - D) * r; return [HEAD.x + v, fill(v, e) + dome * (1 - r ** 6) + gap[i] * r ** 4, HEAD.z + e]; },
  };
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
    if (acc >= step * (step < .012 && raw[i][0] > HEAD.x - .19 && raw[i][0] < HEAD.x + .36 ? Math.abs(raw[i][0] - HEAD.x - .008) < .046 ? .11 : .45 : 1)) { /* malha mais fina em volta do farol */ out.push(raw[i]); acc = 0; }
  }
  if (acc > step / 3) out.push(raw[N]); else out[out.length - 1] = raw[N];
  return out.map((p, i) => {
    const a = out[i - 1] || [p[0], -out[1][1]], b = out[i + 1] || [p[0], -out[out.length - 2][1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return { x: p[0], z: p[1], nx: (a[1] - b[1]) / -l, nz: (a[0] - b[0]) / l };
  });
}

const bottom = curve([[-1.92, .366], [-1.43, .358], [-1.36, .295], [-.8, .262], [.8, .255], [1.3, .262], [1.45, .264], [1.66, .248], [NOSE, .226]]); // a saia da frente é uma faixa baixa, um pouco mais funda no meio, até a linha da placa
// Saia traseira: mais baixa no meio, atrás da placa, e sobe para os lados
const skirt = o => bottom(o.x) - .100 * smooth(-1.5, -1.84, o.x) * (1 - smooth(.34, .68, o.z));

/** Altura da borda de baixo da saia, atrás, na lateral z. */
const tailSkirt = z => skirt(contour(.4, 0, o => o.x < -1.6)[0].reduce((a, b) => Math.abs(b.z - z) < Math.abs(a.z - z) ? b : a));

/** Deslocamento lateral da parede: volume dos para-lamas, vinco e recuo inferior. */
const sillLine = x => .465 + .036 * (x + .56) / 1.27;
function sideOut(x, y, nz = 1) {
  let o = 0;
  const flare = (wx, amp, wide, r = Math.hypot(x - wx, y - .3)) => amp * Math.exp(-(((r - .37) / (r < .37 ? .2 : wide)) ** 2)) * smooth(.24, .42, y);
  // Atrás da roda traseira o arco do para-lama se alonga e some aos poucos, para a lateral seguir quase reta até a quina
  const back = (cy, k) => Math.hypot((x + 1.09) * (x < -1.09 ? k : 1), y - cy), fade = 1 - Math.min(1, Math.max(0, -1.18 - x) / .64) ** 1.15;
  o += flare(WHEEL.rear, .030, .15, back(.3, .62)) * fade + flare(WHEEL.front, .030, .09, Math.hypot(x - WHEEL.front, y - .3) - .022);
  // Aba do para-lama dianteiro: faixa em volta do arco que sai para cobrir o pneu
  o += .060 * (1 - .6 * smooth(1.0, .74, x) - .6 * smooth(1.22, 1.48, x)) * (1 - smooth(.397, .57, Math.hypot(x - 1.112, y - .29))) * smooth(.12, .26, y);
  o += .034 * Math.exp(-(((Math.hypot(x - 1.112, y - .29) - .379) / .036) ** 2)) * smooth(.12, .26, y); // vivo da aba, estreito, como no carro
  o += .060 * fade * (1 - smooth(.375, .55, back(.29, .62))) * smooth(.12, .26, y); // e a da roda traseira
  // Da cabine para a frente a lateral continua a linha do para-brisa: estreita em cima e abrindo para baixo
  o += .052 * (1 - smooth(.44, .82, y)) * smooth(-.3, .5, x) * (1 - smooth(1.15, 1.5, x));
  // Sulco lateral: nasce raso junto à roda dianteira, afunda para trás e termina num corte inclinado
  const line = sillLine(x), cut = -.545 - (line - y) * .14;
  o -= (.003 + .008 * smooth(.6, -.1, x) + .026 * smooth(.05, -.5, x)) * (1 - smooth(line - .012, line, y)) * smooth(cut - .008, cut + .026, x) * (1 - smooth(.70, .76, x));
  o -= .03 * (1 - smooth(.22, .36, y)) * smooth(1.38, 1.62, x);
  // Traseira vista de trás: mais larga no para-choque, fecha para cima e mais ainda para baixo, com o canto redondo
  const t = Math.max(0, .46 - y) / .14; // a saia desce em rampa a partir da faixa preta, como no escaneamento
  o -= smooth(-1.36, -1.6, x) * .037 * t + rearward(x) * .046 * (Math.max(0, y - .46) / .34) ** 1.7 * nz * nz;
  // Encaixe do farolete dianteiro: um rebaixo na quina, encostado no para-choque
  if (x > NOSE - .2) o -= .012 * smooth(NOSE - .186, NOSE - .178, x) * (1 - smooth(NOSE - .054, NOSE - .046, x)) * smooth(.252, .296, y) * (1 - smooth(.37, .39, y));
  return o - .012 * (1 - smooth(.27, .4, y)) + scanned(SCAN_SIDE, x, y, .16, .10);
}

/** Arco de cada roda na carroceria: centro em x e raio. */
export const ARCH = { front: [1.112, .366], rear: [-1.09, .352] };
/** Folga entre a aba do para-lama e o plano z: o menor valor em volta do arco da roda. */
export const archRoom = (axle, z) => Math.min(...[-.9, -.45, 0, .45, .9].map(a => { const [wx, r] = ARCH[axle], x = wx + (r + .012) * Math.sin(a), y = .29 + (r + .012) * Math.cos(a); return halfWidth(x) + sideOut(x, y) - z; }));
/** Alargamento dos para-lamas em (x, y), em metros: inteiro na aba e some em curva suave; quanto maior, mais longe se espalha. */
function spread(x, y, front, rear) {
  const at = (g, wx, fore, aft) => g && g * (1 - smooth(.37, .58 + .8 * g, Math.hypot((x - wx) * (x > wx ? fore : aft), y - .29)));
  return (at(front, ARCH.front[0], .92, .8) + at(rear, ARCH.rear[0], .8, .62) * (1 - smooth(-1.45, -1.82, x))) * smooth(.10, .24, y);
}
/**
 * Alargamento que falta para a chapa passar por fora do pneu também acima do arco, onde ele aparece quando o carro é rebaixado.
 * skin: malha da carroceria; (cx, cy): centro da roda visto da carroceria; out: lateral da roda.
 */
export function bury(skin, axle, cx, cy, out) {
  const P = skin.geometry.userData.base?.p ?? skin.geometry.attributes.position.array, [front, rear] = axle === 'front' ? [1, 0] : [0, 1]; let g = 0;
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2]; if (z < .58 || Math.abs(x - cx) > .33) continue;
    const r = Math.hypot(x - cx, y - cy); if (r > WHEEL.r + .012 || y < .5) continue;
    const gap = out + (r < WHEEL.r - .02 ? .012 : .002) + .008 - z; if (gap > 0) g = Math.max(g, gap / Math.max(.3, smooth(.5, .72, z) * (1 - smooth(.37, .58, Math.hypot((x - ARCH[axle][0]) * .92, y - .29)))));
  }
  return g;
}
/** Quanto o arco da roda precisa subir para o pneu caber na abertura; rise: quanto o pneu subiu em relação à carroceria. */
export const archLift = (axle, rise) => Math.max(0, WHEEL.y + rise + WHEEL.r + .014 - .29 - ARCH[axle][1]);
/** Subida do arco no ponto (x, y): quanto anda em x e em y. Inteira na borda de cima, some até os lados da roda e até o alto do para-lama; centra a abertura na roda, que não fica bem no meio do arco. */
function raise(x, y, up) {
  const d = [0, 0]; ['front', 'rear'].forEach((k, i) => {
    if (!up[i]) return; const [wx, r] = ARCH[k], w = smooth(0, .17, y - .29) * (1 - smooth(r, r + .26, Math.hypot(x - wx, y - .29)));
    d[0] += w * 1.3 * (WHEEL[k] - wx) * Math.min(1, up[i] / .06); d[1] += w * up[i];
  }); return d;
}
/** Puxa para fora os pontos já prontos de uma peça da carroceria e sobe o arco das rodas, junto com a direção da luz. Guarda a forma original: com zero, volta a ela. */
export function widen(root, front, rear, low = -1, up = [0, 0]) { // low: altura abaixo da qual a peça não mexe; up: subida do arco da frente e de trás
  root.updateMatrixWorld(true); const back = new THREE.Matrix4().copy(root.parent?.matrixWorld ?? new THREE.Matrix4()).invert(), E = .002, v = new THREE.Vector3(), n = new THREE.Vector3();
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh) return; const g = o.geometry, P = g.attributes.position, N = g.attributes.normal;
    const base = g.userData.base ??= { p: P.array.slice(), n: N.array.slice() }, m = new THREE.Matrix4().multiplyMatrices(back, o.matrixWorld), inv = m.clone().invert(), nm = new THREE.Matrix3().getNormalMatrix(m), ni = new THREE.Matrix3().getNormalMatrix(inv);
    P.array.set(base.p); N.array.set(base.n);
    if (front || rear || up[0] || up[1]) for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); const a = Math.abs(v.z); if (a < .5) continue;
      const s = Math.sign(v.z), k = smooth(.5, .72, a), f = v.y < low ? 0 : spread(v.x, v.y, front, rear), u = v.y < low ? [0, 0] : raise(v.x, v.y, up); if (!f && !u[1]) continue;
      const dx = s * k * (spread(v.x + E, v.y, front, rear) - f) / E, dy = s * k * (spread(v.x, v.y + E, front, rear) - f) / E, dz = f * (smooth(.5, .72, a + E) - k) / E;
      n.fromBufferAttribute(N, i).applyMatrix3(nm);
      if (u[1]) { // com o arco subindo, a direção da luz vem da deformação inteira, medida em volta do ponto
        const F = (x, y, b) => { const q = smooth(.5, .72, b), [p, h] = raise(x, y, up); return new THREE.Vector3(x + q * p, y + q * h, b + q * spread(x, y, front, rear)); }, o0 = F(v.x, v.y, a);
        const A = F(v.x + E, v.y, a).sub(o0), B = F(v.x, v.y + E, a).sub(o0), C = F(v.x, v.y, a + E).sub(o0), m3 = [n.x, n.y, s * n.z];
        n.crossVectors(B, C).multiplyScalar(m3[0]).addScaledVector(new THREE.Vector3().crossVectors(C, A), m3[1]).addScaledVector(new THREE.Vector3().crossVectors(A, B), m3[2]).normalize(); n.z *= s;
        n.applyMatrix3(ni).normalize(); N.setXYZ(i, n.x, n.y, n.z); v.set(v.x + k * u[0], v.y + k * u[1], v.z + s * k * f).applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); continue;
      }
      n.z /= 1 + dz; n.x -= dx * n.z; n.y -= dy * n.z; n.applyMatrix3(ni).normalize(); N.setXYZ(i, n.x, n.y, n.z);
      v.z += s * k * f; v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z);
    }
    P.needsUpdate = N.needsUpdate = true; g.boundingSphere = g.boundingBox = null;
  });
}

/** Painel traseiro rebaixado sob uma aba que acompanha a tampa e desce pelos cantos até o para-choque. */
const RECESS = .038;
function tailRecess(o, y, top) {
  if (o.x > -1.6) return 0;
  const r = .085, a = y - top + .034 + r, b = o.z - .664 + .055 * smooth(.58, .82, y) + r, d = Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r;
  return RECESS * (1 - smooth(-.016, .002, d)) * smooth(.514, .530, y);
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

/** Lugar de cada lanterna traseira: [lado, é a de dentro, centro, giro] e, para as embutidas, o recorte da fibra em coordenadas da peça. */
const LAMP_Y = c => c.tailFit === 'embutida' ? .628 : .632; // como no escaneamento, baixas no painel; acima delas fica a plaquinha
export function tailSeats(c) {
  const k = c.tail === 'kombi', list = [];
  for (const s of [1, -1]) for (const z of k ? [0] : [.398, .550]) {
    const { pos, turn } = k ? onTail(s, LAMP_Y(c), .322, .632) : onNose(LAMP_Y(c), s * z, 0, true);
    list.push({ s, inner: z === .398, pos, turn: k ? turn : turn + Math.PI / 2 });
  }
  const box = [[-.153, -.0585], [.153, -.0585], [.153, .0585], [-.153, .0585]], inside = roundPoly(box, .034);
  return { list, rim: k ? roundPolyPath(box, .034, 14) : Array.from({ length: 64 }, (_, i) => [.0735 * Math.cos(i * Math.PI / 32), .0735 * Math.sin(i * Math.PI / 32)]), inside: k ? inside : (x, y) => .0735 - Math.hypot(x, y) };
}

const outlines = {};
/** Linha da carroceria na altura y; usada também pelos para-choques. */
export function contour(y, off, filter, step = .03) {
  const half = (outlines[step] ??= outline(step)).filter(filter);
  const p = (o, s) => { const d = sideOut(o.x, y, o.nz) + off; return [o.x + o.nx * d, y, s * (o.z + o.nz * d)]; };
  return [half, p];
}

const HOODX = 1.728, HOOD = [[.862, -.455], [HOODX, -.365], [HOODX, .365], [.862, .455]];
const LIDR = .08, LID = [[-2.1, -.475], [-1.275, -.43], [-1.275, .43], [-2.1, .475]];
export const EXH = { y: .298, z: .46, r: .052 };
const cowlX = z => .797 - .170 * (z / .66) ** 2;

export function buildBody(M, c = {}) {
  const half = outline(.0115), n = half.length, C = 220, V = 76, A = 20; // A: fileiras do canto redondo entre o topo e a lateral
  const pos = [], idx = [];
  // Raio do canto entre o topo e a lateral: abre atrás da cabine e, na quina, fica menor que a curva vista de cima, para a chapa não dobrar sobre si
  const inner = half.map(o => { const c = corner(o.x), R = .076 + .104 * smooth(-1.04, -1.42, o.x) - .064 * smooth(-1.52, -1.79, o.x), r = c + (o.x < -1 ? Math.max(0, R - c) * Math.abs(o.nz) ** 1.5 : 0); return [o.x - o.nx * r, Math.max(0, o.z - o.nz * r), r]; });
  inner.forEach(([x, z]) => { for (let j = 0; j <= C; j++) { const t = (j / C) * 2 - 1, a = Math.abs(t), b = Math.sign(t) * (a < .28 ? a * 1.96 : .549 + .451 * (1.4 - .4 * (a - .28) / .72) * (a - .28) / .72); // colunas juntas na faixa dos faróis, e mais ainda do lado de fora, para a borda do rebaixo sair lisa
    pos.push(x, deckY(x, z * b), z * b); } });
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < C; j++) {
    // Cada quadrado é cortado pela diagonal que passa mais perto da forma: nas quinas do rebaixo do farol a outra deixaria um serrilhado
    const a = i * (C + 1) + j, b = a + 1, c = a + C + 1, d = c + 1, y = k => pos[3 * k + 1], near = Math.abs(pos[3 * a] - HEAD.x - .15) < .25, mid = near && deckY((pos[3 * a] + pos[3 * d]) / 2, (pos[3 * a + 2] + pos[3 * d + 2]) / 2);
    if (near && Math.abs((y(a) + y(d)) / 2 - mid) < Math.abs((y(b) + y(c)) / 2 - mid)) idx.push(a, b, d, a, d, c); else idx.push(a, b, c, b, d, c);
  }
  for (const s of [1, -1]) {
    const base = pos.length / 3;
    half.forEach((o, i) => {
      const [x, z, r] = inner[i], top = deckY(x, z), yb = skirt(o);
      for (let v = 1; v <= V; v++) {
        let off, y;
        if (v <= A) { const a = v / A * Math.PI / 2; off = r * Math.sin(a); y = top - r * .9 * (1 - Math.cos(a)); }
        else { // uma fileira da malha acompanha a linha do sulco, para o vinco sair nítido
          const y0 = top - r * .9, t = (v - A) / (V - A), k = .62, line = sillLine(o.x), w = smooth(-.95, -.75, o.x) * (1 - smooth(.8, .95, o.x));
          off = r; y = y0 + (yb - y0) * t;
          if (w) y += w * ((t < k ? y0 + (line - y0) * t / k : line + (yb - line) * (t - k) / (1 - k)) - y);
        }
        off += sideOut(o.x, y, o.nz) * Math.min(1, v / A) - tailRecess(o, y, top);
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
  // No topo a direção da luz sai da própria forma, não dos triângulos: é o que deixa as paredes do rebaixo do farol lisas
  const nor = shell.attributes.normal, E = .0015;
  for (let i = 1; i < n - 1; i++) for (let j = 2; j < C - 1; j++) {
    const k = i * (C + 1) + j, x = pos[3 * k], z = pos[3 * k + 2], dx = (deckY(x + E, z) - deckY(x - E, z)) / (2 * E), dz = (deckY(x, z + E) - deckY(x, z - E)) / (2 * E), l = Math.hypot(dx, 1, dz);
    nor.setXYZ(k, dx / l, -1 / l, dz / l); // a malha do topo é virada para baixo e a pintura vale dos dois lados
  }
  for (const [wx, r] of Object.values(ARCH)) shell = split(shell, (x, y) => Math.hypot(x - wx, y - .29) - r)[0];
  // Sulco na fibra por onde sai cada escapamento
  shell = split(shell, (x, y, z) => x < -1.6 ? Math.hypot(Math.abs(z) - EXH.z, Math.max(0, y - EXH.y)) - EXH.r : 1)[0];
  // Lanternas embutidas: a fibra é recortada um pouco maior que a peça e dobra para dentro
  const seats = c.tailFit === 'embutida' ? tailSeats(c) : null;
  if (seats) for (const { pos: [px, py, pz], turn } of seats.list) shell = split(shell, (x, y, z) => x > -1.8 ? 1 : -seats.inside((x - px) * Math.cos(turn) - (z - pz) * Math.sin(turn), y - py))[0];
  // Furo por onde entra cada farol, inclinado como ele, para a parede do fundo não aparecer atrás da lente
  shell = split(shell, (x, y, z) => { const f = x - HEAD.x, h = y - HEAD.y; return Math.abs(f) > .06 || y > deckY(HEAD.x - .024, z) - .006 ? 1 : Math.max(Math.hypot(h + .016, Math.abs(z) - HEAD.z) - .094, f - .034); })[0];
  // Abertura da cabine
  const open = roundPoly([[-1.075, -2], [2, -2], [2, 2], [-1.075, 2]], .001);
  shell = split(shell, (x, y, z) => {
    const w = halfWidth(x) - corner(x) - .012, a = Math.abs(z);
    const rear = open(x, z), side = w - a, front = cowlX(z) - x, r = .09;
    let d = Math.min(rear, side);
    if (rear < r && side < r) d = r - Math.hypot(r - rear, r - side);
    return y < deckY(x, z) - .02 ? 1 : -Math.min(d, front);
  })[0];
  const inHood = roundPoly(HOOD, .075), inLid = roundPoly(LID, LIDR);
  const upper = (f) => (x, y, z) => y > deckY(x, z) - .012 ? f(x, z) : -1;
  let [hood, rest] = split(shell, upper(inHood));
  // Tampa do motor: o teto dentro da junta, mais o rebordo que dobra na quina de trás
  const tailAt = z => half.reduce((m, o, k) => o.x < -1.8 && Math.abs(o.z - Math.abs(z)) < Math.abs(half[m].z - Math.abs(z)) ? k : m, n - 1), rim = Array.from({ length: 101 }, (_, i) => { const [x, , r] = inner[tailAt(i * .005)]; return [x, deckY(x, i * .005) - r * .9 - .034]; });
  const seamY = z => { const t = Math.min(99.999, Math.abs(z) / .005), i = Math.floor(t); return [0, 1].map(k => rim[i][k] + (rim[i + 1][k] - rim[i][k]) * (t - i)); };
  let lidSkin; [lidSkin, rest] = split(rest, (x, y, z) => x > -1.2 || Math.abs(z) > .5 ? -1 : Math.min(inLid(x, z), y - (x > -1.7 ? deckY(x, z) - .04 : seamY(z)[1])));
  const g = group(mesh(rest, M.paint)); g.children[0].name = 'Carroceria'; g.userData.bonnet = bonnet(M, hood, g);
  if (seats) for (const { pos, turn } of seats.list) {
    const loop = [...seats.rim, seats.rim[0]], cup = group(mesh(grid(loop.map(([x, y]) => [[x, y, .002], [x * .995, y * .995, -.004], [x * .99, y * .99, -.012]]), { flip: true }), M.paint), mesh(grid(loop.map(([x, y]) => [[x * .99, y * .99, -.012], [x * .985, y * .985, -.034]]), { flip: true }), M.under), mesh(grid(loop.map(([x, y]) => [[x, y, -.033], [0, 0, -.033]]), { flip: true }), M.under));
    cup.position.set(...pos); cup.rotation.y = turn; g.add(cup);
  }

  // Frestas do capô e da tampa do motor
  const on = ([x, z]) => [x, deckY(x, z) + .0005, z];
  const dense = (p, close) => p.flatMap((a, i) => {
    const b = p[(i + 1) % p.length]; if (!close && i === p.length - 1) return [a];
    const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .04));
    return Array.from({ length: k }, (_, j) => [a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k]);
  });
  g.add(mesh(tube(dense(roundPolyPath(HOOD, .075), true).map(on), .0028, { closed: true, seg: 260, radial: 5 }), M.gap));
  // A tampa do motor é parte do próprio contorno: a junta corre pelo teto, dobra a quina e segue por baixo do rebordo do painel
  const shoulder = (z, down) => { // ponto da quina traseira: 0 a 1 percorre a curva, depois desce em metros
    const k = tailAt(z), o = half[k], [x, , r] = inner[k], top = deckY(x, z), a = Math.min(1, down) * Math.PI / 2, y = top - r * .9 * (1 - Math.cos(a)) - Math.max(0, down - 1);
    return [x + o.nx * (r * Math.sin(a) + sideOut(o.x, y, o.nz) * Math.min(1, down) - tailRecess(o, y, top) + .0005), y, z];
  };
  const JOINT = .462, edgeX = inner[tailAt(JOINT)][0], fold = [0, .25, .5, .75, 1, 1.008, 1.014, 1.020, 1.027, 1.034].map(d => shoulder(JOINT, d)), side = s => fold.map(([x, y, z]) => [x, y, s * z]);
  const top = dense([[edgeX + .01, -JOINT], ...roundPolyPath(LID, LIDR).slice(9, 27), [edgeX + .01, JOINT]], false).filter(p => p[0] > edgeX + .004);
  const joint = mesh(tube([...side(-1).reverse(), ...top.map(on), ...side(1)], .0028, { seg: 320, radial: 6 }), M.gap); joint.name = 'Junta da tampa'; g.add(joint);
  g.add(mesh(tube(Array.from({ length: 61 }, (_, i) => shoulder((i / 30 - 1) * JOINT, 1.034)), .0034, { seg: 120, radial: 6 }), M.gap));
  { const [x, y] = shoulder(0, 1.046); g.add(mesh(new RoundedBoxGeometry(.010, .010, .05, 3, .003), M.steelDark, x - .003, y, 0)); } // trinco
  const lid = g.userData.lid = engineLid(M, lidSkin, g, { path: [...side(-1).reverse(), ...top.map(on), ...side(1)], shoulder, JOINT, seamY });
  // Dobradiças da tampa: duas folhas arredondadas, largas no pino e afinando até a ponta redonda
  const leaf = new THREE.Shape(); leaf.moveTo(0, -.021); leaf.bezierCurveTo(.016, -.021, .026, -.012, .046, -.0105); leaf.absarc(.046, 0, .0105, -Math.PI / 2, Math.PI / 2); leaf.bezierCurveTo(.026, .012, .016, .021, 0, .021);
  const leafG = new THREE.ExtrudeGeometry(leaf, { depth: .002, bevelSize: .002, bevelThickness: .002, bevelSegments: 4, curveSegments: 20 }).rotateX(-Math.PI / 2);
  for (const z of [-.3, .3]) {
    const px = -1.285, y = deckY(px, z);
    for (const s of [1, -1]) {
      const l = mesh(leafG, M.steelDark, px, y + .004, z); l.name = 'Dobradiça da tampa'; l.rotation.set(0, s > 0 ? 0 : Math.PI, Math.atan2(deckY(px + s * .05, z) - y, .05));
      const pin = mesh(new THREE.SphereGeometry(.0042, 16, 10).scale(1, .5, 1), M.steelDark, px + s * .04, deckY(px + s * .04, z) + .0085, z);
      if (s > 0) g.add(l, pin); else for (const o of [l, pin]) { o.position.sub(lid.position); lid.add(o); } // a folha de trás anda com a tampa
    }
    g.add(mesh(new THREE.CapsuleGeometry(.0062, .034, 8, 20).rotateX(Math.PI / 2), M.steelDark, px, y + .0075, z));
  }
  // Fundo escuro para fechar as caixas de roda e o assoalho
  g.add(mesh(new THREE.BoxGeometry(1.6, .05, .98), M.under, 0, .27, 0));
  g.add(mesh(new THREE.BoxGeometry(.56, .36, .96), M.under, WHEEL.rear, .42, 0));
  for (const s of [1, -1]) g.add(mesh(new THREE.BoxGeometry(.56, .36, .008), M.under, WHEEL.front, .42, s * .476)); // na frente o meio é o vão do tanque
  // Forro preto em arco por dentro de cada para-lama, da caixa de roda até perto da aba
  for (const [wx, r] of Object.values(ARCH).map(([x, r]) => [x, r + .007])) for (const s of [1, -1]) {
    const arc = Array.from({ length: 41 }, (_, i) => { const a = Math.PI * (i / 40 * 1.04 - .02), x = wx + r * Math.cos(a), y = .29 + r * Math.sin(a), o = half.reduce((p, q) => Math.abs(q.x - x) < Math.abs(p.x - x) ? q : p); return [[x, y, s * .46], [x, y, s * (o.z + sideOut(o.x, y, o.nz) - .014)]]; });
    const liner = mesh(grid(arc), M.under); liner.name = 'Forro do para-lama'; liner.castShadow = false; g.add(liner);
  }
  // Bujão preto atrás do sulco lateral, como no carro
  for (const s of [1, -1]) { const x = -.665, y = .312, o = half.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a), b = mesh(new THREE.CylinderGeometry(.013, .013, .008, 20).rotateX(Math.PI / 2), M.black, x, y, s * (o.z + sideOut(x, y))); g.add(b); }
  for (const s of [-1, 1]) { // forro do sulco de cada escapamento
    const half = [[1, -.02], ...Array.from({ length: 15 }, (_, i) => [Math.cos(Math.PI * i / 14), EXH.r * Math.sin(Math.PI * i / 14)]), [-1, -.02]], at = d => half.map(([c, h]) => { const z = s * EXH.z + EXH.r * c, low = tailSkirt(Math.abs(z)), y = Math.max(EXH.y + h, low + .001); return [onNose(y, z, 0, true).pos[0] + d, y, z]; });
    g.add(mesh(grid([at(0), at(.006), at(.05)]), M.paint), mesh(grid([at(.05), at(.3)]), M.under));
  }
  return g;
}

// ---- Para-brisa ----------------------------------------------------------
// As quinas de cima são arredondadas: SHIELD.r é o raio, SHIELD.len o comprimento do vidro ao longo da inclinação
const SHIELD = { r: .075, len: .485 };
/** Borda do vidro: ponto em t (0 base, 1 topo), recuo da quina e a direção de fora, que gira da lateral para cima. */
function glassL(t) {
  const c = Math.max(0, 1 - (1 - t) * SHIELD.len / SHIELD.r), cos = Math.sqrt(1 - c * c);
  return { x: .630 - .360 * t, y: .806 + .318 * t, z: .662 - .087 * t - SHIELD.r * (1 - cos), inset: SHIELD.r * (1 - cos), cos, sin: c };
}
export function glassPoint(u, t) { // u de -1 a 1, t de 0 (base) a 1 (topo)
  const { x, y, z } = glassL(t), bow = 1 - u * u;
  return [x + bow * (.145 - .075 * t), y + bow * (.022 + .035 * t), z * u];
}
/** Borda de cima do quadro, de uma quina à outra, descendo um pouco pelo canto redondo: é onde a capota se apoia. */
export function frameTop(u) {
  const flat = glassL(1).z, z = Math.abs(u) * (flat + SHIELD.r * .9); if (z <= flat) return glassPoint(Math.sign(u) * z / flat, 1);
  let t = 1; while (glassL(t).z < z) t -= .002; return glassPoint(Math.sign(u), t);
}
const pillarBack = curve([[0, .50], [.12, .487], [.35, .408], [.7, .300], [1, .200]]);
/** Face de fora da coluna do para-brisa: t de 0 (pé) a 1 (topo), k de 0 (vidro) a 1 (cabine), s o lado. */
export function pillar(t, k, s = 1) {
  const { x, y, z, inset, cos, sin } = glassL(t), xb = pillarBack(t), yb = .70 + (1.127 - .70) * Math.pow(t, .8), zb = .705 - .125 * Math.pow(t, .9) - inset;
  const o = .004 * (1 - k) + .02 * Math.sin(k * Math.PI), f = (1 - smooth(0, .15, t)) * (1 - k) ** 2; // f: no pé, a coluna abre para a frente e se funde com a chapa
  return [x + .012 + (xb - x - .012) * k + .04 * f, y + (yb - y) * k + o * sin - .024 * f, s * (z + (zb - z) * k + o * cos)];
}
export function buildWindshield(M) {
  const g = group(), U = 28, T = 24, dense = k => 1 - (1 - k) ** 2; // mais pontos perto do topo, onde está a curva
  const rows = []; for (let i = 0; i <= T; i++) rows.push(Array.from({ length: U + 1 }, (_, j) => glassPoint(j / U * 2 - 1, dense(i / T))));
  const glass = mesh(grid(rows), M.glass); glass.castShadow = false; glass.name = 'Vidro'; g.add(glass);
  const rest = (u, t) => glassPoint(u, t + .034 * smooth(.45, .8, Math.abs(u)) * (1 - smooth(.05, .2, t))); // a borracha assenta na chapa, que sobe para os lados
  const up = s => rows.slice(4).map(r => r[s > 0 ? U : 0]), foot = roundPolyPath([[-1, 0], [1, 0], [1, 1], [-1, 1]], .09, 6).filter(p => p[1] < .2).sort((a, b) => a[0] - b[0]).map(p => rest(...p));
  const path = [...foot.slice(0, 7), ...Array.from({ length: 7 }, (_, i) => rest(-.78 + .26 * i, 0)), ...foot.slice(-7), ...up(1), ...rows[T].slice(1, -1).reverse(), ...up(-1).reverse()];
  const clean = path.filter((p, i) => !i || Math.hypot(...p.map((v, n) => v - path[i - 1][n])) > .002);
  g.add(mesh(tube(clean, .013, { closed: true, seg: 260 }), M.rubber));
  // Moldura: uma faixa só, que sobe por uma coluna, faz a quina redonda, atravessa o topo e desce pela outra
  const side = (t, s) => Array.from({ length: 9 }, (_, j) => pillar(t, j / 8, s));
  const K = 30, rail = Array.from({ length: K + 1 }, (_, i) => dense(i / K)), end = side(1, 1), e = glassPoint(1, 1);
  const across = Array.from({ length: 23 }, (_, i) => { const p = glassPoint(1 - (i + 1) / 12, 1); return end.map(q => [p[0] + q[0] - e[0], p[1] + q[1] - e[1], p[2]]); });
  const sunk = s => side(0, s).map(([x, y, z]) => [x - .004, y - .07, z + s * .004]); // o pé da coluna entra na carroceria
  const frame = [sunk(1), ...rail.map(t => side(t, 1)), ...across, ...rail.slice().reverse().map(t => side(t, -1)), sunk(-1)];
  const band = mesh(grid(frame), M.paint); band.name = 'Moldura do para-brisa'; g.add(band);
  g.add(mesh(metric(tube(frame.slice(1, -1).map(r => { const p = r[8], a = glassL(Math.min(1, Math.max(0, (p[1] - .70) / .427) ** 1.25)); return [p[0] - .008, p[1] - .008 * a.sin, p[2] - Math.sign(p[2]) * .008 * a.cos]; }), .0175, { radial: 16, seg: 240 }), .09), M.trim));
  for (let i = 1; i < 10; i++) { const p = glassPoint((i / 5 - 1) * 1.02, 1); g.add(mesh(new THREE.SphereGeometry(.006, 8, 6), M.chrome, p[0] - .022, p[1] + .022, p[2])); }
  // Limpadores parados na base do vidro: eixo redondo, braço afilado e palheta com suporte e borracha, que segue a curva do vidro
  const V = (a, b) => new THREE.Vector3(a[0] - b[0], a[1] - b[1], a[2] - b[2]), normal = (u, t) => V(glassPoint(u + .01, t), glassPoint(u - .01, t)).cross(V(glassPoint(u, t + .01), glassPoint(u, t - .01))).normalize().multiplyScalar(-1);
  const facing = normal(0, .3).x > 0 ? 1 : -1, on = (u, t, d) => new THREE.Vector3(...glassPoint(u, t)).addScaledVector(normal(u, t), d * facing);
  // Barra de seção arredondada ao longo de uma curva: largura e espessura em metros, de 0 a 1 no comprimento
  const bar = (at, up, w, h, n = 28) => {
    const c = Array.from({ length: n + 1 }, (_, i) => at(i / n)), R = c.map((p, i) => {
      const t = c[Math.min(n, i + 1)].clone().sub(c[Math.max(0, i - 1)]).normalize(), N = up(i / n).clone().addScaledVector(t, -up(i / n).dot(t)).normalize(), B = t.clone().cross(N), k = i / n;
      return Array.from({ length: 13 }, (_, j) => { const a = j / 12 * Math.PI * 2, q = v => Math.sign(v) * Math.abs(v) ** .5; return p.clone().addScaledVector(B, q(Math.cos(a)) * w(k) / 2).addScaledVector(N, q(Math.sin(a)) * h(k) / 2).toArray(); });
    });
    const tip = (r, p) => r.map(() => p.toArray()); return grid([tip(R[0], c[0]), ...R, tip(R[n], c[n])], { flip: true });
  };
  for (const pivot of [-.06, .60]) {
    const uv = k => [pivot - .03 - .58 * k, .085 + .05 * k], nor = k => normal(...uv(k)).multiplyScalar(facing), along = d => k => on(...uv(k), typeof d === 'function' ? d(k) : d), wiper = group(); wiper.name = 'Limpador';
    const arch = (a, b, lo, hi) => k => on(...uv(a + (b - a) * k), lo + (hi - lo) * Math.sin(Math.PI * k) ** .6);
    wiper.add(mesh(bar(along(.0045), nor, () => .0032, () => .0085, 48), M.rubber), mesh(bar(along(.0098), nor, () => .0075, () => .0026, 48), M.steelDark));
    for (const [a, b] of [[.05, .36], [.64, .95]]) wiper.add(mesh(bar(arch(a, b, .0105, .0165), k => nor(a + (b - a) * k), () => .0062, () => .003), M.black));
    wiper.add(mesh(bar(arch(.2, .8, .0165, .0235), k => nor(.2 + .6 * k), k => .0062 + .003 * Math.sin(Math.PI * k), () => .0034), M.black));
    // Eixo na chapa, ao pé do vidro
    const base = glassPoint(pivot, 0), px = base[0] + .045, foot = new THREE.Vector3(px, deckY(px, base[2]), base[2]), lean = new THREE.Vector3(.3, 1, 0).normalize();
    const hub = mesh(new THREE.LatheGeometry([[.021, -.004], [.021, .003], [.016, .006], [.0125, .008], [.0125, .020], [.0145, .021], [.0145, .031], [.0115, .0355], [.005, .0375], [0, .038]].map(p => new THREE.Vector2(...p)), 32), M.black, ...foot.toArray()); hub.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lean);
    const mid = on(...uv(.5), .0265), start = foot.clone().addScaledVector(lean, .027), arm = new THREE.CatmullRomCurve3([start, start.clone().lerp(mid, .3).addScaledVector(nor(.2), .010), start.clone().lerp(mid, .7).addScaledVector(nor(.4), .012), mid]);
    wiper.add(hub, mesh(bar(k => arm.getPointAt(k), k => lean.clone().lerp(nor(.3), k), k => .0165 - .0095 * k, k => .0085 - .004 * k, 36), M.black), mesh(new THREE.SphereGeometry(.0055, 14, 10), M.steelDark, ...mid.toArray()));
    g.add(wiper);
  }
  // Retrovisor interno
  const m = glassPoint(0, .86);
  const pill = (h, w, r) => new THREE.Shape(roundPolyPath([[-w, -h], [w, -h], [w, h], [-w, h]], r, 14).map(([z, y]) => new THREE.Vector2(z, y * (1 + .07 * (1 - (z / w) ** 2)))));
  const mir = mesh(new THREE.ExtrudeGeometry(pill(.026, .097, .019), { depth: .010, bevelSize: .005, bevelThickness: .005, bevelSegments: 5 }).translate(0, 0, -.005).rotateY(-Math.PI / 2), M.rubber, m[0] - .085, m[1] - .02, 0); mir.rotation.z = -.15; g.add(mir);
  const face = mesh(new THREE.ShapeGeometry(pill(.0245, .0945, .018)).rotateY(-Math.PI / 2), M.mirror, m[0] - .0955, m[1] - .0216, 0); face.rotation.z = -.15; g.add(face);
  g.add(mesh(tube([[m[0] - .075, m[1], 0], [m[0] - .03, m[1] + .03, 0]], .006), M.rubber));
  return g;
}

// ---- Santantônio e acabamento preto da cabine ----------------------------
export const hoopFront = curve([[.80, -.390], [.9, -.430], [1.0, -.464], [1.1, -.493], [1.19, -.516]]);
export function buildHoop(M) {
  // A barra de cima é um arco leve, mais alto no centro, como a moldura do para-brisa
  const path = [[.700, .80], [.682, .88], [.658, .97], [.628, 1.05], [.606, 1.100], [.575, 1.135], [.51, 1.157], [.36, 1.179], [.18, 1.190], [0, 1.193]];
  const full = [...path, ...path.slice(0, -1).reverse().map(([z, y]) => [-z, y])];
  const c = new THREE.CatmullRomCurve3(full.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal');
  const xr = curve([[.80, -1.07], [.875, -.98], [.90, -.80], [.98, -.712], [1.06, -.674], [1.13, -.648], [1.19, -.632]]);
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

/** Chapa de uma tampa com forro e espessura, presa a um eixo de dobradiça, e as ferramentas para o reforço de dentro. */
function panel(skin, mat, [hx, hy], name) {
  const lid = group(), T = .010; lid.name = name; lid.position.set(hx, hy, 0);
  const local = m => { m.position.x -= hx; m.position.y -= hy; lid.add(m); return m; }, P = skin.attributes.position.array, N = skin.attributes.normal.array, I = skin.index.array;
  const under = P.map((v, i) => v + N[i] * T); local(mesh(skin, mat)).name = 'Chapa da tampa';
  local(mesh(geometry([...under], Array.from(I, (_, i) => I[i - i % 3 + 2 - i % 3]), Array.from(N, v => -v)), mat));
  const seen = new Map(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3], e = a < b ? a + '_' + b : b + '_' + a; seen.set(e, seen.has(e) ? null : [a, b]); }
  const rp = [], ri = []; for (const e of seen.values()) if (e) { const [a, b] = e, o = rp.length / 3; for (const [Q, i] of [[P, a], [P, b], [under, a], [under, b]]) rp.push(Q[3 * i], Q[3 * i + 1], Q[3 * i + 2]); ri.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); }
  local(mesh(geometry(rp, ri), mat));
  // Reforço por dentro: uma calha em volta e duas travessas, mais o pino que entra no trinco
  const rib = (pts, closed) => { const q = closed ? [...pts, pts[0], pts[1]] : pts; return grid(q.slice(0, closed ? -1 : undefined).map(([x, z], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l; return [[-.030, 0], [-.024, .003], [-.017, .012], [-.010, .0145], [.010, .0145], [.017, .012], [.024, .003], [.030, 0]].map(([d, h]) => [x + nx * d, deckY(x + nx * d, z + nz * d) - T - h, z + nz * d]); })); };
  const fine = (a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]);
  const around = (box, r) => { const loop = roundPolyPath(box, r, 10); return loop.flatMap((p, i) => { const q = loop[(i + 1) % loop.length], k = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / .03)); return Array.from({ length: k }, (_, j) => [p[0] + (q[0] - p[0]) * j / k, p[1] + (q[1] - p[1]) * j / k]); }); };
  return { lid, local, rib, fine, around, T };
}

/** Eixo da tampa dianteira: ela gira pela borda da frente, junto ao para-choque, como nas fotos. */
export const NOSEHINGE = [HOODX, deckY(HOODX, 0) + .003];
/** Tampa dianteira; em g ficam o rebaixo com a borda virada e o vão do tanque. */
function bonnet(M, skin, g) {
  const { lid, local, rib, fine, around, T } = panel(skin, M.hood, NOSEHINGE, 'Tampa do tanque');
  const box = [[.945, -.375], [1.648, -.292], [1.648, .292], [.945, .375]]; local(mesh(rib(around(box, .05), true), M.hood)); for (const s of [1, -1]) local(mesh(rib(fine([.975, s * .10], [1.618, s * .215])), M.hood));
  const kx = .935, ky = deckY(kx, 0) - T; local(mesh(new THREE.CylinderGeometry(.0055, .0055, .050, 20), M.chrome, kx, ky - .025, 0)); local(mesh(new THREE.SphereGeometry(.0085, 20, 14), M.chrome, kx, ky - .050, 0)); local(mesh(new THREE.CylinderGeometry(.018, .018, .006, 28), M.steelDark, kx, ky - .004, 0));
  // Rebaixo onde a tampa assenta: o contorno de fora e o da abertura têm os mesmos pontos, ligados um a um
  const IN = [[.917, -.397], [1.671, -.312], [1.671, .312], [.917, .397]], A = roundPolyPath(HOOD, .075, 12), B = roundPolyPath(IN, .060, 12), ring = [], mix = (p, q, t) => p.map((v, i) => v + (q[i] - v) * t);
  A.forEach((p, i) => { const j = (i + 1) % A.length, k = Math.max(1, Math.ceil(Math.hypot(A[j][0] - p[0], A[j][1] - p[1]) / .02)); for (let m = 0; m < k; m++) ring.push([mix(p, A[j], m / k), mix(B[i], B[j], m / k)]); }); ring.push(ring[0]);
  const low = .017, shelf = mesh(grid(ring.map(([a, b]) => [[0, -.001], [.01, -low * .6], [.03, -low], [.35, -low], [.72, -low], [.84, -low + .004], [.93, -low + .0055], [1, -low + .003], [1.02, -low - .004], [1.03, -low - .034]].map(([t, h]) => { const [x, z] = mix(a, b, t); return [x, deckY(x, z) + h, z]; }))), M.paint); shelf.name = 'Rebaixo da tampa do tanque'; g.add(shelf);
  for (const z of [-.24, 0, .24]) { const x = 1.700, y = deckY(x, z) - low; g.add(mesh(new THREE.CylinderGeometry(.011, .011, .002, 24), M.chrome, x, y + .001, z), mesh(new THREE.CylinderGeometry(.0062, .0062, .006, 6), M.chrome, x, y + .004, z)); } // parafusos da dobradiça
  // Vão: paredes que seguem a abertura por fora, até o fundo
  const wall = ring.map(([a, b]) => { const [x, z] = mix(b, a, .30), y = deckY(x, z) - low - .004; return [[x, y, z], [x, (y + .33) / 2, z], [x, .33, z]]; }); g.add(mesh(grid(wall), M.bay), mesh(new THREE.BoxGeometry(.80, .008, .84), M.bay, 1.290, .33, 0));
  return lid;
}

/** Eixo das dobradiças da tampa do motor, no alto da carroceria. */
export const HINGE = [-1.285, deckY(-1.285, .3) + .0075];
/** Tampa do motor com forro, espessura e reforço, girando nas dobradiças; em g ficam o rebaixo onde ela assenta, a abertura e o cofre. */
function engineLid(M, skin, g, { path, shoulder, JOINT, seamY }) {
  const { lid, local, rib, fine, around, T } = panel(skin, M.paint, HINGE, 'Tampa do motor');
  // Por dentro, como no carro: liso, com um degrau de lado a lado perto das dobradiças, parafusos e a chapa do pino no meio da ponta
  local(mesh(rib(fine([-1.415, -.400], [-1.415, .400], 60)), M.paint));
  const kx = -1.803, ky = deckY(kx, 0) - T; local(mesh(new RoundedBoxGeometry(.046, .005, .088, 3, .002), M.steelDark, kx, ky - .002, 0)); local(mesh(new THREE.TorusGeometry(.013, .003, 12, 36).rotateX(Math.PI / 2), M.chrome, kx, ky - .006, 0)); local(mesh(new THREE.CylinderGeometry(.0055, .0055, .046, 20), M.chrome, kx, ky - .025, 0)); local(mesh(new THREE.SphereGeometry(.0085, 20, 14), M.chrome, kx, ky - .048, 0));
  for (const [x, z] of [[kx, .033], [kx, -.033], [-1.322, .28], [-1.322, .32], [-1.322, -.28], [-1.322, -.32], [-1.57, 0], [-1.65, 0]]) local(mesh(new THREE.SphereGeometry(.0055, 16, 10).scale(1, .5, 1), M.steelDark, x, deckY(x, z) - T - (x === kx ? .005 : .0005), z));

  // Rebaixo: raso na frente e fundo atrás, onde encontra o painel das lanternas; no meio, a abertura com a borda virada
  const ledge = (x, z) => { const [ex, ey] = seamY(Math.min(JOINT, Math.abs(z))), u = Math.min(1, Math.max(0, (-1.275 - x) / (-1.275 - ex))); return (deckY(Math.max(x, ex), z) - .020) * (1 - u) + ey * u; };
  { // aba dobrada para dentro em volta da tampa: rasa nas dobradiças e mais funda para trás, onde o rebaixo é mais fundo
    const e = path.slice(10, -10), lip = e.map((p, i) => { const a = e[Math.max(0, i - 1)], b = e[Math.min(e.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, nx = -(b[2] - a[2]) / l, nz = (b[0] - a[0]) / l, k = (p[0] + nx * .01 + 1.6) ** 2 + (p[2] + nz * .01) ** 2 < (p[0] + 1.6) ** 2 + p[2] ** 2 ? 1 : -1, at = d => [p[0] + k * nx * d, p[2] + k * nz * d], d0 = Math.min(.046, Math.max(.008, deckY(p[0], p[2]) - ledge(p[0], p[2]) - .005)); return [[.003, .002], [.003, d0 - .003], [.005, d0], [.014, d0], [.017, d0 - .003], [.020, T]].map(([d, h]) => { const [x, z] = at(d); return [x, deckY(x, z) - h, z]; }); });
    local(mesh(grid(lip), M.paint)).name = 'Aba da tampa';
  }
  const rear = Array.from({ length: 78 }, (_, i) => shoulder(JOINT * (1 - (i + 1) / 39.5), 1.0345)), ring = []; for (const list of [path, rear]) list.forEach((p, i) => { const q = list[i + 1]; ring.push([p, list === rear]); if (q) { const k = Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / .014); for (let j = 1; j < k; j++) ring.push([p.map((v, m) => v + (q[m] - v) * j / k), list === rear]); } });
  const back = seamY(JOINT)[0], sill = path[0], foot = p => p[0] < back ? sill[1] : Math.min(p[1], ledge(p[0], p[2])), tuck = p => p[0] < back && Math.abs(p[2]) >= JOINT - 1e-6 ? sill[0] + .004 : p[0] + (p[0] < back ? .003 : 0);
  // Na quina de trás a parede acompanha a dobra por dentro da fibra, sem descer reta para fora dela
  const wall = path.map(p => { const y = foot(p); if (p[0] < back) return [[p[0] + .003, p[1] - .001, p[2]], [(p[0] + .003 + back) / 2, (p[1] + y) / 2, p[2] * .9985], [back, y, p[2] * .997]]; return [[p[0], p[1] - .001, p[2]], [p[0], (p[1] + y) / 2, p[2] * .9985], [p[0], y, p[2] * .997]]; }); g.add(mesh(grid(wall), M.paint));
  const X = [-1.742, -1.325], near = ([x, , z]) => { const R = x > -1.5 ? .085 : .018, Z = .408 - .018 * Math.min(1, Math.max(0, (x - X[0]) / (X[1] - X[0]))), cx = Math.min(X[1] - R, Math.max(X[0] + R, x)), cz = Math.min(Z - R, Math.max(R - Z, z)), d = Math.hypot(x - cx, z - cz) || 1; return [cx, cz, (x - cx) / d, (z - cz) / d, R]; };
  const edgeOf = [[.016, 0], [.011, .0045], [.005, .0055], [0, .003], [-.0025, -.003], [-.003, -.030]], loops = [...ring, ring[0]].map(([p]) => { const [cx, cz, nx, nz, R] = near(p), y0 = foot(p), at = (d, h) => { const x = cx + nx * (R + d), z = cz + nz * (R + d); return [x, ledge(x, z) + h, z]; }; return [[tuck(p), y0, p[2] * .997], ...edgeOf.map(([d, h]) => at(d, h))]; });
  const shelf = mesh(grid(loops), M.paint); shelf.name = 'Rebaixo da tampa'; g.add(shelf);
  { // trinco dourado no meio da faixa de trás, como nas fotos
    const x = -1.803, y = ledge(x, 0), cup = new THREE.LatheGeometry([[.007, -.004], [.009, .004], [.013, .009], [.019, .0095], [.021, .006], [.022, 0]].map(p => new THREE.Vector2(...p)), 40), t = group(mesh(new THREE.CylinderGeometry(1, 1, .003, 56).scale(.026, 1, .046), M.brass, 0, .0015, 0), mesh(cup, M.brass, 0, .003, 0), mesh(new THREE.CircleGeometry(.008, 24).rotateX(-Math.PI / 2), M.under, 0, .0032, 0));
    for (const b of [1, -1]) t.add(mesh(new THREE.SphereGeometry(.0052, 16, 8).scale(1, .55, 1), M.steelDark, 0, .0032, b * .034)); t.position.set(x, y, 0); t.rotation.z = -.12; g.add(t);
  }
  // Cofre: paredes escuras dos lados, na frente e atrás do painel, e o fundo
  const box2 = (w, h, d, x, y, z) => g.add(mesh(new THREE.BoxGeometry(w, h, d), M.bay, x, y, z));
  box2(.008, .46, .92, -1.322, .605, 0); for (const s of [1, -1]) g.add(mesh(grid(Array.from({ length: 25 }, (_, i) => { const x = -1.322 - .50 * i / 24; return [[x, ledge(x, .44) - .012, s * .440], [x, .385, s * .450]]; })), M.bay)); box2(.52, .008, .92, -1.58, .385, 0);
  g.add(mesh(grid(Array.from({ length: 41 }, (_, i) => { const z = .46 * (i / 20 - 1), [x, y] = shoulder(z, 1.06); return [[x + .035, y + .010, z], [x + .030, y - .06, z], [x + .030, .385, z]]; })), M.bay));
  return lid;
}

/** Contorno da cabine: [x, y, z, normal x, normal z] começando na coluna direita. */
export function rimPath() {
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
  g.add(soft(new THREE.BoxGeometry(.02, .48, 1.3), .75, .50, 0));
  g.add(soft(new RoundedBoxGeometry(.32, .26, 1.18, 4, .03), -.9, .42, 0));        // prateleira traseira
  const tunnel = soft(new THREE.CylinderGeometry(.09, .11, 1.5, 32, 1, false, 0, Math.PI * 2), -.02, .31, 0);
  tunnel.rotation.z = Math.PI / 2; g.add(tunnel);
  return g;
}
