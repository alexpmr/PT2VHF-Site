// Som, antena e rádio portátil: tudo opcional. Cada função devolve um THREE.Group pronto para montar no carro.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { deckY } from './body.js';
import { group, lathe, mesh, metric, tube } from './geom.js';

const TAU = Math.PI * 2, soft = (w, h, d, r = .004) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * .49, h * .49, d * .49)), cyl = (r0, r1, h, n = 32) => new THREE.CylinderGeometry(r0, r1, h, n).rotateX(Math.PI / 2);
const around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i)), torus = (R, r, z, m, n = 64) => mesh(new THREE.TorusGeometry(R, r, 10, n), m, 0, 0, z);

/** Alto-falante virado para +Z, com o anel de fora em R: cone, domo, anel com parafusos e tela de arame. */
function speaker(M, R, trim, bare) {
  const k = R - .012, g = group(mesh(lathe([[R, -.002], [R, .006], [R - .003, .009], [k + .002, .010], [k, .007], [k, -.004]], 72), trim));
  // Nas laterais o cone é raso, à frente do forro; na caixa, que é vazada, ele afunda de verdade
  const deep = bare ? R * .30 : -.0025;
  g.add(mesh(lathe([[k, .002], [k - .004, .007], [k - .010, .007], [k - .014, .003], [k * .36, -deep]], 64), M.rubber), mesh(lathe([[k * .38, .001 - deep], [k * .30, .005 - deep], [k * .16, .007 - deep], [0, .0075 - deep]], 40), bare ? trim : M.black));
  for (const o of around(4, a => mesh(new THREE.SphereGeometry(.0032, 12, 8).scale(1, 1, .5), M.steelDark, (R - .006) * Math.cos(a + TAU / 8), (R - .006) * Math.sin(a + TAU / 8), .0098))) g.add(o);
  if (bare) return g; // o subwoofer fica com o cone à mostra, só com uma barra de proteção
  const bulge = r => .010 + .008 * (1 - (r / k) ** 2); // tela levemente abaulada: aros finos e raios por trás
  for (let r = k - .004; r > .010; r -= .0052) g.add(torus(r, .00105, bulge(r), trim));
  g.add(...around(8, a => mesh(tube(Array.from({ length: 7 }, (_, i) => { const r = .008 + (k - .009) * i / 6; return [r * Math.cos(a), r * Math.sin(a), bulge(r) - .0012]; }), .0013, { seg: 12, radial: 6 }), trim)), mesh(lathe([[.0115, bulge(0) - .002], [.0105, bulge(0) + .0012], [0, bulge(0) + .002]], 32), trim));
  return g;
}
/** Medidas de cada tamanho: raio do anel e quanto estica no comprimento. */
export const SPEAKERS = { cinco: [.067, 1], seis: [.083, 1], oval: [.082, 1.42] };

/** Toca-fitas antigo de dois botões, virado para +Z, com a frente em z = 0 e a caixa para trás. */
function cassette(M, dark) {
  const face = dark ? M.black : M.chrome, g = group(mesh(soft(.176, .050, .140, .003), M.under, 0, 0, -.076), mesh(soft(.190, .056, .008, .003), face, 0, 0, -.002));
  // Visor preto: porta da fita em cima e a escala do rádio embaixo
  g.add(mesh(soft(.114, .035, .006, .002), M.black, 0, .006, .002), mesh(soft(.102, .0135, .003, .0012), M.rubber, 0, .0135, .0046), mesh(soft(.100, .0012, .0026, .0005), M.chrome, 0, .0062, .0058));
  g.add(mesh(new THREE.PlaneGeometry(.104, .0125), M.screens.deck, 0, -.0035, .0054));
  for (let i = 0; i < 5; i++) { const b = mesh(soft(.0175, .0075, .010, .0016), dark ? M.steelDark : M.chrome, -.042 + i * .021, -.0195, .005); b.rotation.x = -.12; g.add(b); }
  for (const s of [1, -1]) { // botões torneados, com um anel atrás, como os de volume e sintonia da época
    const k = group(mesh(lathe([[.0165, 0], [.0165, .004], [.0155, .005], [.0140, .005]], 48), M.black), mesh(lathe([[.0132, .004], [.0130, .018], [.0120, .0198], [.0105, .0202], [.0100, .0192], [0, .0192]], 48), M.chrome), ...around(30, a => mesh(soft(.0009, .0009, .0125, .0003), M.chrome, .0132 * Math.cos(a), .0132 * Math.sin(a), .0108)), mesh(soft(.0012, .007, .0008, .0003), M.black, 0, .0062, .0196));
    k.position.set(s * .0765, 0, .002); k.rotation.z = -s * .6; g.add(k);
  }
  return g;
}

