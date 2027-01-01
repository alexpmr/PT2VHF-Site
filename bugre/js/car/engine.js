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

/** Cordinha que segura a tampa aberta: comprimento fixo L, então fica frouxa enquanto a tampa sobe. place(a, b) a estica entre dois pontos. */
export function cord(M, L, r = .0024) {
  const N = 28, J = 8, m = mesh(grid(Array.from({ length: N + 1 }, (_, i) => Array.from({ length: J + 1 }, () => [i, 0, 0]))), M.rubber), p = m.geometry.attributes.position, n = m.geometry.attributes.normal; m.frustumCulled = false; m.name = 'Cordinha da tampa';
  const A = new THREE.Vector3(), B = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Vector3();
  m.userData.place = (a, b) => {
    A.copy(a); B.copy(b); const d = A.distanceTo(B), sag = Math.sqrt(Math.max(0, .375 * d * (L - d))), at = (k, o) => { o.lerpVectors(A, B, k); o.y -= 4 * sag * k * (1 - k); return o; };
    for (let i = 0; i <= N; i++) { const k = i / N; at(Math.min(1, k + .01), t).sub(at(Math.max(0, k - .01), w)).normalize(); u.set(0, 0, 1).cross(t).normalize(); w.crossVectors(t, u); at(k, q); for (let j = 0; j <= J; j++) { const f = j / J * TAU, c = Math.cos(f), s = Math.sin(f), x = c * u.x + s * w.x, y = c * u.y + s * w.y, z = c * u.z + s * w.z, v = i * (J + 1) + j; n.setXYZ(v, x, y, z); p.setXYZ(v, q.x + r * x, q.y + r * y, q.z + r * z); } }
    p.needsUpdate = n.needsUpdate = true;
  };
  return m;
}

