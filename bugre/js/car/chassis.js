// Mecânica embaixo da carroceria: plataforma de Fusca encurtada, câmbio, eixos, suspensão, freios e direção. Só é montada quando a carroceria fica transparente.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EXH, WHEEL } from './body.js';
import { grid, group, lathe, mesh, smooth, tube } from './geom.js';
import { wheelOut } from './parts.js';

const TAU = Math.PI * 2, V = (...p) => new THREE.Vector3(...p), Y = V(0, 1, 0);
const soft = (w, h, d, r = .005) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * .49, h * .49, d * .49));
/** Cilindro entre dois pontos; r2 é o raio na ponta b. */
function rod(m, a, b, r, r2 = r, seg = 28) { const A = V(...a), B = V(...b), o = mesh(new THREE.CylinderGeometry(r2, r, A.distanceTo(B), seg), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(Y, B.sub(A).normalize()); return o; }
/** Casca ao longo de X: cada seção é [x, centro y, meia altura, meia largura, quadratura]. */
const loft = list => grid(list.map(([x, cy, h, w, n = 2.6]) => Array.from({ length: 49 }, (_, i) => { const a = i / 48 * TAU, p = v => Math.sign(v) * Math.abs(v) ** (2 / n); return [x, cy + h * p(Math.sin(a)), w * p(Math.cos(a))]; })));
/** Torneado com o eixo na largura do carro, para o lado s. */
const turned = (m, pairs, x, y, s) => { const o = mesh(lathe(pairs, 64), m, x, y, 0); if (s < 0) o.rotation.y = Math.PI; return o; };
/** Peça comprida de chapa entre dois pontos, com altura h e espessura t. */
function blade(m, a, b, h, t) { const A = V(...a), B = V(...b), o = mesh(soft(A.distanceTo(B), h, t, .004), m); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(V(1, 0, 0), B.sub(A).normalize()); return o; }

/** Altura e inclinação da carroceria sobre as rodas, com cada ponta rebaixada do seu tanto. */
export function stance(c) { const f = -c.dropF / 100, r = -c.dropR / 100; return { y: (f + r) / 2, angle: Math.atan2(f - r, WHEEL.front - WHEEL.rear) }; }

const BEAM = { x: 1.265, hi: .322, lo: .195 }, TORSION = { x: -.70, y: .300 };

/** Chapa plana recortada: contorno e furos em [a, b], com espessura t, centrada no plano. */
function plate(m, pts, holes, t) {
  const path = (l, P) => { const p = new P(); l.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y)); p.closePath(); return p; }, shape = path(pts, THREE.Shape);
  for (const h of holes) shape.holes.push(h.length === 3 && !Array.isArray(h[0]) ? new THREE.Path().absarc(h[0], h[1], h[2], 0, TAU, true) : path(h, THREE.Path));
  return mesh(new THREE.ExtrudeGeometry(shape, { depth: t - .002, bevelEnabled: true, bevelThickness: .001, bevelSize: .001, bevelSegments: 2, curveSegments: 28 }).translate(0, 0, .001 - t / 2), m);
}

/* Suspensão Mekatron, pelas fotos dos anúncios do fabricante (sem medidas publicadas: as cotas foram ajustadas à plataforma do Bugre).
   Na frente, dois triângulos por lado, molas sobre os amortecedores e caixa de direção de cremalheira. Atrás, o semieixo continua
   oscilante, com um braço de chapa no lugar do facão, uma travessa por cima do câmbio e molas sobre os amortecedores. */