/** Som do carro: toca-fitas embaixo dos três relógios, alto-falantes nas laterais, perto dos pés, e a caixa atrás dos bancos. */
export function audio(M, c) {
  const g = group(), trim = c.grille === 'cromado' ? M.chrome : M.black;
  if (c.deck !== 'sem') { // mesma posição e inclinação da chapa dos relógios, pendurado nela por duas chapinhas
    const p = group(cassette(M, c.deck === 'preto').translateX(-.072).translateY(-.2275).translateZ(.008), ...[-.150, .006].map(x => mesh(soft(.012, .030, .003, .001), M.steelDark, x, -.192, -.0050)));
    p.rotation.order = 'YXZ'; p.rotation.y = -Math.PI / 2; p.rotation.x = -.12; p.position.set(.443, .705, -.02); p.name = 'Toca-fitas'; g.add(p);
  }
  if (c.speaker !== 'sem') for (const s of [1, -1]) {
    const [R, k] = SPEAKERS[c.speaker], a = speaker(M, R, trim); a.scale.x = k; a.position.set(k > 1 ? .535 : .55, .475, s * .5305); a.rotation.y = s > 0 ? Math.PI : 0; a.name = 'Alto-falante'; g.add(a);
  }
  if (c.sub === 'com') { // caixa forrada em carpete sobre a prateleira, com a frente inclinada para trás
    const W = .33, prof = [[-1.030, .552], [-1.030, .792], [-.868, .792], [-.800, .552]], tip = -Math.atan2(.068, .240), body = new THREE.Shape(prof.map(([x, y], i) => new THREE.Vector2(x - (i > 1 ? .055 : 0), y))), b = mesh(metric(new THREE.ExtrudeGeometry(body, { depth: 2 * W - .016, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 3 }).translate(0, 0, -W + .008), .12), M.carpet), front = new THREE.Shape([[-W, -.1285], [W, -.1285], [W, .1285], [-W, .1285]].map(p => new THREE.Vector2(...p))), sp = group(speaker(M, .108, trim, true));
    for (const x of [-.045, .045]) sp.add(mesh(tube([[x, -.100, .008], [x, -.085, .022], [x, 0, .026], [x, .085, .022], [x, .100, .008]], .0032, { radial: 10, seg: 40 }), trim));
    sp.position.set(-.8245, .672, 0); sp.rotation.order = 'YXZ'; sp.rotation.y = Math.PI / 2; sp.rotation.x = tip; front.holes.push(new THREE.Path().absarc(0, 0, .100, 0, TAU)); sp.add(mesh(metric(new THREE.ExtrudeGeometry(front, { depth: .060, bevelEnabled: false, curveSegments: 40 }).translate(0, 0, -.060), .12), M.carpet)); b.name = 'Caixa do subwoofer'; g.add(b, sp);
  }
  return g;
}

/** Antena no para-lama da frente ou, a chicote, atrás; side: dir ou esq. */
export function antenna(M, c) {
  const g = group(); if (c.antenna === 'sem') return g;
  const s = c.antSide === 'esq' ? -1 : 1, rear = c.antenna === 'chicote', x = rear ? -1.56 : .775, z = rear ? .492 : .490, // até z = 0,5 a chapa não anda quando os para-lamas se alargam
     y = deckY(x, z), a = group(); a.position.set(x, y, s * z);
  const slope = Math.atan((deckY(x + .01, z) - deckY(x - .01, z)) / .02), tilt = Math.atan((deckY(x, z + .01) - deckY(x, z - .01)) / .02), up = pairs => lathe(pairs, 40).rotateX(-Math.PI / 2), base = group(mesh(up([[.0205, -.004], [.0205, .002], [.018, .005], [.0115, .007], [0, .007]]), M.rubber)); base.rotation.set(-s * tilt, 0, slope); a.add(base);
  const along = (rake, l) => [-Math.sin(rake) * l, Math.cos(rake) * l, 0];
  if (c.antenna === 'telescopica') {
    a.add(mesh(new THREE.SphereGeometry(.0105, 24, 16), M.chrome, 0, .009, 0));
    [[.010, .24, .0042], [.24, .46, .0033], [.46, .67, .0025], [.67, .86, .0017]].forEach(([p, q, r]) => a.add(mesh(tube([along(.44, p), along(.44, q)], r, { radial: 14, seg: 2 }), M.chrome), mesh(new THREE.SphereGeometry(r * 1.18, 14, 10), M.chrome, ...along(.44, q))));
    a.add(mesh(new THREE.SphereGeometry(.0042, 16, 12), M.chrome, ...along(.44, .862)));
  } else if (rear) { // mola na base e vareta que verga um pouco para trás
    a.add(mesh(new THREE.CylinderGeometry(.0095, .012, .016, 6), M.chrome, 0, .013, 0), mesh(tube(Array.from({ length: 145 }, (_, i) => [.0085 * Math.cos(i / 16 * TAU), .022 + i / 144 * .060, .0085 * Math.sin(i / 16 * TAU)]), .0025, { seg: 300, radial: 7 }), M.chrome), mesh(new THREE.CylinderGeometry(.0065, .0095, .024, 20), M.chrome, 0, .094, 0));
    a.add(mesh(tube(Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [-.16 * t * t, .10 + 1.28 * t, 0]; }), .0023, { radial: 10, seg: 60 }), M.black), mesh(new THREE.SphereGeometry(.005, 14, 10), M.rubber, -.16, 1.38, 0));
  } else { // curtinha: pé moldado e haste de borracha com a espiral marcada
    const rod = (l, r) => tube([along(.5, .012), along(.5, l)], r, { radial: 18, seg: 4 }), turn = Array.from({ length: 181 }, (_, i) => { const t = i / 180, [px, py] = along(.5, .035 + t * .125), q = t * 15 * TAU, e = .0047 - .0011 * t; return [px + Math.cos(.5) * e * Math.cos(q), py + Math.sin(.5) * e * Math.cos(q), e * Math.sin(q)]; });
    a.add(mesh(rod(.030, .0075), M.rubber), mesh(rod(.172, .0042), M.rubber), mesh(tube(turn, .0009, { seg: 420, radial: 5 }), M.black), mesh(new THREE.SphereGeometry(.0046, 16, 12), M.rubber, ...along(.5, .172)));
  }
  a.name = 'Antena'; g.add(a); return g;
}

