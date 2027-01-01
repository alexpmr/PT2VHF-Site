// Motores que aparecem com a tampa aberta. Medidas pelo carro: X para a frente, Y para cima, Z para a direita. Visto de trás, a direita do carro fica à direita.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { grid, group, lathe, mesh, tube } from './geom.js';

const TAU = Math.PI * 2;
const soft = (w, h, d, r = .004) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * .49, h * .49, d * .49));
/** Torneado com o eixo virado para trás do carro: z do perfil cresce em direção à traseira. */
const aft = (pairs, seg = 48) => lathe(pairs, seg).rotateY(-Math.PI / 2);
const up = (pairs, seg = 48) => new THREE.LatheGeometry(pairs.map(p => new THREE.Vector2(...p)), seg);
const ring = (n, f) => { for (let i = 0; i < n; i++) f(i / n * TAU, i); };
/** Parafuso sextavado com arruela, de eixo na direção dir. */
const boltG = () => [new THREE.CylinderGeometry(.0062, .0062, .005, 6).translate(0, .0035, 0), new THREE.CylinderGeometry(.0082, .0082, .0016, 20)];
function bolt(g, mat, x, y, z, dir = [-1, 0, 0], k = 1) {
  const b = group(...boltG().map(q => mesh(q, mat))); b.position.set(x, y, z); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); b.scale.setScalar(k); g.add(b);
}
/** Mangueira sanfonada. */
function ribbed(path, r, pitch = .008, deep = .0022) {
  const c = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)), false, 'centripetal'), L = c.getLength(), n = Math.round(L / pitch * 6), f = c.computeFrenetFrames(n, false);
  return grid(Array.from({ length: n + 1 }, (_, i) => { const p = c.getPointAt(i / n), q = r + deep * Math.cos(i / 6 * TAU); return Array.from({ length: 25 }, (_, j) => { const a = j / 24 * TAU, N = f.normals[i], B = f.binormals[i]; return [0, 1, 2].map(k => p.getComponent(k) + q * (Math.cos(a) * N.getComponent(k) + Math.sin(a) * B.getComponent(k))); }); }));
}
/** Abraçadeira em volta de uma mangueira: no ponto p, com o eixo em dir. */
function clamp(g, M, p, dir, r) {
  const c = group(mesh(new THREE.CylinderGeometry(r, r, .009, 40, 1, true), M.chrome), mesh(soft(.014, .010, .009, .002), M.chrome, r + .003, 0, 0)); c.position.set(...p); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dir).normalize()); g.add(c);
}
/** Correia em V em volta de duas polias no plano x. */
function belt(x, [y0, z0, r0], [y1, z1, r1], w = .010) {
  const d = Math.hypot(y1 - y0, z1 - z0), a = Math.atan2(z1 - z0, y1 - y0), b = Math.acos((r0 - r1) / d), out = [], arc = (y, z, r, s, e) => { for (let i = 0; i <= 24; i++) { const t = s + (e - s) * i / 24; out.push([y, z, t, r]); } };
  arc(y1, z1, r1, a - b, a + b); arc(y0, z0, r0, a + b, a - b + TAU); out.push(out[0]);
  return grid(out.map(([y, z, t, r]) => [[-w / 2, 0], [w / 2, 0], [w * .36, -.008], [-w * .36, -.008], [-w / 2, 0]].map(([u, v]) => [x + u, y + (r + v) * Math.cos(t), z + (r + v) * Math.sin(t)])));
}
/** Polia de chapa: perfil com canal em V. */
const pulley = (r, w = .013, hub = .018) => aft([[0, -w * .5], [hub, -w * .5], [r * .72, -w * .5], [r, -w * .9], [r + .001, -w * .8], [r - .011, 0], [r + .001, w * .8], [r, w * .9], [r * .72, w * .5], [hub, w * .5], [hub, w * .9], [hub * .8, w * 1.1], [0, w * 1.1]], 64);