const MEK = { hi: .345, lo: .205, x0: 1.215, x1: 1.040, z: .365, top: [1.128, .515, .405], rack: [.985, .392], cross: [-1.020, .572], coil: [-1.085, .552, .432] };
/** Mola sobre o amortecedor: a é o olhal de baixo e b o de cima; o comprimento acompanha o rebaixamento. axis é a direção dos parafusos. */
function coilover(M, a, b, axis) {
  const A = V(...a), up = V(...b).sub(A), L = up.length(), g = group(), turns = 7, at = (k0, k1, r0, r1, m, n = 40) => { const o = mesh(new THREE.CylinderGeometry(r1, r0, L * (k1 - k0), n), m, 0, L * (k0 + k1) / 2, 0); g.add(o); };
  at(.07, .55, .0205, .0205, M.engAlu); at(.55, .95, .0065, .0065, M.chrome, 24); at(.03, .09, .012, .0205, M.engAlu); at(.19, .215, .035, .035, M.engAlu); at(.165, .185, .030, .030, M.engAlu, 8); at(.885, .915, .036, .036, M.engAlu); at(.915, .955, .034, .014, M.engAlu);
  for (let i = 0; i < 9; i++) at(.225 + i * .034, .232 + i * .034, .0222, .0222, M.engAlu); // rosca do ajuste de altura
  const lo = .215 * L + .005, hi = .885 * L - .005, n = turns * 14; g.add(mesh(tube(Array.from({ length: n + 1 }, (_, i) => { const t = i / n, q = t * turns * TAU, e = t + .035 * Math.sin(t * TAU) * -1; return [.0325 * Math.cos(q), lo + (hi - lo) * e, .0325 * Math.sin(q)]; }), .0052, { seg: n * 3, radial: 10 }), M.suspYellow));
  g.position.copy(A); g.quaternion.setFromUnitVectors(Y, up.normalize()); const d = V(...axis).multiplyScalar(.016).toArray(), ends = [a, b].flatMap(p => { const q = k => p.map((v, i) => v + d[i] * k); return [rod(M.rubber, q(-1), q(1), .0165), rod(M.steelDark, q(-1.5), q(1.5), .0065, .0065, 12)]; });
  const out = group(g, ...ends); out.name = 'Mola Mekatron'; out.userData.length = L; return out;
}
/** Estrutura da frente: dois tubos, a chapa do meio, as torres furadas e a cremalheira. */
function mekFrame(M, add) {
  const F = M.mechFrame, B = M.suspBlue, iron = M.steelDark, { hi, lo, x0, x1, z: pz, top, rack: [rx, ry] } = MEK, bx = BEAM.x;
  for (const y of [hi, lo]) add(rod(F, [bx, y, -.372], [bx, y, .372], .024, .024, 40));
  const tri = (a, b, c) => [a, b, c], front = plate(F, [[-.165, lo - .006], [.165, lo - .006], [.165, hi + .006], [-.165, hi + .006]], [tri([-.140, .232], [-.050, .232], [-.140, .318]), tri([-.118, .320], [-.028, .320], [-.028, .234]), tri([.140, .232], [.050, .232], [.140, .318]), tri([.118, .320], [.028, .320], [.028, .234])], .005); front.rotation.y = -Math.PI / 2; front.position.x = bx + .026; add(front);
  for (const z of [-.150, .150]) for (const y of [hi, lo]) add(rod(iron, [bx + .024, y, z], [bx + .035, y, z], .008, .008, 6));
  for (const z of [-.105, .105]) { add(plate(M.brass, [[1.215, .195], [1.262, .195], [1.262, .355], [1.215, .345]], [[1.236, .245, .008], [1.236, .300, .008]], .007).translateZ(z + Math.sign(z) * .032)); }
  for (const s of [1, -1]) {
    add(plate(F, [[bx + .016, lo - .030], [bx + .016, hi + .024], [1.205, hi + .060], [1.160, top[1] + .012], [1.143, top[1] + .022], [1.112, top[1] + .022], [1.100, top[1] + .008], [1.082, .455], [1.040, .432], [1.004, .432], [1.004, .390], [x1 - .025, hi + .020], [x1 - .025, lo - .030]], [[1.128, .470, .013], [1.130, .420, .019], [1.127, .275, .034], [1.195, .275, .022], [1.062, .275, .020]], .006).translateZ(s * .338));
    for (const y of [hi, lo]) { add(rod(iron, [x1 - .040, y, s * pz], [x0 + .040, y, s * pz], .0070, .0070, 16), rod(iron, [x0 + .034, y, s * pz], [x0 + .044, y, s * pz], .0125, .0125, 6), rod(iron, [x1 - .044, y, s * pz], [x1 - .034, y, s * pz], .0125, .0125, 6)); for (const x of [x0 + .026, x0 - .026, x1 + .026, x1 - .026]) add(mesh(soft(.005, .038, .050, .002), F, x, y, s * (pz - .006))); }
    for (const q of [-.021, .021]) add(mesh(soft(.005, .046, .078, .002), F, top[0] + q, top[1] - .003, s * (top[2] - .036))); // olhal de cima da mola
    // Cremalheira: carcaça, foles e as pontas da barra de direção
    const fold = []; for (let i = 0; i <= 120; i++) fold.push([.0205 - i * .00004 + .0038 * Math.cos(i / 120 * 9 * TAU), .168 + i * .00125]); add(mesh(lathe([[.0175, .160], ...fold, [.011, .325], [0, .325]], 40), M.rubber, rx, ry, 0).rotateY(s < 0 ? Math.PI : 0));
    add(rod(B, [rx + .034, ry + .018, s * .335], [rx + .034, ry + .018, 0], .0135)); for (const z of [.085, .145]) add(mesh(soft(.050, .034, .010, .003), B, rx + .018, ry + .008, s * z));
  }
  add(rod(M.engAlu, [rx, ry, -.170], [rx, ry, .170], .0175, .0175, 32), rod(M.engAlu, [rx - .030, ry + .034, -.150], [rx + .012, ry - .022, -.132], .021), rod(M.rubber, [rx - .050, ry + .050, -.168], [rx - .026, ry + .031, -.149], .016));
  add(rod(iron, [.44, .670, -.33], [.84, .485, -.300], .011), rod(M.rubber, [.825, .492, -.301], [.865, .474, -.297], .022), rod(iron, [.86, .476, -.298], [rx - .045, ry + .047, -.164], .010)); // coluna até o pinhão
}
/** Travessa traseira: tubo por cima do câmbio, com as orelhas das molas, os tirantes e as tiras que seguram o câmbio. */
function mekCross(M, add) {
  const B = M.suspBlue, iron = M.steelDark, [cx, cy] = MEK.cross, [tx, ty, tz] = MEK.coil;
  add(rod(B, [cx, cy, -.400], [cx, cy, .400], .0165, .0165, 32));
  for (const s of [1, -1]) {
    for (const q of [-.022, .022]) add(plate(B, [[cx + .055, cy - .045], [cx + .030, cy + .024], [cx - .010, cy + .024], [tx - .022, ty + .012], [tx - .022, ty - .014], [tx + .010, ty - .024], [cx, cy - .060]], [[cx + .022, cy - .022, .009], [cx - .032, cy - .010, .008]], .005).translateZ(s * tz + q));
    add(rod(iron, [tx, ty, s * tz - .032], [tx, ty, s * tz + .032], .0075, .0075, 12), mesh(soft(.050, .030, .070, .004), B, cx + .018, cy - .018, s * .418));
    add(rod(B, [cx + .006, cy - .008, s * .165], [-.735, .372, s * .330], .0125), rod(B, [cx + .006, cy - .008, s * .330], [-.735, .372, s * .345], .0125), mesh(soft(.050, .030, .070, .004), B, -.728, .360, s * .338)); // tirantes até o tubo das barras de torção
    add(blade(M.brass, [cx, cy - .010, s * .105], [-1.045, .430, s * .118], .030, .006), rod(iron, [cx - .004, cy - .030, s * .096], [cx - .004, cy - .030, s * .118], .008, .008, 6));
  }
}