/** Rádio portátil (HT) de radioamador no suporte do painel, entre a chapa dos relógios e o porta-luvas. Medidas do ID-51A: 58 x 105,4 x 26,4 mm, sem a antena. */
export function handheld(M, c) {
  const g = group(); if (c.ht === 'sem') return g;
  const shell = c.ht === 'verde' ? M.htGreen : c.ht === 'azul' ? M.htBlue : M.black, h = group(), arm = mesh(cyl(.011, .011, .084), M.black, 0, -.026, -.056); arm.name = 'Braço do suporte'; // de frente para +Z
  h.add(mesh(soft(.058, .1054, .0230, .009), M.rubber, 0, 0, -.0017), mesh(soft(.0535, .100, .0060, .008), shell, 0, 0, .0092), mesh(soft(.046, .064, .0030, .004), M.black, 0, .0135, .0118));
  h.add(mesh(new THREE.PlaneGeometry(.0375, .0300), M.screens.ht, 0, .0275, .0135), mesh(soft(.044, .0011, .0010, .0004), M.brass, 0, .0085, .0134));
  // Três teclas de cada lado e a tecla de direção no meio
  for (const s of [1, -1]) for (let i = 0; i < 3; i++) h.add(mesh(soft(.0098, .0054, .0026, .0014), M.white, s * .0160, .0032 - i * .0078, .0132), mesh(soft(.0088, .0044, .0030, .0012), M.rubber, s * .0160, .0032 - i * .0078, .0133));
  h.add(mesh(lathe([[.0092, 0], [.0088, .0020], [.0050, .0016], [.0046, .0006]], 40), M.rubber, 0, -.0046, .0130), mesh(soft(.0062, .0062, .0030, .0012), M.htKey, 0, -.0046, .0138));
  for (let r = 0; r < 6; r++) for (let i = 0; i < 6 - r % 2; i++) h.add(mesh(soft(.0052, .0016, .0012, .0006), M.under, (i - (5 - r % 2) / 2) * .0072, -.0255 - r * .0036, .0119)); // alto-falante
  // Em cima: antena de borracha à esquerda e, à direita, o botão de sintonia sobre o anel do volume
  h.add(mesh(lathe([[.0070, 0], [.0070, .010], [.0062, .012], [.0062, .150], [.0048, .158], [0, .160]], 28).rotateX(-Math.PI / 2), M.rubber, -.0180, .0515, -.002), mesh(lathe([[.0092, 0], [.0092, .006], [.0080, .007], [.0068, .007], [.0066, .017], [.0056, .0185], [0, .0185]], 36).rotateX(-Math.PI / 2), M.black, .0165, .0520, -.002), ...around(18, a => mesh(soft(.0010, .0090, .0010, .0003), M.rubber, .0165 + .0067 * Math.cos(a), .0640, -.002 + .0067 * Math.sin(a))));
  // PTT do lado esquerdo e suporte com garras
  h.add(mesh(soft(.0030, .026, .011, .0014), M.black, -.0295, .016, -.001)); for (const s of [1, -1]) h.add(mesh(soft(.0030, .030, .030, .0014), M.steelDark, s * .0312, -.026, -.0035), mesh(soft(.0070, .030, .0030, .0014), M.steelDark, s * .0290, -.026, .0128));
  h.add(mesh(soft(.066, .046, .0030, .002), M.steelDark, 0, -.026, -.0165), mesh(soft(.050, .0030, .0300, .001), M.steelDark, 0, -.0545, -.0035), arm, mesh(new THREE.SphereGeometry(.0125, 20, 14), M.black, 0, -.026, -.020));
  const p = group(h); p.position.set(.374, .712, .130); p.rotation.order = 'YXZ'; p.rotation.y = -Math.PI / 2 - .18; p.rotation.x = -.06; p.name = 'Rádio HT'; g.add(p); return g;
}