/** Motor de Fusca 1600 a ar, como no carro do dono: capa da ventoinha, alternador, carburador e filtro de ar redondo. */
function fusca(M) {
  const g = group(), tin = M.engPaint, alu = M.engAlu, blk = M.black;
  // Capa da ventoinha: chapa estampada de ombros caídos, com a emenda soldada no meio
  const side = [[.290, .485], [.290, .58], [.290, .665], [.286, .703], [.273, .734], [.250, .757], [.220, .769], [.180, .774], [.09, .776], [0, .777]], top = [...side, ...side.slice(0, -1).reverse().map(([z, y]) => [-z, y])];
  const curve = new THREE.CatmullRomCurve3(top.map(([z, y]) => new THREE.Vector3(0, y, z)), false, 'centripetal').getPoints(120), x0 = -1.375, x1 = -1.515, cz = .085, cy = .612;
  const inset = (p, d) => { const r = Math.hypot(p.z, p.y - .55) || 1; return [p.y - (p.y - .55) / r * d, p.z - p.z / r * d]; };
  const prof = [[x0, .030], [x0 - .004, .012], [x0 - .014, .002], [x0 - .020, 0], [-1.438, 0], [-1.442, -.007], [-1.448, -.007], [-1.452, 0], [x1 + .020, 0], [x1 + .012, .002], [x1 + .003, .010], [x1, .024]];
  g.add(mesh(grid(curve.map(p => prof.map(([x, d]) => { const [y, z] = inset(p, d); return [x, y, z]; }))), tin));
  for (const x of [x0, x1]) g.add(mesh(grid(curve.map(p => { const [y, z] = inset(p, x === x0 ? .030 : .024); return [[x, y, z], [x, .485, z]]; })), tin));
  // Prato de trás, com o relevo redondo por onde o dínamo entra
  const plate = mesh(aft([[.165, -.002], [.160, .006], [.150, .010], [.128, .011], [.120, .007], [.100, .007], [.092, .012], [.060, .014], [.056, .010], [0, .010]], 72), tin, x1, cy, cz); g.add(plate);
  ring(4, a => bolt(g, M.steelDark, x1 - .013, cy + .078 * Math.sin(a + .78), cz + .078 * Math.cos(a + .78)));
  for (const s of [1, -1]) { // vincos da estampa, parafusos e saídas de ar quente com mangueira sanfonada
    g.add(mesh(tube([[x1 - .0005, .52, s * .262], [x1 - .0005, .65, s * .260], [x1 - .0005, .705, s * .243], [x1 - .0005, .738, s * .205]], .004, { seg: 50 }), tin));
    for (const [y, z] of [[.505, .276], [.505, .17], [.60, .276]]) bolt(g, M.steelDark, x1, y, s * z);
    g.add(mesh(aft([[.030, -.02], [.031, .012], [.033, .014], [.031, .016], [.029, .016], [.028, -.02]]), tin, x1, .560, s * .225), mesh(ribbed([[x1 - .012, .560, s * .225], [x1 - .05, .555, s * .236], [x1 - .075, .52, s * .270], [x1 - .078, .47, s * .30], [x1 - .07, .40, s * .30]], .031), M.engPaper)); clamp(g, M, [x1 - .014, .560, s * .225], [-1, 0, 0], .034);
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
  g.add(mesh(up([[.034, 0], [.030, .012], [.024, .03], [.022, .10], [.026, .104], [.026, .112]]), blk, -1.660, .505, .205), mesh(up([[0, .030], [.020, .030], [.028, .026], [.031, .018], [.031, .002], [.028, 0], [0, 0]]), blk, -1.660, .615, .205));
  ring(10, a => g.add(mesh(new THREE.CylinderGeometry(.0035, .0035, .016, 8), blk, -1.660 + .031 * Math.cos(a), .626, .205 + .031 * Math.sin(a))));
  // Alternador: carcaça de alumínio com aletas, ventoinha aberta atrás e polia
  g.add(mesh(aft([[0, 0], [.034, 0], [.046, .010], [.056, .020], [.058, .028], [.058, .070], [.0615, .072], [.0615, .084], [.058, .086], [.058, .126], [.050, .136], [.026, .140], [.020, .146], [.014, .206], [0, .206]], 72), alu, x1 - .008, cy, cz));
  ring(18, a => { for (const [x, w] of [[x1 - .060, .034], [x1 - .116, .030]]) { const q = mesh(soft(w, .0026, .0075, .0012), M.under, x, cy + .0574 * Math.cos(a), cz + .0574 * Math.sin(a)); q.rotation.x = a; g.add(q); } });
  g.add(mesh(aft([[.014, .150], [.040, .150], [.042, .152], [.040, .154], [.014, .154]], 56), alu, x1 - .008, cy, cz)); ring(14, a => { const q = mesh(soft(.020, .026, .0026, .0011), alu, x1 - .168, cy + .050 * Math.cos(a), cz + .050 * Math.sin(a)); q.rotation.set(a, 0, 0); q.rotateY(.45); g.add(q); }); g.add(mesh(new THREE.TorusGeometry(.0625, .0022, 10, 72).rotateY(Math.PI / 2), alu, x1 - .160, cy, cz));
  for (const s of [1, -1]) { const ear = mesh(soft(.030, .024, .030, .008), alu, x1 - .086, cy + s * .030, cz + s * .058); ear.rotation.x = -s * .4; g.add(ear); bolt(g, M.steelDark, x1 - .102, cy + s * .034, cz + s * .064, [-1, 0, 0], 1.1); }
  const px = x1 - .218; g.add(mesh(pulley(.056), M.steelDark, px, cy, cz)); bolt(g, M.steelDark, px - .014, cy, cz, [-1, 0, 0], 1.9);
  ring(3, a => { const s = mesh(new THREE.CircleGeometry(.008, 20).rotateY(-Math.PI / 2), M.under, px - .0075, cy + .030 * Math.cos(a), cz + .030 * Math.sin(a)); g.add(s); });
  g.add(mesh(pulley(.075), M.steelDark, px, .470, 0), mesh(belt(px, [.470, 0, .073], [cy, cz, .054]), M.rubber)); bolt(g, M.steelDark, px - .014, .470, 0, [-1, 0, 0], 2.4);
  // Coletor de admissão, com a subida até o carburador e as descidas dos dois lados
  const ix = -1.575, iz = -.010; g.add(mesh(tube([[ix, .497, -.262], [ix, .512, -.250], [ix, .525, -.215], [ix, .528, -.13], [ix, .528, 0], [ix, .528, .13], [ix, .525, .215], [ix, .512, .250], [ix, .497, .262]], .0155, { seg: 120, radial: 20 }), alu), mesh(tube([[ix, .528, iz], [ix, .60, iz], [ix, .655, iz]], .0165, { seg: 20, radial: 20 }), alu), mesh(soft(.050, .009, .074, .004), alu, ix, .655, iz));
  for (const s of [1, -1]) { g.add(mesh(new THREE.CylinderGeometry(.021, .021, .036, 32).rotateX(Math.PI / 2), M.rubber, ix, .5275, s * .165)); for (const q of [-.011, .011]) clamp(g, M, [ix, .5275, s * .165 + q], [0, 0, 1], .0222); }
  // Carburador: corpo, cuba, bomba de aceleração, afogador e alavanca
  g.add(mesh(soft(.055, .030, .050, .006), alu, ix, .675, iz), mesh(soft(.060, .030, .085, .008), alu, ix, .702, iz - .010), mesh(up([[.026, 0], [.026, .03]]), alu, ix, .712, iz), mesh(lathe([[0, .020], [.020, .018], [.024, .012], [.024, 0]]), alu, ix, .700, iz + .030), mesh(lathe([[0, .010], [.014, .009], [.017, .003], [.017, 0]]), M.brass, ix, .700, iz + .046));
  g.add(mesh(aft([[.018, 0], [.018, .012], [.014, .016], [0, .016]]), alu, ix - .028, .678, iz - .012), mesh(tube([[ix - .03, .668, iz + .024], [ix - .045, .66, iz + .03], [ix - .045, .64, iz + .034]], .0022), M.steelDark), mesh(soft(.004, .034, .012, .0015), M.brass, ix + .004, .672, iz + .038));
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) bolt(g, M.brass, ix + a * .022, .717, iz - .010 + b * .034, [0, 1, 0], .6);
  // Filtro de ar: panela alta e redonda, tampa de ombro arredondado e borboleta clara
  const fx = -1.600, fy = .700; g.add(mesh(up([[.030, .004], [.060, .002], [.084, .002], [.091, .005], [.0945, .012], [.0945, .020], [.0965, .022], [.0965, .027], [.0945, .029], [.0950, .066], [.0935, .078], [.088, .087], [.079, .0925], [.060, .0945], [.034, .0950], [.028, .0935], [0, .0935]], 96), M.engPaint, fx, fy, iz));
  g.add(mesh(up([[.017, 0], [.017, .002], [.008, .003], [.007, .009], [0, .010]], 32), M.chrome, fx, fy + .0935, iz)); for (const s of [1, -1]) { const w = mesh(new THREE.SphereGeometry(.0085, 16, 12).scale(1, .62, .34), M.chrome, fx, fy + .101, iz + s * .012); w.rotation.set(-s * .35, Math.PI / 2, 0); g.add(w); }
  // Respiro do óleo: sai do lado do filtro, faz a volta pela direita e desce no bocal
  g.add(mesh(tube([[fx - .01, fy + .045, iz + .088], [fx - .014, fy + .050, iz + .135], [fx - .020, fy + .044, .205], [fx - .030, fy + .010, .262], [-1.645, .655, .284], [-1.655, .610, .272], [-1.660, .588, .225]], .0085, { seg: 90, radial: 16 }), M.rubber)); clamp(g, M, [fx - .0105, fy + .0455, iz + .100], [0, 0, 1], .0098);
  // Distribuidor, bobina e cabos de vela
  const dx = -1.660, dz = -.125; g.add(mesh(up([[.013, 0], [.013, .03], [.030, .036], [.032, .042], [.032, .066]]), alu, dx, .495, dz), mesh(up([[.033, 0], [.034, .004], [.033, .020], [.028, .030], [.014, .034], [0, .034]]), M.engDist, dx, .561, dz), mesh(lathe([[0, .026], [.020, .024], [.024, .018], [.024, 0]]).rotateY(Math.PI), alu, dx, .535, dz - .030));
  const post = (x, z, h = .014) => g.add(mesh(new THREE.CylinderGeometry(.0062, .007, h, 16), M.rubber, x, .594 + h / 2, z)); post(dx, dz, .018);
  const plugs = [[-1.575, 1], [-1.69, 1], [-1.575, -1], [-1.69, -1]]; ring(4, (a, i) => {
    const X = dx + .021 * Math.cos(a + .6), Z = dz + .021 * Math.sin(a + .6), [qx, s] = plugs[i], far = s > 0; post(X, Z);
    g.add(mesh(tube([[X, .606, Z], [X - .006, .632, Z + s * .006], ...(far ? [[-1.685 - i * .004, .58 + i * .01, .0], [-1.67, .545, .14]] : [[dx - .01, .628 - i * .008, dz - .05]]), [qx - .004, .565, s * .235], [qx, .535, s * .262], [qx, .512, s * .262]], .0036, { seg: 90, radial: 10 }), M.engWire));
  });
  // Bobina em bloco, com a moldura de chapa, presa no alto da capa à esquerda
  const coil = group(mesh(soft(.046, .070, .040, .005), M.black), mesh(soft(.030, .084, .008, .002), alu, 0, 0, .016), mesh(soft(.030, .084, .008, .002), alu, 0, 0, -.016), mesh(soft(.030, .010, .040, .002), alu, 0, .038, 0), mesh(up([[.011, 0], [.011, .016], [.008, .022], [0, .022]], 28).rotateX(Math.PI), M.rubber, -.012, -.034, 0), mesh(soft(.020, .016, .024, .003), M.black, -.026, -.014, 0)); coil.position.set(x1 - .030, .668, -.212); coil.rotation.set(-.10, 0, -.12); g.add(coil); for (const y of [.704, .632]) bolt(g, M.chrome, x1 - .004, y, -.182);
  g.add(mesh(tube([[x1 - .044, .622, -.215], [x1 - .050, .600, -.214], [x1 - .085, .606, -.198], [x1 - .12, .640, -.172], [dx - .004, .638, dz - .012], [dx, .610, dz]], .0042, { seg: 90, radial: 12 }), M.engWire), mesh(tube([[x1 - .056, .654, -.212], [x1 - .085, .630, -.226], [x1 - .10, .58, -.216], [-1.64, .548, -.19]], .0030, { seg: 60, radial: 10 }), M.engWire));
  g.add(mesh(soft(.018, .050, .070, .003), M.black, -1.346, .715, .075), mesh(soft(.022, .012, .078, .002), M.steelDark, -1.347, .688, .075)); // caixinha de relé na parede da frente
  // Bomba de gasolina, tubo de combustível e fiação do dínamo
  g.add(mesh(up([[.016, 0], [.018, .02], [.032, .030], [.034, .036], [.032, .042], [.026, .056], [.012, .062], [0, .062]]), alu, -1.585, .480, -.175), mesh(tube([[-1.585, .530, -.205], [-1.60, .55, -.215], [-1.61, .62, -.19], [-1.600, .685, -.13], [ix, .70, iz - .052]], .0042, { seg: 70, radial: 12 }), M.brass));
  g.add(mesh(tube([[x1 - .05, cy + .05, cz + .02], [x1 - .03, cy + .085, cz + .05], [x1 - .012, .71, .19], [x1 - .010, .69, .25], [x1 - .010, .60, .300], [x1 + .01, .50, .315]], .0045, { seg: 80, radial: 10 }), M.rubber));
  return g;
}