/** Motor de Fusca 1600 a ar: capa da ventoinha, dínamo, carburador e filtro de ar redondo. */
function fusca(M) {
  const g = group(), tin = M.engPaint, alu = M.engAlu, blk = M.black;
  // Capa da ventoinha: chapa estampada de ombros caídos, com a emenda soldada no meio
  const side = [[.345, .485], [.345, .60], [.338, .645], [.318, .690], [.285, .730], [.245, .762], [.205, .782], [.160, .792], [.08, .796], [0, .797]], top = [...side, ...side.slice(0, -1).reverse().map(([z, y]) => [-z, y])];
  const curve = new THREE.CatmullRomCurve3(top.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal').getPoints(120), x0 = -1.375, x1 = -1.515, cz = .035, cy = .605;
  const inset = (p, d) => { const r = Math.hypot(p.z, p.y - .55) || 1; return [p.y - (p.y - .55) / r * d, p.z - p.z / r * d]; };
  const prof = [[x0, .030], [x0 - .004, .012], [x0 - .014, .002], [x0 - .020, 0], [-1.438, 0], [-1.442, -.007], [-1.448, -.007], [-1.452, 0], [x1 + .020, 0], [x1 + .012, .002], [x1 + .003, .010], [x1, .024]];
  g.add(mesh(grid(curve.map(p => prof.map(([x, d]) => { const [y, z] = inset(p, d); return [x, y, z]; }))), tin));
  for (const x of [x0, x1]) g.add(mesh(grid(curve.map(p => { const [y, z] = inset(p, x === x0 ? .030 : .024); return [[x, y, z], [x, .485, z]]; })), tin));
  // Prato de trás, com o relevo redondo por onde o dínamo entra
  const plate = mesh(aft([[.165, -.002], [.160, .006], [.150, .010], [.128, .011], [.120, .007], [.100, .007], [.092, .012], [.060, .014], [.056, .010], [0, .010]], 72), tin, x1, cy, cz); g.add(plate);
  ring(4, a => bolt(g, M.steelDark, x1 - .013, cy + .078 * Math.sin(a + .78), cz + .078 * Math.cos(a + .78)));
  for (const s of [1, -1]) { // vincos da estampa, parafusos e saídas de ar quente com mangueira sanfonada
    g.add(mesh(tube([[x1 - .0005, .52, s * .300], [x1 - .0005, .63, s * .292], [x1 - .0005, .69, s * .262], [x1 - .0005, .735, s * .215]], .004, { seg: 50 }), tin));
    for (const [y, z] of [[.505, .325], [.505, .20], [.60, .325]]) bolt(g, M.steelDark, x1, y, s * z);
    g.add(mesh(aft([[.030, -.02], [.031, .012], [.033, .014], [.031, .016], [.029, .016], [.028, -.02]]), tin, x1, .560, s * .262), mesh(ribbed([[x1 - .012, .560, s * .262], [x1 - .05, .555, s * .268], [x1 - .075, .52, s * .285], [x1 - .078, .47, s * .30], [x1 - .07, .40, s * .30]], .031), M.engPaper)); clamp(g, M, [x1 - .014, .560, s * .262], [-1, 0, 0], .034);
  }
  // Chapas pretas que fecham o cofre em volta do motor, com dobra e parafusos
  const sheet = (x, y, z, w, h, d) => g.add(mesh(soft(w, h, d, .004), tin, x, y, z));
  sheet(-1.60, .462, .315, .42, .006, .26); sheet(-1.60, .462, -.315, .42, .006, .26); for (const s of [1, -1]) sheet(-1.755, .455, s * .255, .11, .006, .33); sheet(-1.55, .425, 0, .30, .006, .40); sheet(-1.808, .420, 0, .006, .08, .84);
  for (const z of [-.40, -.27, -.14, .14, .27, .40]) bolt(g, M.steelDark, -1.79, .459, z, [0, 1, 0], .8);
  for (const s of [1, -1]) { // tampa dos cilindros
    const arch = Array.from({ length: 21 }, (_, i) => { const a = Math.PI * i / 20; return [.465 + .046 * Math.sin(a) ** .6, .255 - .085 * Math.cos(a)]; });
    for (const x of [-1.575, -1.69]) g.add(mesh(grid([.055, .050, -.050, -.055].map((q, i) => arch.map(([y, z]) => [x + q, i % 3 ? y : y - .012, s * z]))), tin), mesh(aft([[0, 0]].concat([[.012, 0], [.014, .004], [.012, .010], [0, .012]])).rotateZ(-Math.PI / 2), M.rubber, x, .508, s * .262));
  }
  // Carcaça no meio, suporte do dínamo e bocal de óleo
  g.add(mesh(soft(.22, .10, .20, .02), alu, -1.63, .455, .01), mesh(soft(.13, .055, .075, .014), alu, -1.625, .522, cz), mesh(soft(.15, .022, .10, .008), alu, -1.63, .500, cz));
  g.add(mesh(up([[.034, 0], [.030, .012], [.024, .03], [.022, .10], [.026, .104], [.026, .112]]), blk, -1.665, .505, .118), mesh(up([[0, .030], [.020, .030], [.028, .026], [.031, .018], [.031, .002], [.028, 0], [0, 0]]), blk, -1.665, .615, .118));
  ring(10, a => g.add(mesh(new THREE.CylinderGeometry(.0035, .0035, .016, 8), blk, -1.665 + .031 * Math.cos(a), .626, .118 + .031 * Math.sin(a))));
  // Dínamo: carcaça preta, tampas de alumínio com janelas, cinta e polia
  g.add(mesh(aft([[0, 0], [.050, 0], [.0525, .004], [.0525, .150], [.050, .153], [0, .153]], 64), blk, x1 - .012, cy, cz), mesh(aft([[.051, 0], [.0535, .003], [.0535, .026], [.046, .034], [.022, .038], [.020, .046], [0, .046]], 64), alu, x1 - .160, cy, cz));
  ring(6, a => { const w = mesh(soft(.016, .003, .022, .0014), M.under, x1 - .174, cy + .0528 * Math.cos(a), cz + .0528 * Math.sin(a)); w.rotation.x = a; g.add(w); });
  g.add(mesh(new THREE.CylinderGeometry(.0545, .0545, .020, 64, 1, true).rotateZ(Math.PI / 2), M.steelDark, x1 - .085, cy, cz), mesh(soft(.020, .016, .03, .003), M.steelDark, x1 - .085, cy + .058, cz)); bolt(g, M.steelDark, x1 - .085, cy + .066, cz, [0, 1, 0], .9);
  const px = x1 - .218; g.add(mesh(pulley(.056), M.steelDark, px, cy, cz)); bolt(g, M.steelDark, px - .014, cy, cz, [-1, 0, 0], 1.9);
  ring(3, a => { const s = mesh(new THREE.CircleGeometry(.008, 20).rotateY(-Math.PI / 2), M.under, px - .0075, cy + .030 * Math.cos(a), cz + .030 * Math.sin(a)); g.add(s); });
  g.add(mesh(pulley(.075), M.steelDark, px, .470, 0), mesh(belt(px, [.470, 0, .073], [cy, cz, .054]), M.rubber)); bolt(g, M.steelDark, px - .014, .470, 0, [-1, 0, 0], 2.4);
  // Coletor de admissão, com a subida até o carburador e as descidas dos dois lados
  const ix = -1.575, iz = -.060; g.add(mesh(tube([[ix, .505, -.262], [ix, .535, -.250], [ix, .552, -.215], [ix, .555, -.13], [ix, .555, 0], [ix, .555, .13], [ix, .552, .215], [ix, .535, .250], [ix, .505, .262]], .0155, { seg: 120, radial: 20 }), alu), mesh(tube([[ix, .555, iz], [ix, .60, iz], [ix, .655, iz]], .0165, { seg: 20, radial: 20 }), alu), mesh(soft(.050, .009, .074, .004), alu, ix, .655, iz));
  for (const s of [1, -1]) { g.add(mesh(new THREE.CylinderGeometry(.021, .021, .036, 32).rotateX(Math.PI / 2), M.rubber, ix, .5545, s * .165)); for (const q of [-.011, .011]) clamp(g, M, [ix, .5545, s * .165 + q], [0, 0, 1], .0222); }
  // Carburador: corpo, cuba, bomba de aceleração, afogador e alavanca
  g.add(mesh(soft(.055, .030, .050, .006), alu, ix, .675, iz), mesh(soft(.060, .030, .085, .008), alu, ix, .702, iz - .010), mesh(up([[.026, 0], [.026, .03]]), alu, ix, .712, iz), mesh(lathe([[0, .020], [.020, .018], [.024, .012], [.024, 0]]), alu, ix, .700, iz + .030), mesh(lathe([[0, .010], [.014, .009], [.017, .003], [.017, 0]]), M.brass, ix, .700, iz + .046));
  g.add(mesh(aft([[.018, 0], [.018, .012], [.014, .016], [0, .016]]), alu, ix - .028, .678, iz - .012), mesh(tube([[ix - .03, .668, iz + .024], [ix - .045, .66, iz + .03], [ix - .045, .64, iz + .034]], .0022), M.steelDark), mesh(soft(.004, .034, .012, .0015), M.brass, ix + .004, .672, iz + .038));
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bolt(g, M.brass, ix + a * .022, .717, iz - .010 + b * .034, [0, 1, 0], .6);
  // Filtro de ar em banho de óleo: panela, cinta com presilhas, tampa abaulada com borboleta e a boca de entrada
  const fx = -1.600, fy = .722; g.add(mesh(up([[.030, -.008], [.070, -.006], [.100, 0], [.108, .008], [.110, .020], [.110, .044], [.114, .046], [.114, .051], [.110, .053]], 80), M.engPaint, fx, fy, iz), mesh(up([[.1115, .052], [.1145, .054], [.1145, .059], [.108, .063], [.098, .069], [.090, .0715], [.060, .0735], [.050, .0725], [.044, .0745], [.022, .0760], [0, .0762]], 80), M.engPaint, fx, fy, iz));
  ring(3, a => { const k = group(mesh(soft(.004, .034, .012, .0015), M.steelDark, .1145, .046, 0), mesh(tube([[.114, .030, -.008], [.119, .046, -.009], [.112, .066, 0], [.119, .046, .009], [.114, .030, .008]], .0012), M.steelDark)); k.position.set(fx, fy, iz); k.rotation.y = a + .5; g.add(k); });
  g.add(mesh(new THREE.CylinderGeometry(.006, .007, .010, 20), M.steelDark, fx, fy + .080, iz)); for (const s of [1, -1]) { const w = mesh(new THREE.SphereGeometry(.009, 16, 12).scale(1, .75, .32), M.steelDark, fx + s * .011, fy + .086, iz); w.rotation.z = s * .5; g.add(w); }
  g.add(mesh(tube([[fx - .03, fy + .030, iz - .09], [fx - .034, fy + .030, iz - .13], [fx - .036, fy + .026, iz - .175]], .025, { seg: 30, radial: 28 }), M.engPaint), mesh(new THREE.TorusGeometry(.0255, .003, 10, 36), M.engPaint, fx - .036, fy + .026, iz - .175), mesh(new THREE.CircleGeometry(.0245, 28).rotateY(Math.PI), M.under, fx - .036, fy + .026, iz - .172));
  g.add(mesh(tube([[-1.690, .60, .118], [-1.705, .645, .10], [-1.70, .71, .075], [-1.665, .742, .045]], .008, { seg: 50, radial: 14 }), M.rubber)); // respiro do óleo
  // Distribuidor, bobina e cabos de vela
  const dx = -1.650, dz = -.135; g.add(mesh(up([[.013, 0], [.013, .03], [.030, .036], [.032, .042], [.032, .066]]), alu, dx, .495, dz), mesh(up([[.033, 0], [.034, .004], [.033, .020], [.028, .030], [.014, .034], [0, .034]]), M.engCap, dx, .561, dz), mesh(lathe([[0, .026], [.020, .024], [.024, .018], [.024, 0]]).rotateY(Math.PI), alu, dx, .535, dz - .030));
  const post = (x, z, h = .014) => g.add(mesh(new THREE.CylinderGeometry(.0062, .007, h, 16), M.rubber, x, .594 + h / 2, z)); post(dx, dz, .018);
  const plugs = [[-1.575, 1], [-1.69, 1], [-1.575, -1], [-1.69, -1]]; ring(4, (a, i) => {
    const X = dx + .021 * Math.cos(a + .6), Z = dz + .021 * Math.sin(a + .6), [qx, s] = plugs[i], far = s > 0; post(X, Z);
    g.add(mesh(tube([[X, .606, Z], [X - .006, .632, Z + s * .006], ...(far ? [[-1.685 - i * .004, .58 + i * .01, .0], [-1.67, .545, .14]] : [[dx - .01, .628 - i * .008, dz - .05]]), [qx - .004, .565, s * .235], [qx, .535, s * .262], [qx, .512, s * .262]], .0036, { seg: 90, radial: 10 }), M.engWire));
  });
  const coil = group(mesh(up([[0, 0], [.024, 0], [.0265, .003], [.0265, .098], [.025, .101]]), M.engCap), mesh(up([[.025, .101], [.022, .106], [.012, .114], [.010, .128], [0, .128]]), M.rubber)); coil.position.set(x1 - .032, .655, -.190); coil.rotation.x = -.16; g.add(coil, mesh(soft(.022, .020, .066, .004), M.steelDark, x1 - .016, .700, -.190));
  g.add(mesh(tube([[x1 - .032, .78, -.171], [x1 - .05, .80, -.172], [x1 - .085, .775, -.178], [x1 - .12, .69, -.172], [dx - .004, .64, dz - .01], [dx, .610, dz]], .0036, { seg: 90, radial: 10 }), M.engWire));
  // Bomba de gasolina, tubo de combustível e fiação do dínamo
  g.add(mesh(up([[.016, 0], [.018, .02], [.032, .030], [.034, .036], [.032, .042], [.026, .056], [.012, .062], [0, .062]]), alu, -1.585, .480, -.175), mesh(tube([[-1.585, .530, -.205], [-1.60, .55, -.215], [-1.61, .62, -.19], [-1.600, .685, -.13], [ix, .70, iz - .052]], .0042, { seg: 70, radial: 12 }), M.brass));
  g.add(mesh(tube([[x1 - .05, cy + .05, cz + .02], [x1 - .03, cy + .085, cz + .05], [x1 - .012, .70, .16], [x1 - .006, .68, .24], [x1 - .004, .60, .345], [x1 + .02, .50, .36]], .0045, { seg: 80, radial: 10 }), M.rubber));
  return g;
}

const ENGINES = { fusca };
export function engine(M, c) { const g = (ENGINES[c.engine] ?? fusca)(M, c); g.name = 'Motor'; return g; }