/** O que desce junto com a carroceria. */
export function chassis(M, c) {
  const g = group(), F = M.mechFrame, A = M.mechArm, alu = M.engAlu, iron = M.steelDark, add = (...o) => g.add(...o), box = (m, x, y, z, w, h, d, r) => { const o = mesh(soft(w, h, d, r), m, x, y, z); g.add(o); return o; };
  // Assoalho de chapa com vincos e a borda onde a carroceria é parafusada
  for (const s of [1, -1]) {
    box(F, .05, .232, s * .345, 1.36, .006, .54, .002); box(F, .05, .240, s * .610, 1.36, .022, .030, .004);
    for (let i = 0; i < 9; i++) box(F, -.52 + i * .142, .237, s * .345, .030, .010, .42, .004);
    for (let i = 0; i < 7; i++) add(rod(iron, [-.56 + i * .2, .250, s * .610], [-.56 + i * .2, .257, s * .610], .009, .009, 6));
  }
  for (const x of [-.63, .73]) box(F, x, .240, 0, .030, .022, 1.25, .004);
  // Túnel central, a espinha da plataforma, que abre na frente para receber o eixo
  add(mesh(loft([[-.74, .295, .070, .070], [-.66, .295, .078, .080], [-.40, .293, .078, .076], [.60, .290, .075, .074], [.78, .283, .070, .085], [1.00, .268, .070, .105], [1.17, .260, .078, .125], [1.235, .258, .082, .130]]), F));
  box(F, .80, .300, 0, .045, .070, .62, .014);
  // Garfo traseiro, que abraça o câmbio, e o tubo das barras de torção
  for (const s of [1, -1]) add(mesh(tube([[-.69, .295, s * .060], [-.80, .292, s * .125], [-.95, .290, s * .170], [-1.15, .300, s * .190], [-1.31, .330, s * .195]], .030, { seg: 50, radial: 20 }), F), rod(F, [TORSION.x, TORSION.y, s * .435], [TORSION.x, TORSION.y, s * .462], .066), mesh(tube([[TORSION.x, .36, s * .40], [-.82, .47, s * .405], [-.98, .545, s * .41]], .022, { seg: 30, radial: 16 }), F));
  add(rod(F, [TORSION.x, TORSION.y, -.45], [TORSION.x, TORSION.y, .45], .052)); box(F, -1.315, .315, 0, .030, .040, .42, .008);
  // Câmbio e diferencial numa carcaça só, com nervuras, presos ao motor pela flange redonda
  const cy = .440; add(mesh(loft([[-.735, .325, .002, .002], [-.737, .325, .045, .042], [-.80, .325, .058, .055], [-.90, .328, .078, .070], [-1.00, .335, .092, .088], [-1.06, .340, .108, .118], [-1.12, .345, .114, .128], [-1.18, .360, .120, .124], [-1.24, .400, .145, .140, 2.2], [-1.30, cy, .165, .165, 2], [-1.335, cy, .168, .168, 2]]), alu));
  add(mesh(lathe([[0, 0], [.178, 0], [.180, .003], [.180, .011], [.178, .014], [0, .014]], 72).rotateY(-Math.PI / 2), alu, -1.326, cy, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .4; add(rod(iron, [-1.318, cy + .168 * Math.sin(a), .168 * Math.cos(a)], [-1.350, cy + .168 * Math.sin(a), .168 * Math.cos(a)], .008, .008, 6)); }
  for (const [x, y, h, w] of [[-.85, .3265, .068, .0625], [-.90, .328, .078, .070], [-.95, .3315, .085, .079], [-1.00, .335, .092, .088]]) add(mesh(loft([[x + .005, y, h - .002, w - .002], [x + .0025, y, h + .004, w + .004], [x - .0025, y, h + .004, w + .004], [x - .005, y, h - .002, w - .002]]), alu));
  for (const s of [1, -1]) add(turned(alu, [[.100, .100], [.100, .128], [.082, .140], [.060, .148], [.052, .165], [0, .165]], -1.115, .340, s));
  add(rod(M.black, [-1.315, .525, .155], [-1.13, .525, .155], .038), rod(M.black, [-1.27, .590, .150], [-1.17, .590, .150], .021), rod(alu, [-1.135, .525, .155], [-1.105, .525, .155], .032, .020)); // motor de partida
  add(rod(iron, [-.74, .33, 0], [-.66, .33, 0], .010)); box(M.rubber, -.745, .262, 0, .050, .030, .13, .008);
  const mek = c.susp === 'mekatron'; if (mek) { mekFrame(M, add); mekCross(M, add); }
  // Feixe original da frente: dois tubos com as lâminas de torção dentro e as torres dos amortecedores
  if (!mek) for (const y of [BEAM.hi, BEAM.lo]) { add(rod(A, [BEAM.x, y, -.47], [BEAM.x, y, .47], .027)); for (const s of [1, -1]) add(rod(M.rubber, [BEAM.x, y, s * .470], [BEAM.x, y, s * .478], .030)); }
  if (!mek) for (const s of [1, -1]) { box(A, BEAM.x, .335, s * .440, .060, .350, .010, .004); box(A, BEAM.x - .028, .335, s * .425, .006, .350, .040, .002); box(A, BEAM.x, .258, s * .135, .064, .190, .012, .004); add(rod(iron, [BEAM.x - .01, .490, s * .435], [BEAM.x - .01, .490, s * .490], .009)); }
  // Direção original: coluna, junta, caixa no tubo de cima
  if (!mek) add(rod(iron, [.44, .670, -.33], [.84, .485, -.300], .011), rod(M.rubber, [.825, .492, -.301], [.865, .474, -.297], .024), rod(iron, [.86, .476, -.298], [1.145, .368, -.190], .010), rod(alu, [1.130, .374, -.196], [1.215, .338, -.165], .032, .038), rod(alu, [1.19, .300, -.172], [1.19, .380, -.172], .034), rod(iron, [1.19, .300, -.172], [1.19, .262, -.172], .012), blade(iron, [1.20, .262, -.175], [1.075, .258, -.150], .016, .028));
  // Pedais, cilindro mestre do freio e as linhas de freio e de combustível
  for (const [z, h] of [[-.415, .175], [-.325, .175]]) add(blade(iron, [.66, .250, z], [.615, .250 + h, z], .012, .020), Object.assign(mesh(soft(.012, .050, .060, .004), M.rubber, .607, .262 + h, z), {})); add(rod(iron, [.69, .300, -.43], [.69, .300, -.09], .011)); const gas = box(M.rubber, .650, .330, -.215, .012, .150, .046, .004); gas.rotation.z = .5;
  add(rod(iron, [.72, .300, -.325], [.84, .300, -.325], .008), rod(alu, [.83, .300, -.325], [.97, .300, -.325], .019), rod(alu, [.89, .318, -.325], [.89, .345, -.325], .010));
  const line = (pts, r = .0032, m = M.brass) => add(mesh(tube(pts, r, { seg: 120, radial: 8 }), m));
  for (const s of [1, -1]) line([[.95, .318, -.325], [1.02, .318, -.30], [1.16, .225, -.20 + .05 * (s > 0)], [1.225, .228, s * .20], [1.225, .235, s * .40]]);
  line([[.86, .318, -.325], [.78, .262, -.20], [.60, .252, -.092], [0, .250, -.092], [-.55, .250, -.095], [-.76, .262, -.15], [-.96, .345, -.14], [-1.00, .405, -.05], [-1.00, .410, .10], [-1.03, .375, .22]]); line([[-1.00, .405, -.05], [-1.02, .385, -.16], [-1.04, .365, -.24]]);
  line([[1.02, .440, .05], ...(mek ? [[.935, .428, .10], [.895, .345, .125]] : [[.94, .340, .12]]), [.78, .262, .13], [.60, .252, .092], [0, .250, .092], [-.60, .250, .095], [-.80, .300, .19], [-1.10, .380, .235], [-1.33, .455, .225]], .0040, M.rubber);
  for (const s of [1, -1]) add(rod(alu, [1.225, .235, s * .392], [1.225, .235, s * .412], .0075, .0075, 6), rod(alu, [-1.026, .378, s * .212], [-1.036, .369, s * .234], .0075, .0075, 6)); // conexões dos flexíveis do freio
  for (const s of [1, -1]) line([[-.16, .375, s * .012], [-.35, .300, s * .050], [-.60, .262, s * .100], [-.78, .252, s * .24], [-.95, .262, s * .42]], .0035, M.rubber); // cabos do freio de mão
  c.engine === 'fusca' ? block(M, g) : adapter(M, g, c); g.userData.inner = true; return g;
}

const muffler = (M, g, y = .325) => { g.add(rod(M.mechPipe, [-1.815, y, -.33], [-1.815, y, .33], .052, .052, 40)); for (const s of [1, -1]) g.add(rod(M.mechPipe, [-1.815, y, s * .33], [-1.815, y, s * .338], .055, .046, 40), mesh(tube([[-1.815, y + .01, s * .30], [-1.775, y - .005, s * .37], [-1.760, EXH.y + .006, s * .435], [-1.785, EXH.y, s * EXH.z], [-1.82, EXH.y, s * EXH.z]], .019, { seg: 40, radial: 18 }), M.mechPipe)); };

/** Parte de baixo do motor de Fusca, que o cofre esconde: carcaça, cilindros com aletas, cabeçotes e escapamento. */
function block(M, g) {
  const alu = M.engAlu, pipe = M.mechPipe;
  g.add(mesh(loft([[-1.338, .440, .002, .002], [-1.340, .440, .120, .125], [-1.40, .430, .110, .112, 4], [-1.72, .430, .108, .105, 4], [-1.738, .430, .095, .090, 4], [-1.740, .430, .002, .002]]), alu)); for (let i = 0; i < 9; i++) { const o = mesh(soft(.28, .012, .004, .0015), alu, -1.56, .319, -.08 + i * .02); g.add(o); }
  g.add(rod(alu, [-1.56, .322, 0], [-1.56, .306, 0], .052), rod(M.steelDark, [-1.56, .308, 0], [-1.56, .300, 0], .012, .012, 6));
  for (const s of [1, -1]) {
    for (const x of [-1.575, -1.69]) { const fins = [[.040, .100]]; for (let i = 0; i < 14; i++) { const z = .104 + i * .0098; fins.push([.040, z], [.052, z + .0006], [.052, z + .0030], [.040, z + .0036]); } fins.push([.040, .245]); g.add(turned(M.engIron, fins, x, .408, s)); for (const q of [-.020, .020]) g.add(rod(M.steelDark, [x + q, .345, s * .09], [x + q, .352, s * .262], .0075)); }
    const head = mesh(soft(.235, .098, .090, .010), alu, -1.6325, .405, s * .290); g.add(head); for (let i = 0; i < 6; i++) g.add(mesh(soft(.242, .003, .080, .001), alu, -1.6325, .366 + i * .015, s * .290));
    g.add(mesh(soft(.225, .075, .050, .018), M.black, -1.6325, .400, s * .360), mesh(tube([[-1.55, .440, s * .372], [-1.56, .400, s * .390], [-1.705, .400, s * .390], [-1.715, .440, s * .372]], .0028, { seg: 40 }), M.steelDark));
    // Trocador de calor do ar quente e as curvas até o silencioso
    g.add(mesh(tube([[-1.555, .375, s * .305], [-1.515, .330, s * .315], [-1.500, .285, s * .300], [-1.545, .262, s * .285]], .019, { seg: 40, radial: 18 }), pipe), mesh(loft([[-1.530, .262, .024, .026], [-1.555, .262, .050, .058], [-1.700, .262, .050, .058], [-1.730, .268, .024, .026]]).translate(0, 0, s * .285), pipe), mesh(tube([[-1.720, .268, s * .285], [-1.775, .285, s * .270], [-1.840, .325, s * .250]], .019, { seg: 30, radial: 18 }), pipe), mesh(tube([[-1.710, .375, s * .300], [-1.755, .345, s * .275], [-1.840, .340, s * .200]], .019, { seg: 30, radial: 18 }), pipe));
  }
  muffler(M, g);
}

/** Motor Subaru na traseira: flange de adaptação, cárter, coletor de escape e o radiador com os canos de água. */
function adapter(M, g) {
  const alu = M.engAlu, pipe = M.mechPipe; g.add(rod(alu, [-1.340, .440, 0], [-1.358, .440, 0], .180, .180, 72), mesh(soft(.30, .060, .26, .014), alu, -1.53, .380, 0), mesh(soft(.22, .070, .21, .018), M.black, -1.54, .325, 0), rod(M.engCap, [-1.655, .350, .075], [-1.655, .285, .075], .034));
  for (const s of [1, -1]) { for (const x of [-1.455, -1.605]) g.add(mesh(tube([[x, .405, s * .300], [x, .345, s * .290], [x - .03, .300, s * .240], [-1.665, .285, s * .190]], .019, { seg: 40, radial: 18 }), pipe)); g.add(mesh(tube([[-1.650, .285, s * .195], [-1.735, .290, s * .170], [-1.840, .325, s * .130]], .024, { seg: 30, radial: 20 }), pipe)); }
  muffler(M, g);
  // Radiador na frente, deitado, com os dois canos correndo ao lado do túnel
  const rad = group(mesh(soft(.030, .190, .46, .004), M.black), ...[1, -1].map(s => mesh(soft(.040, .195, .035, .008), alu, 0, 0, s * .245)), ...Array.from({ length: 11 }, (_, i) => mesh(soft(.034, .0025, .45, .001), alu, 0, -.08 + i * .016, 0))); rad.position.set(1.80, .315, 0); rad.rotation.z = -.5; g.add(rad);
  for (const s of [1, -1]) g.add(mesh(tube([[1.785, .30, s * .245], [1.66, .255, s * .250], [1.40, .165, s * .225], [1.10, .178, s * .190], [.80, .212, s * .150], [0, .212, s * .125], [-.60, .212, s * .135], [-.90, .215, s * .250], [-1.20, .250, s * .270], [-1.36, .360, s * .230], [-1.42, .430, s * .160]], .016, { seg: 220, radial: 18 }), M.engHose));
}

/** O que liga a carroceria às rodas: braços, amortecedores, semieixos e freios. As pontas presas à carroceria acompanham o rebaixamento. */
export function axles(M, c) {
  const g = group(), A = M.mechArm, iron = M.steelDark, alu = M.engAlu, { y: dy, angle } = stance(c), hub = WHEEL.y, mek = c.susp === 'mekatron', B = M.suspBlue;
  const P = (x, y, z) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle) + dy, z];
  const shock = (a, b) => { const m = V(...a).lerp(V(...b), .46).toArray(), n = V(...a).lerp(V(...b), .93).toArray(); g.add(rod(M.engRed, a, m, .021), rod(M.black, m, n, .026), rod(iron, n, b, .006)); for (const p of [a, b]) g.add(rod(M.rubber, [p[0], p[1], p[2] - .016], [p[0], p[1], p[2] + .016], .018)); };
  for (const s of [1, -1]) {
    const x = WHEEL.front, out = wheelOut(c, true) - WHEEL.z, kz = .535, face = .622 + out;
    if (mek) {
      // Triângulos: duas pernas curvas que se encontram no pivô da manga de eixo
      for (const [y, q, bz] of [[MEK.hi, .082, .512], [MEK.lo, -.088, .528]]) {
        const e = [x, hub + q, s * bz]; for (const px of [MEK.x0, MEK.x1]) { const p = P(px, y, s * MEK.z), k = t => p[1] + (e[1] - p[1]) * t; g.add(mesh(tube([[p[0], p[1], s * (MEK.z + .012)], [p[0] + (x - px) * .10, k(.40), s * (MEK.z + (bz - MEK.z) * .42)], [p[0] + (x - px) * .48, k(.78), s * (MEK.z + (bz - MEK.z) * .80)], [x, e[1], s * (bz - .012)]], .0115, { seg: 50, radial: 18 }), B), rod(B, [p[0] - .019, p[1], p[2]], [p[0] + .019, p[1], p[2]], .0185), rod(M.rubber, [p[0] - .0215, p[1], p[2]], [p[0] + .0215, p[1], p[2]], .0155)); }
        g.add(rod(B, [x, e[1] - .012, e[2]], [x, e[1] + .012, e[2]], .021), rod(iron, [x, e[1] - Math.sign(q) * .030, e[2]], [x, e[1] + Math.sign(q) * .016, e[2]], .0095), rod(M.rubber, [x, e[1] - Math.sign(q) * .027, e[2]], [x, e[1] - Math.sign(q) * .012, e[2]], .012, .018));
      }
      const low = P(MEK.x0, MEK.lo, 0)[1], w = [x, low + (hub - .088 - low) * .62 + .022, s * .468]; for (const q of [-.022, .022]) g.add(mesh(soft(.005, .040, .040, .002), B, x + q, w[1] - .006, w[2])); g.add(blade(B, [x - .052, w[1] - .020, w[2]], [x + .052, w[1] - .020, w[2]], .008, .034), coilover(M, w, P(MEK.top[0], MEK.top[1], s * MEK.top[2]), [1, 0, 0]));
      // Manga de eixo, braço da direção e a barra que vem da cremalheira
      g.add(rod(A, [x, hub - .072, s * .531], [x, hub, s * .548], .0135, .020), rod(A, [x, hub, s * .548], [x, hub + .066, s * .516], .020, .0135), rod(A, [x, hub, s * .535], [x, hub, s * .590], .034, .024), blade(A, [x, hub + .010, s * .545], [x - .118, hub + .012, s * .520], .018, .020));
      const tie = P(MEK.rack[0], MEK.rack[1], s * .318), arm = [x - .118, hub + .030, s * .520]; g.add(rod(iron, tie, arm, .0075), rod(alu, V(...tie).lerp(V(...arm), .70).toArray(), arm, .0110), mesh(new THREE.SphereGeometry(.0150, 20, 14), iron, ...arm), rod(iron, [arm[0], hub + .004, arm[2]], arm, .008));
    } else for (const [y, q] of [[BEAM.hi, .062], [BEAM.lo, -.062]]) { const a = P(BEAM.x, y, s * .495), b = [x + .012, hub + q, s * .505]; g.add(blade(A, a, b, .034, .020), rod(A, P(BEAM.x, y, s * .474), P(BEAM.x, y, s * .512), .027), rod(iron, [b[0], b[1], s * .495], [b[0], b[1], s * .536], .015)); const ball = mesh(new THREE.SphereGeometry(.018, 20, 14), iron, x + .005, hub + q, s * kz); g.add(ball); }
    if (!mek) g.add(rod(A, [x, hub - .080, s * kz], [x, hub + .080, s * kz], .017), rod(A, [x, hub, s * kz], [x, hub, s * (kz + .045)], .034, .024), blade(A, [x, hub - .030, s * .535], [x - .085, hub - .045, s * .505], .018, .022));
    g.add(rod(iron, [x, hub, s * .57], [x, hub, s * face], .017)); if (!mek) shock([x + .060, hub - .078, s * .478], P(BEAM.x - .010, .490, s * .475));
    // Disco, cubo e pinça
    g.add(turned(iron, [[.040, face - .030], [.060, face - .030], [.062, face - .022], [.139, face - .022], [.139, face - .012], [.062, face - .012], [.058, face + .010], [0, face + .010]], x, hub, s)); const cal = mesh(soft(.060, .105, .060, .012), A, x - .115, hub + .010, s * (face - .020)); g.add(cal, mesh(tube([[x - .11, hub, s * (face - .050)], [x - .02, hub - .04, s * .52], P(1.225, .235, s * .40)], .0045, { seg: 40 }), M.rubber));
    if (!mek) g.add(rod(iron, P(1.075, .250, -.150), [x - .085, hub - .055, s * .505], .0085), rod(iron, [x - .085, hub - .066, s * .505], [x - .085, hub - .030, s * .505], .012)); // barra de direção
  }
  if (!mek) { const bar = [[WHEEL.front + .05, hub - .085, .470], P(1.24, .172, .445), P(1.305, .160, .400)]; g.add(mesh(tube([...bar, ...bar.map(([x, y, z]) => [x, y, -z]).reverse()], .0075, { seg: 120, radial: 12 }), iron)); } // estabilizador
  for (const s of [1, -1]) {
    const x = WHEEL.rear, face = .625 + wheelOut(c, false) - WHEEL.z - .008, a = P(x, .340, s * .165), b = [x, hub, s * .520]; // semieixo oscilante: sai do diferencial e vai até o tambor dentro do tubo
    g.add(rod(A, a, b, .030), rod(M.rubber, P(x, .340, s * .158), V(...a).lerp(V(...b), .18).toArray(), .052, .036), rod(A, b, [x, hub, s * .552], .046), rod(iron, [x, hub, s * .55], [x, hub, s * face], .017));
    const T = P(TORSION.x, TORSION.y, s * .476); g.add(rod(A, P(TORSION.x, TORSION.y, s * .462), P(TORSION.x, TORSION.y, s * .492), .060), blade(A, [x + .07, hub, s * .500], [x - .050, hub, s * .505], .070, .022)); for (const q of [-.022, .022]) g.add(rod(iron, [x + .02, hub + q, s * .480], [x + .02, hub + q, s * .492], .009, .009, 6));
    if (mek) {
      // Braço de chapa no lugar do facão, com ponteiras reguláveis, e a mola apoiada no suporte do semieixo
      const far = [x + .052, hub + .004, s * .496], m = k => V(...T).lerp(V(...far), k).toArray(); g.add(blade(B, m(.13), m(.90), .052, .016), blade(B, m(.13), m(.90), .030, .024), rod(M.brass, T, m(.15), .0100), rod(M.brass, [T[0], T[1], T[2] - .014], [T[0], T[1], T[2] + .018], .021), rod(iron, [T[0], T[1], T[2] - .020], [T[0], T[1], T[2] + .026], .0085, .0085, 12));
      for (const q of [-.5, .5]) { const e = mesh(new THREE.TorusGeometry(.034, .006, 12, 40).rotateY(Math.PI / 2).rotateZ(0), B); e.rotation.y = Math.PI / 2; e.position.set(x, hub, s * (.455 + q * .05)); g.add(e); }
      const eye = [x - .046, hub + .012, s * .455]; for (const q of [-.022, .022]) g.add(plate(B, [[x + .010, hub + .036], [x - .030, hub + .040], [x - .066, hub + .022], [x - .066, hub - .002], [x - .034, hub - .020], [x + .010, hub - .036]], [], .005).translateZ(eye[2] + q));
      g.add(coilover(M, eye, P(MEK.coil[0], MEK.coil[1], s * MEK.coil[2]), [0, 0, 1]));
    } else { g.add(blade(iron, T, [x + .055, hub + .004, s * .496], .085, .007)); shock([x - .075, hub - .040, s * .480], P(-1.00, .545, s * .440)); }
    g.add(turned(A, [[0, face - .070], [.118, face - .070], [.121, face - .064], [.121, face - .052], [.126, face - .050], [.126, face - .006], [.120, face], [.050, face + .002], [.034, face + .012], [0, face + .012]], x, hub, s)); // tambor e prato
    g.add(mesh(tube([P(-1.035, .370, s * .230), [x + .05, hub + .055, s * .36], [x + .045, hub + .050, s * (face - .070)]], .0045, { seg: 40 }), M.rubber));
  }
  g.userData.inner = true; return g;
}