/** Tubo de seção variável: cada ponto traz [x, y, z, raio]. */
function pipe(pts, seg = 60, radial = 28) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), f = c.computeFrenetFrames(seg, false), n = pts.length - 1;
  return grid(Array.from({ length: seg + 1 }, (_, i) => { const t = c.getUtoTmapping(i / seg) * n, k = Math.min(n - 1, Math.floor(t)), r = (pts[k][3] ?? .01) + ((pts[k + 1][3] ?? .01) - (pts[k][3] ?? .01)) * (t - k), p = c.getPointAt(i / seg), N = f.normals[i], B = f.binormals[i]; return Array.from({ length: radial + 1 }, (_, j) => { const a = j / radial * TAU; return [p.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x), p.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y), p.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z)]; }); }));
}
/** Mangueira de silicone com abraçadeira nas duas pontas. */
function hose(g, M, pts, r, mat = M.engHose, seg = 50) {
  g.add(mesh(pipe(pts.map(p => [...p, r]), seg), mat)); const d = (a, b) => b.map((v, i) => v - a[i]), at = (a, b, q) => { const u = d(a, b), l = Math.hypot(...u); return a.map((v, i) => v + u[i] / l * q); };
  for (const [a, b] of [[pts[0], pts[1]], [pts.at(-1), pts.at(-2)]]) { g.add(mesh(new THREE.TorusGeometry(r - .001, .0022, 10, 36).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...d(a, b)).normalize())).translate(...a), mat)); clamp(g, M, at(a, b, .010), d(a, b), r + .0012); }
}
/** Turbina: caracol do compressor em alumínio, com o rotor à vista, mancal e caracol quente de ferro. Entrada virada para trás. */
function turbo(M, g, x, y, z) {
  const t = group(), N = 72, row = (i, R0, k, w) => { const a = i / N * TAU, r = .012 + .017 * i / N, R = R0 + r * k; return Array.from({ length: 21 }, (_, j) => { const b = j / 20 * TAU, q = R + r * Math.cos(b); return [w + r * .95 * Math.sin(b), q * Math.cos(a), q * Math.sin(a)]; }); };
  const scroll = (w, R0, mat) => t.add(mesh(grid(Array.from({ length: N + 1 }, (_, i) => row(i, R0, .55, w))), mat));
  scroll(0, .042, M.engAlu); // boca de saída reta, no fim do caracol, subindo para o meio do cofre
  t.add(mesh(aft([[.060, -.016], [.060, .004], [.052, .012], [.043, .018], [.041, .034], [.039, .040], [.035, .040], [.031, .030], [.029, .008]], 64), M.engAlu), mesh(new THREE.CircleGeometry(.030, 40).rotateY(-Math.PI / 2), M.under, -.007, 0, 0));
  const blade = new THREE.PlaneGeometry(.018, .024, 1, 4); { const p = blade.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .018; p.setXYZ(i, p.getX(i) - .016, v, p.getX(i) * .55 + v * v * 5); } blade.computeVertexNormals(); }
  ring(7, a => { const b = mesh(blade, M.chrome); b.rotation.x = a; t.add(b); }); t.add(mesh(aft([[.011, -.004], [.008, .014], [.005, .024], [.0045, .030], [0, .031]], 24), M.chrome));
  ring(6, a => bolt(t, M.steelDark, -.013, .058 * Math.cos(a), .058 * Math.sin(a), [-1, 0, 0], .6));
  t.add(mesh(aft([[.040, -.052], [.040, -.046], [.028, -.044], [.026, -.030], [.044, -.022], [.056, -.018], [.056, -.012]], 48), M.engIron), mesh(aft([[.020, -.120], [.030, -.118], [.030, -.092], [.050, -.086]], 40), M.engIron)); scroll(.072, .034, M.engIron);
  // Atuador da válvula de alívio, com a haste, e a linha de óleo
  t.add(mesh(up([[0, 0], [.018, 0], [.021, .004], [.021, .012], [.023, .014], [.021, .016], [.018, .026], [0, .028]], 36), M.brass, -.004, -.072, -.012), mesh(tube([[-.004, -.060, -.012], [.03, -.060, -.016], [.07, -.050, -.020]], .0022), M.chrome));
  t.add(mesh(new THREE.CylinderGeometry(.007, .007, .012, 6), M.brass, .036, .032, 0), mesh(tube([[.036, .036, 0], [.04, .052, .02], [.05, .040, .06], [.06, -.06, .09], [.05, -.15, .10]], .0042, { seg: 60, radial: 12 }), M.steelDark));
  t.position.set(x, y, z); g.add(t); // a boca: do fim do caracol, no alto, para a direita do carro
  const R = .042 + .029 * .55; g.add(mesh(pipe([[x, y + R, z - .004, .0275], [x, y + R + .001, z + .03, .0265], [x, y + R + .001, z + .055, .0265]], 16), M.engAlu)); return [x, y + R + .001, z + .048];
}

/** Subaru EJ montado como nas adaptações: volante para a frente do carro e correias para trás. Comando simples ou duplo, aspirado, turbo ou turbo com intercooler. */
function boxer(M, c) {
  const g = group(), alu = M.engAlu, blk = M.black, twin = c.engine === 'ej20' || c.engine === 'ej25d', big = c.engine === 'ej25' || c.engine === 'ej25d', blown = c.turbo !== 'sem', cool = c.turbo === 'intercooler';
  const box = (m, x, y, z, w, h, d, r = .006) => { const o = mesh(soft(w, h, d, r), m, x, y, z); g.add(o); return o; };
  // Bloco fundido, partido no meio, com nervuras; cabeçotes dos dois lados
  box(alu, -1.53, .452, 0, .32, .13, .27, .016); box(alu, -1.53, .521, 0, .30, .012, .030, .004); for (const x of [-1.41, -1.49, -1.57, -1.65]) for (const s of [1, -1]) bolt(g, M.steelDark, x, .519, s * .026, [0, 1, 0], .8);
  for (const s of [1, -1]) {
    for (let i = 0; i < 6; i++) box(alu, -1.405 - i * .05, .515, s * .085, .006, .016, .085, .002);
    box(alu, -1.53, .440, s * .195, .31, .090, .13, .012); box(alu, -1.53, .438, s * .305, .32, twin ? .106 : .088, .105, .012);
    box(twin ? alu : blk, -1.53, .436, s * .392, .31, twin ? .098 : .084, .085, .022); for (const x of [-1.40, -1.49, -1.57, -1.66]) bolt(g, M.steelDark, x, twin ? .487 : .480, s * .388, [0, 1, 0], .8);
    for (const x of [-1.455, -1.605]) { box(alu, x, .497, s * .305, .085, .014, .070, .004); for (const q of [-.034, .034]) bolt(g, M.steelDark, x + q, .503, s * .305, [0, 1, 0], .9); }
  }
  // Capas da correia dentada: uma roda de comando por lado, ou duas uma sobre a outra, que deixam a capa mais alta
  const cam = twin ? .078 : .070, hi = twin ? .485 : .455, prof = []; for (let i = 0; i <= 80; i++) { const z = -.375 + .75 * i / 80, side = Math.abs(Math.abs(z) - .295), lobe = side < cam ? hi - cam * .62 + Math.sqrt(cam * cam - side * side) * .9 : 0, mid = .452 + .030 * Math.exp(-((z / .09) ** 2)); prof.push([z, Math.max(lobe, mid - .03 * Math.max(0, Math.abs(z) - .3) / .075)]); }
  const faceX = -1.745; g.add(mesh(grid(prof.map(([z, y]) => [[-1.692, y - .002], [-1.700, y], [-1.732, y], [-1.740, y - .003], [faceX, y - .010], [faceX, .392]].map(([x, v]) => [x, v, z]))), M.engCap));
  for (const s of [1, -1]) { g.add(mesh(aft([[Math.min(cam * .78, .045), -.002], [Math.min(cam * .76, .044), .003], [cam * .60, .004], [cam * .56, .001], [0, .001]], 56), M.engCap, faceX, hi - cam * .55, s * .295)); for (const [z, y] of [[.225, .47], [.36, twin ? .50 : .475], [.10, .455]]) bolt(g, M.steelDark, faceX + .001, y - .03, s * z, [-1, 0, 0], .8); }
  // Alternador, com aletas e janelas, suporte e correia estriada
  const ay = .600, az = .085, a0 = -1.625; g.add(mesh(aft([[0, 0], [.040, 0], [.058, .008], [.066, .020], [.066, .046], [.063, .048], [.063, .066], [.066, .068], [.066, .092], [.056, .108], [.030, .114], [.022, .122], [0, .122]], 72), alu, a0, ay, az));
  ring(22, a => { for (const [x, w] of [[a0 - .030, .026], [a0 - .084, .026]]) { const s = mesh(soft(w, .003, .0068, .0012), M.under, x, ay + .0662 * Math.cos(a), az + .0662 * Math.sin(a)); s.rotation.x = a; g.add(s); } });
  ring(12, a => { const s = mesh(soft(.003, .020, .007, .001), M.under, a0 - .1085, ay + .044 * Math.cos(a), az + .044 * Math.sin(a)); s.rotation.x = a; s.rotation.order = 'XYZ'; g.add(s); });
  for (const s of [1, -1]) { const ear = box(alu, a0 - .060, ay - .018 * s, az + s * .078, .030, .034, .036, .010); ear.rotation.x = .4; bolt(g, M.steelDark, a0 - .077, ay - .018 * s, az + s * .082, [-1, 0, 0], 1.2); }
  const ribs = (r, w = .024) => aft([[0, -w / 2], [r, -w / 2], ...Array.from({ length: 11 }, (_, i) => [r - (i % 2 ? .0022 : 0), -w / 2 + w * (i + .5) / 11]), [r, w / 2], [r * .72, w / 2], [r * .66, w * .3], [r * .3, w * .3], [r * .28, w * .55], [0, w * .55]], 56), bx = -1.772;
  g.add(mesh(ribs(.030), M.steelDark, bx, ay, az), mesh(ribs(.066), M.engCap, bx, .452, 0), mesh(ribs(.031), M.steelDark, bx, .560, -.095)); bolt(g, M.steelDark, bx - .013, .452, 0, [-1, 0, 0], 2); bolt(g, M.steelDark, bx - .012, ay, az, [-1, 0, 0], 1.4); bolt(g, M.steelDark, bx - .012, .560, -.095, [-1, 0, 0], 1.2);
  { // correia por fora das três polias
    const P = [[ay, az, .031], [.560, -.095, .032], [.452, 0, .067]], pts = []; P.forEach(([y, z, r], i) => { const q = P[(i + 2) % 3], n = P[(i + 1) % 3], nrm = ([y0, z0, r0], [y1, z1, r1]) => { const d = Math.hypot(y1 - y0, z1 - z0); return Math.atan2(z1 - z0, y1 - y0) + Math.acos((r0 - r1) / d); }; let s = nrm(q, [y, z, r]), e = nrm([y, z, r], n); while (e < s) e += TAU; for (let k = 0; k <= 20; k++) { const a = s + (e - s) * k / 20; pts.push([y + r * Math.cos(a), z + r * Math.sin(a), Math.cos(a), Math.sin(a)]); } }); pts.push(pts[0]);
    g.add(mesh(grid(pts.map(([y, z, ny, nz]) => [[-.011, 0], [.011, 0], [.011, .004], [-.011, .004], [-.011, 0]].map(([u, v]) => [bx + u, y + ny * v, z + nz * v]))), M.rubber));
  }
  box(blk, -1.705, .520, -.120, .016, .050, .15, .008); box(blk, -1.700, .545, .02, .014, .020, .16, .005); for (const z of [-.18, -.06, .07]) bolt(g, M.steelDark, -1.714, .528, z, [-1, 0, 0], 1.1);
  // Coletor de admissão: corpo central e quatro tubos que abrem para os lados e descem até os cabeçotes
  const paint = M.engPaint, k = big ? 1.12 : 1, py = .672; g.add(mesh(pipe([[-1.400, py + .022, 0, .030], [-1.44, py + .010, 0, .042], [-1.50, py, 0, .046], [-1.57, py - .004, 0, .044], [-1.625, py - .006, 0, .032], [-1.640, py - .006, 0, .004]], 60), paint));
  for (const s of [1, -1]) for (const [x, e] of [[-1.475, -1.455], [-1.585, -1.605]]) {
    g.add(mesh(pipe([[x, py - .004, s * .012, .030 * k], [x, py + .010, s * .08, .027 * k], [(x + e) / 2, py + .020, s * .155, .0255 * k], [e, py + .004, s * .235, .0255 * k], [e, .610, s * .290, .0255 * k], [e, .552, s * .305, .027 * k], [e, .504, s * .305, .029 * k]], 90), paint)); box(paint, e, .510, s * .305, .088, .012, .074, .005);
    const inj = group(mesh(up([[.008, 0], [.010, .004], [.010, .028], [.0075, .032], [.0075, .048]], 20), M.engInj), mesh(soft(.016, .014, .012, .003), blk, .012, .030, 0)); inj.position.set(e, .556, s * .272); inj.rotation.x = -s * .7; g.add(inj);
  }
  for (const s of [1, -1]) { g.add(mesh(tube([[-1.415, .596, s * .236], [-1.53, .596, s * .236], [-1.655, .596, s * .236]], .0085, { seg: 20, radial: 16 }), M.chrome)); box(alu, -1.53, .655, s * .085, .050, .006, .024, .002); }
  g.add(mesh(tube([[-1.655, .596, -.236], [-1.672, .612, -.225], [-1.676, .652, -.10], [-1.676, .655, 0], [-1.676, .652, .10], [-1.672, .612, .225], [-1.655, .596, .236]], .0062, { seg: 90, radial: 12 }), M.rubber));
  // Corpo de borboleta: a boca vira para o lado de onde vem o ar
  const ts = cool ? 1 : -1, ty = .735, tx = -1.425, body = group(mesh(lathe([[.027, -.034], [.036, -.032], [.036, -.026], [.031, -.024], [.031, .018], [.0335, .020], [.0335, .034], [.028, .034], [.0265, .020]], 48), alu), mesh(new THREE.CircleGeometry(.027, 36), M.brass, 0, 0, .004), mesh(new THREE.CylinderGeometry(.035, .035, .006, 40).rotateX(Math.PI / 2), alu, 0, 0, -.033), mesh(soft(.018, .040, .030, .004), blk, -.036, -.004, 0), mesh(lathe([[0, .010], [.017, .008], [.019, .003], [.019, -.004], [0, -.004]]).rotateY(Math.PI / 2), M.brass, .036, 0, -.004)); body.position.set(tx, ty, ts * .018); if (ts < 0) body.rotation.y = Math.PI; g.add(body); box(alu, tx, ty - .032, 0, .056, .030, .050, .008);
  const mouth = [tx, ty, ts * .050];
  // Ignição: bobina no meio do coletor com quatro cabos, ou uma bobina em cada vela nos motores de comando duplo
  const top = py + .046;
  if (!twin) {
    box(blk, -1.540, top + .016, 0, .070, .030, .062, .006); box(blk, -1.540, top + .034, 0, .050, .010, .040, .004); for (const q of [-.046, .046]) bolt(g, M.steelDark, -1.540 + q, top + .004, 0, [0, 1, 0], .9);
    for (const s of [1, -1]) for (const [i, x] of [[0, -1.525], [1, -1.557]]) { const e = i ? -1.640 : -1.415; g.add(mesh(new THREE.CylinderGeometry(.0075, .0075, .024, 16).rotateX(Math.PI / 2), M.rubber, x, top + .018, s * .042), mesh(tube([[x, top + .018, s * .050], [x - .004, top + .020, s * .09], [(x + e) / 2, py + .062 - i * .004, s * .19], [e, py + .020, s * .30], [e, .60, s * .368], [e, .500, s * .385]], .0042, { seg: 90, radial: 10 }), M.engWire), mesh(new THREE.CylinderGeometry(.008, .010, .05, 16), M.rubber, e, .500, s * .385)); }
  } else for (const s of [1, -1]) for (const x of [-1.455, -1.605]) { const q = group(mesh(soft(.036, .020, .044, .004), blk), mesh(soft(.018, .014, .020, .003), M.engInj, 0, .004, s * -.028)); q.position.set(x, .500, s * .388); g.add(q, mesh(tube([[x, .505, s * .360], [x - .008, .53, s * .352], [-1.53, .548, s * .350], [-1.66, .548, s * .340], [-1.69, .53, s * .25]], .0042, { seg: 50, radial: 10 }), M.engWire)); }
  // Chicote, mangueiras de vácuo e sensores
  g.add(mesh(tube([[-1.40, .60, -.16], [-1.45, .618, -.130], [-1.56, .612, -.125], [-1.645, .598, -.14], [-1.69, .57, -.20], [-1.69, .50, -.24]], .0075, { seg: 80, radial: 12 }), M.engWire), mesh(tube([[-1.47, top - .016, .028], [-1.475, .752, .05], [-1.50, .742, .10], [-1.60, .70, .140], [-1.635, .63, .135], [-1.64, .505, .110]], .0036, { seg: 80, radial: 10 }), blown ? M.engHose : M.rubber));
  box(blk, -1.600, top + .004, .004, .026, .022, .020, .003); box(M.engInj, -1.600, top + .016, .004, .014, .008, .014, .002);
  // Bocal de óleo com tampa amarela de gomos e a vareta
  const ox = -1.690, oz = .225; g.add(mesh(pipe([[-1.655, .47, .20, .014], [ox + .006, .53, oz - .006, .014], [ox, .580, oz, .016]], 24), blk), mesh(up([[.022, .580], [.022, .588], [.030, .590], [.030, .604], [.026, .608], [.018, .609], [.016, .606], [0, .606]], 48), M.engYellow, ox, 0, oz)); ring(8, a => g.add(mesh(soft(.010, .016, .010, .003), M.engYellow, ox + .030 * Math.cos(a), .598, oz + .030 * Math.sin(a))));
  g.add(mesh(tube([[-1.675, .46, .150], [-1.690, .56, .168], [-1.692, .640, .172]], .0038, { seg: 30 }), M.steelDark), mesh(soft(.010, .022, .034, .005), M.engYellow, -1.692, .652, .172));
  // Água: cano de alumínio, mangueira grossa e reservatório
  g.add(mesh(pipe([[-1.60, .50, -.10, .020], [-1.655, .545, -.135, .020], [-1.668, .550, -.20, .020]], 24), alu)); hose(g, M, [[-1.668, .550, -.185], [-1.672, .548, -.24], [-1.690, .530, -.33], [-1.700, .47, -.385], [-1.700, .405, -.395]], .0235);
  const rx = cool || blown ? -1.700 : -1.400, rz = cool || blown ? .385 : .385, ry = cool || blown ? .50 : .545; g.add(mesh(up([[0, 0], [.036, 0], [.040, .004], [.040, .146], [.036, .152], [.020, .158], [.020, .168], [0, .168]], 56), alu, rx, ry, rz), mesh(up([[0, .168], [.027, .168], [.029, .172], [.029, .184], [.025, .188], [0, .188]], 40), M.engYellow, rx, ry, rz)); ring(6, a => g.add(mesh(soft(.012, .012, .010, .003), M.engYellow, rx + .028 * Math.cos(a), ry + .178, rz + .028 * Math.sin(a))));
  for (const q of [.03, .12]) clamp(g, M, [rx, ry + q, rz], [0, 1, 0], .0412);
  if (!blown) { // aspirado: cotovelo e filtro cônico
    hose(g, M, [mouth, [tx, ty, -.10], [tx, ty - .004, -.16], [tx, ty - .010, -.215]], .0345); const f = group(mesh(lathe([[.030, -.004], [.042, 0], [.046, .006], [.046, .016]], 56), blk), mesh(lathe([[.030, .108], [.033, .112], [.030, .118], [0, .119]], 56), M.chrome)); const pleat = Array.from({ length: 145 }, (_, i) => { const a = i / 144 * TAU, d = i % 4 < 2 ? 0 : .0045; return [[.0445 - d, .014], [.0325 - d * .7, .110]].map(([r, z]) => [r * Math.cos(a), r * Math.sin(a), z]); }); f.add(mesh(grid(pleat), M.engRed)); f.position.set(tx, ty - .012, -.222); f.rotation.y = Math.PI; f.rotation.x = .06; g.add(f);
  } else {
    const out = turbo(M, g, -1.655, .700, -.285);
    g.add(mesh(pipe([[-1.555, .690, -.300, .024], [-1.50, .660, -.335, .025], [-1.455, .59, -.375, .026], [-1.44, .48, -.405, .026]], 40), M.engIron)); // saída do escape
    if (!cool) hose(g, M, [out, [-1.655, .760, -.195], [-1.625, .763, -.150], [-1.545, .758, -.150], [-1.475, .748, -.165], [-1.432, .738, -.135], [tx, ty, -.085], mouth], .0315, M.engHose, 90);
    else { // turbo, cano por cima, intercooler na frente à direita e volta para a borboleta
      hose(g, M, [out, [-1.655, .760, -.185], [-1.635, .768, -.150], [-1.630, .770, -.110]], .0310); g.add(mesh(pipe([[-1.630, .770, -.125, .0285], [-1.625, .771, -.05, .0285], [-1.620, .771, .10, .0285], [-1.618, .770, .215, .0285]], 30), M.chrome));
      hose(g, M, [[-1.618, .770, .195], [-1.616, .769, .25], [-1.590, .766, .315], [-1.530, .760, .345], [-1.455, .752, .345], [-1.430, .750, .345]], .0310);
      const ix = -1.385, iy = .745; box(alu, ix, iy, .225, .070, .112, .006, .002); for (const z of [.110, .340]) box(alu, ix, iy, z, .074, .118, .050, .014); for (let i = 0; i < 7; i++) box(alu, ix, iy - .051 + i * .017, .225, .070, .0052, .190, .001); for (let i = 0; i < 46; i++) { const z = .134 + i * .004; box(M.steelDark, ix, iy, z, .062, .104, .0011, .0004); } // colmeia
      hose(g, M, [[ix - .010, iy - .004, .092], [-1.405, .742, .080], [tx + .004, ty + .001, .066], mouth], .0325, M.engHose, 24);
      const v = group(mesh(up([[.014, 0], [.014, .010], [.022, .012], [.024, .016], [.024, .030], [.021, .032], [.021, .036], [.024, .038], [.022, .046], [0, .047]], 44), M.engRed), mesh(new THREE.CylinderGeometry(.009, .009, .028, 20).rotateX(Math.PI / 2), M.engRed, 0, .020, .032)); v.position.set(-1.645, .768, .060); v.rotation.z = 1.25; g.add(v); // válvula de alívio
    }
    const q = group(mesh(up([[0, 0], [.018, 0], [.020, .003], [.020, .030], [.024, .032], [.024, .040], [.020, .042], [.018, .060], [.006, .062], [.006, .070], [0, .070]], 44), M.engRed), mesh(aft([[0, 0], [.019, 0], [.020, .003], [.020, .010], [.0175, .011], [.0172, .008], [0, .008]], 40), M.chrome, -.024, .012, 0), mesh(new THREE.CircleGeometry(.0172, 36).rotateY(-Math.PI / 2), M.white, -.0325, .012, 0), mesh(soft(.001, .013, .0018, .0004), M.engRed, -.0332, .016, .003)); q.position.set(-1.735, .580, -.190); g.add(q); // regulador de combustível com relógio
    ring(9, (a, i) => { if (i < 8) { const m = mesh(soft(.0008, .0035, .0010, .0002), blk, -1.7678, .592 + .0145 * Math.cos(a + .5), -.190 + .0145 * Math.sin(a + .5)); m.rotation.x = a + .5; g.add(m); } });
    g.add(mesh(tube([[-1.735, .600, -.214], [-1.715, .612, -.245], [-1.68, .604, -.240], [-1.655, .596, -.236]], .0068, { seg: 40, radial: 14 }), M.steelDark));
  }
  return g;
}

/** Tanque e o que aparece no vão da frente, como no Fusca: tanque preto com boca e tampa, trinco, travessa, rebaixo do estepe e reservatório do freio. */
export function tank(M) {
  const g = group(), box = (m, x, y, z, w, h, d, r = .006) => { const o = mesh(soft(w, h, d, r), m, x, y, z); g.add(o); return o; };
  // Tanque: duas meias conchas estampadas, unidas por uma aba; por cima ele desce para a frente
  const X = 1.165, rim = (k, n = 144) => Array.from({ length: n + 1 }, (_, i) => { const a = i / n * TAU, p = v => Math.sign(v) * Math.abs(v) ** .34; return [X + .190 * k * p(Math.cos(a)), .335 * k * p(Math.sin(a)) * (1 - .08 * p(Math.cos(a)))]; });
  const level = (x, h) => .505 + h - (x - X) * .16, shell = list => mesh(grid(rim(1).map((_, i) => list.map(([k, h]) => { const [x, z] = rim(k)[i]; return [x, level(x, h), z]; }))), M.engCap), close = m => { const n = m.geometry.attributes.normal, w = n.count / 145, v = new THREE.Vector3(), u = new THREE.Vector3(); for (let i = 0; i < w; i++) { const j = n.count - w + i; v.fromBufferAttribute(n, i).add(u.fromBufferAttribute(n, j)).normalize(); for (const k of [i, j]) n.setXYZ(k, v.x, v.y, v.z); } return m; }; // sem emenda na volta
  const press = k => k < .5 ? 0 : .004 * Math.sin((k - .5) * Math.PI * 6); g.add(close(shell([[1, 0], [1, .004], [.955, .006], [.945, .012], [.94, .060], [.925, .078], [.89, .088], [.84, .091], ...[.78, .70, .62, .54, .46, .38, .30, .20, .10, 0].map(k => [k, .092 + press(k)])])), shell([[1, 0], [.955, -.002], [.945, -.010], [.93, -.09], [.88, -.112], [0, -.115]]));
  rim(.978, 14).slice(0, 14).forEach(([x, z]) => bolt(g, M.steelDark, x, level(x, .006), z, [0, 1, 0], .9));
  const nx = 1.075, nz = .185, ny = level(nx, .09); g.add(mesh(up([[.060, 0], [.052, .006], [.040, .010], [.036, .020], [.036, .046], [.040, .048]], 56), M.engCap, nx, ny, nz), mesh(up([[.043, .044], [.045, .047], [.045, .060], [.042, .065], [.030, .068], [.028, .072], [0, .073]], 56), M.chrome, nx, ny, nz)); ring(16, a => g.add(mesh(soft(.004, .012, .007, .0015), M.chrome, nx + .0450 * Math.cos(a), ny + .0535, nz + .0450 * Math.sin(a))));
  const sx = 1.135, sy = level(sx, .091); g.add(mesh(up([[.034, 0], [.034, .004], [.022, .006], [.020, .012], [0, .013]], 44), M.steelDark, sx, sy, -.06)); ring(5, a => bolt(g, M.chrome, sx + .027 * Math.cos(a), sy + .004, -.06 + .027 * Math.sin(a), [0, 1, 0], .55)); // boia do marcador
  g.add(mesh(tube([[sx, sy + .012, -.06], [sx - .01, sy + .035, -.07], [1.03, .655, -.13], [.965, .640, -.22], [.935, .60, -.33]], .0035, { seg: 70, radial: 10 }), M.engWire), mesh(tube([[nx, ny + .034, nz + .034], [nx - .01, ny + .040, nz + .07], [1.00, .66, .30], [.95, .62, .345], [.94, .52, .35]], .0055, { seg: 60, radial: 12 }), M.rubber));
  for (const s of [1, -1]) { box(M.steelDark, X, level(X, .010), s * .352, .040, .004, .045, .0015); bolt(g, M.chrome, X, level(X, .012), s * .358, [0, 1, 0], 1.2); }
  // Degrau de trás com o trinco redondo
  box(M.bay, .935, .690, 0, .100, .012, .80, .004); box(M.bay, .984, .655, 0, .008, .075, .80, .003); g.add(mesh(up([[.046, 0], [.046, .004], [.038, .010], [.022, .011], [.019, .016], [.012, .016], [.011, .006]], 56), M.steelDark, .935, .696, 0)); ring(3, a => bolt(g, M.chrome, .935 + .037 * Math.cos(a), .706, .037 * Math.sin(a), [0, 1, 0], .7));
  // Reservatório do freio
  const bx = .945, bz = -.26; g.add(mesh(up([[0, 0], [.028, 0], [.031, .003], [.031, .050], [.027, .056], [.019, .058], [.019, .062]], 48), M.white, bx, .690, bz), mesh(up([[.023, .058], [.024, .060], [.024, .072], [.021, .075], [0, .076]], 40), M.black, bx, .690, bz)); clamp(g, M, [bx, .722, bz], [0, 1, 0], .0318);
  // Travessa com furos e, na frente, o rebaixo redondo do estepe
  box(M.bay, 1.405, .475, 0, .050, .045, .76, .008); for (const z of [-.28, -.14, 0, .14, .28]) g.add(mesh(new THREE.CylinderGeometry(.012, .012, .001, 24), M.under, 1.405, .4985, z)); for (const z of [-.33, .33]) bolt(g, M.chrome, 1.405, .498, z, [0, 1, 0], 1.3);
  g.add(mesh(up([[.150, .030], [.146, .034], [.138, .034], [.132, .028], [.128, .006], [.118, 0], [.050, .001], [.046, .010], [.030, .013], [0, .013]], 96), M.engCap, 1.573, .336, 0)); bolt(g, M.steelDark, 1.573, .349, 0, [0, 1, 0], 2);
  g.add(mesh(tube([[1.42, .505, -.345], [1.50, .50, -.335], [1.62, .485, -.318], [1.70, .47, -.28]], .0065, { seg: 50, radial: 12 }), M.engWire));
  return g;
}

export function engine(M, c) { const g = (c.engine === 'fusca' ? fusca : boxer)(M, c); g.name = 'Motor'; return g; }
