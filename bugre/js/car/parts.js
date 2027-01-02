// Peças trocáveis. Cada função devolve um THREE.Group pronto para montar no carro.
import * as THREE from 'three';
import { EXH, HEAD, bubble, NOSE, WHEEL, contour, deckY, edge, frameTop, hoopFront, onCorner, onNose, onTail, pillar, rimPath, tailSeats } from './body.js';
import { BADGE, TREAD, sidewall } from './textures.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { clamp, curve, geometry, grid, group, lathe, mesh, metric, roundPoly, roundPolyPath, smooth, split, stitches, tube, unroll } from './geom.js';

const TAU = Math.PI * 2;
const soft = (w, h, d, r = .004) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * .49, h * .49, d * .49)); // caixa de cantos arredondados
const ring = (R, r, z, mat) => mesh(new THREE.TorusGeometry(R, r, 12, 64), mat, 0, 0, z);
const extrude = (shape, depth, bevel = .004) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 });
const around = (n, f, off = 0) => Array.from({ length: n }, (_, i) => f(off + i / n * TAU, i));
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p)); return s; }
function hole(pts, r = .008) { // furo de cantos arredondados
  const p = new THREE.Path(), n = pts.length;
  pts.forEach((c, i) => {
    const a = new THREE.Vector2(...pts[(i + n - 1) % n]), b = new THREE.Vector2(...pts[(i + 1) % n]), v = new THREE.Vector2(...c);
    const s = v.clone().add(a.sub(v).setLength(r)), e = v.clone().add(b.sub(v).setLength(r));
    i ? p.lineTo(s.x, s.y) : p.moveTo(s.x, s.y); p.quadraticCurveTo(v.x, v.y, e.x, e.y);
  });
  p.closePath(); return p;
}
const disc = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, TAU); return s; };

// ---- Rodas (face externa voltada para +Z) ---------------------------------
const RIM15 = .187, RIM = RIM15; // aro 15; os outros tamanhos são a mesma roda em escala, e o pneu mantém o diâmetro de fora
function barrel(mat, dish) {
  return mesh(lathe([[RIM + .004, -.13], [RIM - .012, -.125], [RIM - .03, -.1], [RIM - .03, dish - .012], [RIM - .022, dish], [RIM - .018, -.022], [RIM - .008, -.014], [RIM - .006, -.003], [RIM + .006, .002], [RIM + .012, -.004]], 64), mat);
}
const nuts = (n, r, z, mat) => around(n, a => { const m = mesh(new THREE.CylinderGeometry(.0105, .0105, .02, 6), mat, ...polar(r, a), z); m.rotation.x = Math.PI / 2; return m; }, .4);
const RIMS = {
  original(M) { // liga de 5 janelas com rebites, a que está no carro
    const s = disc(RIM - .026);
    around(5, a => s.holes.push(hole([polar(.086, a - .16), polar(.144, a - .30), polar(.144, a + .20), polar(.112, a + .22)])));
    return [barrel(M.rim, -.05), mesh(extrude(s, .012), M.rim, 0, 0, -.062),
      ...around(20, a => mesh(new THREE.SphereGeometry(.0042, 8, 6), M.steelDark, ...polar(.153, a), -.046)),
      mesh(lathe([[.078, -.05], [.07, -.036], [.04, -.03], [.036, .012], [.03, .02], [0, .02]]), M.rim), ...nuts(4, .058, -.028, M.chrome)];
  },
  fuchs(M) { // cinco pétalas
    const s = disc(RIM - .024);
    around(5, a => s.holes.push(hole([polar(.066, a), polar(.115, a - .27), polar(.15, a - .24), polar(.156, a), polar(.15, a + .24), polar(.115, a + .27)], .012)));
    return [barrel(M.rim, -.035), mesh(extrude(s, .02, .007), M.rim, 0, 0, -.06), mesh(lathe([[.045, -.035], [.04, -.02], [.028, -.012], [0, -.01]]), M.black), ...nuts(5, .055, -.03, M.chrome)];
  },
  oito(M) { // aço, oito raios largos
    const s = disc(RIM - .024);
    around(8, a => s.holes.push(hole([polar(.098, a - .12), polar(.15, a - .20), polar(.15, a + .20), polar(.098, a + .12)], .01)));
    return [barrel(M.rim, -.085), mesh(extrude(s, .01), M.rim, 0, 0, -.1), mesh(lathe([[.075, -.088], [.062, -.07], [.045, -.068], [.04, -.045], [0, -.043]]), M.rim), ...nuts(5, .06, -.062, M.chrome)];
  },
  fusca(M) { // aço com calota cromada
    const s = disc(RIM - .024);
    around(10, a => s.holes.push(hole([polar(.128, a - .09), polar(.146, a - .085), polar(.146, a + .085), polar(.128, a + .09)], .006)));
    return [barrel(M.rim, -.06), mesh(extrude(s, .008), M.rim, 0, 0, -.075), mesh(lathe([[.118, -.062], [.115, -.045], [.1, -.025], [.06, -.008], [.055, -.004], [0, .002]]), M.chrome)];
  },
  raiada(M) { // doze raios finos
    const spokes = around(12, a => { const m = mesh(new THREE.BoxGeometry(.125, .013, .022), M.rim, ...polar(.103, a), -.035); m.rotation.set(0, 0, a); return m; });
    return [barrel(M.rim, -.03), ...spokes, mesh(lathe([[.05, -.06], [.05, -.03], [.04, -.02], [0, -.018]]), M.rim), mesh(new THREE.CylinderGeometry(.13, .13, .008, 40).rotateX(Math.PI / 2), M.steelDark, 0, 0, -.1), ...nuts(4, .036, -.018, M.chrome)];
  },
  gaucha(M) { // seis braços com friso no meio, janelas arredondadas, aba larga usinada, tala funda polida e quatro furos 4x130
    const D = -.088, IN = .070, OUT = .158, arms = around(6, a => [1, -1].map(side => { // cada metade do braço à parte, para o friso do meio ficar vivo
      const rows = []; for (let i = 0; i <= 20; i++) {
        const t = i / 20, r = IN + (OUT - IN) * t, w = .0185 + .022 * (1 - smooth(0, .5, t)) + .020 * smooth(.5, 1, t) ** 1.6, z = D + .010 + .017 * t * t, fall = .019 * smooth(.02, .4, t), at = (k, h) => { const f = Math.asin(side * w * k / r); return [r * Math.cos(f), r * Math.sin(f), h]; };
        rows.push([...[0, .2, .4, .6, .8, .93, 1].map(k => at(k, z - fall * k ** 1.5)), at(1.03, z - fall - .004), at(1.04, z - fall - .030)]);
      }
      const m = mesh(grid(rows, { flip: side < 0 }), M.rimCast); m.rotation.z = a; return m;
    })).flat();
    const bands = [[[RIM + .011, -.006], [RIM + .012, .002], [RIM + .010, .005]], [[RIM + .010, .005], [RIM + .004, .0068], [RIM - .003, .0068], [RIM - .009, .005]], [[RIM - .009, .005], [RIM - .0115, .003], [RIM - .013, -.001]], [[RIM - .013, -.001], [RIM - .019, -.034]], [[RIM - .019, -.034], [RIM - .025, -.037]], [[RIM - .025, -.037], [RIM - .030, D + .026]], [[RIM - .030, D + .026], [RIM - .033, D + .017], [RIM - .040, D + .008], [RIM - .047, D - .002], [RIM - .050, D - .014], [RIM - .051, D - .034]]]; // um torneado por faixa: as quinas ficam vivas
    return [...bands.map((b, i) => mesh(lathe(b, 96), i === 6 ? M.rimCast : M.rimPolish)), barrel(M.steelDark, D - .03), ...arms, mesh(lathe([[.079, D - .02], [.079, D + .0065], [.0778, D + .0082]], 64), M.rimPolish), mesh(lathe([[.0778, D + .0082], [.066, D + .0102], [.052, D + .0114], [.038, D + .012]], 64), M.rimPolish),
      ...around(4, a => mesh(lathe([[.0175, D + .0085], [.0168, D + .0118], [.0152, D + .0122]], 28), M.rimPolish, ...polar(.063, a)), .4), ...around(4, a => mesh(lathe([[.0152, D + .0122], [.0135, D + .0108], [0, D + .0107]], 28), M.black, ...polar(.063, a)), .4), ...nuts(4, .063, D + .011, M.chrome), ...around(4, a => mesh(lathe([[.0085, D + .021], [.006, D + .0235], [0, D + .0245]], 16), M.chrome, ...polar(.063, a)), .4),
      mesh(lathe([[.040, D + .010], [.0325, D + .052]], 64), M.rimPolish), mesh(lathe([[.0325, D + .052], [.031, D + .0545], [.0285, D + .055]], 64), M.rimPolish), mesh(lathe([[.0285, D + .0545], [.02, D + .056], [0, D + .057]]), M.black)];
  },
};
/** Medida escrita na lateral: o perfil sai do diâmetro de fora, que é sempre o mesmo. */
export const tyreSize = (width, aro) => `${width}/${Math.round((WHEEL.r * 2000 - aro * 25.4) / 2 / width * 20) * 5} R${aro}`;
const walls = new Map();
function wallOf(M, size) {
  if (!walls.has(size)) walls.set(size, sidewall(size));
  const map = walls.get(size), made = M.walls ??= {}; if (!made[size]) { made[size] = M.tread.clone(); made[size].map = made[size].bumpMap = map; made[size].bumpScale = 5; made[size].color.set('#3a3c3f'); } return made[size];
}
/** width: largura do pneu em mm. A face externa fica no lugar e o pneu cresce para dentro. */
export function wheel(M, style, tyre, width = 195, aro = 15) {
  const RIM = RIM15 + (aro - 15) * .0127, R = WHEEL.r, g = group(), B = -width / 1000, H = R - RIM;
  // Lateral abaulada, do talão ao ombro; a de dentro é igual, espelhada
  const swell = r => -.004 + .016 * Math.sin(Math.PI * Math.min(1, Math.max(0, (r - RIM) / H))) ** .6, flank = Array.from({ length: 15 }, (_, i) => { const r = R - .010 - (H - .014) * i / 14; return [r, swell(r)]; });
  const turn = B - .004, shoulder = [[R - .0015, -.016], [R - .005, -.006]];
  g.add(mesh(lathe([[RIM - .012, B + .02], ...flank.slice().reverse().map(([r, z]) => [r, turn - z]), ...shoulder.slice().reverse().map(([r, z]) => [r, turn - z])], 72), M.tyre), mesh(lathe([...shoulder, flank[0]], 96), M.tyre), mesh(lathe([flank[14], [RIM - .002, -.008]], 72), M.tyre));
  const wall = lathe(flank, 96), wv = wall.attributes.uv; for (let i = 0; i < wv.count; i++) wv.setXY(i, wv.getX(i) * -2, 1 - wv.getY(i)); g.add(mesh(wall, wallOf(M, tyreSize(width, aro))));
  if (tyre === 'branca') g.add(mesh(lathe([.34, .36, .44, .52, .60, .62].map((k, i, l) => [RIM + H * k, swell(RIM + H * k) + (i && i < l.length - 1 ? .0026 : .0002)]), 96), M.whitewall));
  { // banda de rodagem: sulcos de verdade em volta do pneu, cortes e blocos no desenho; no lameiro, só o fundo
    const z0 = turn + .016, z1 = -.016, W = z1 - z0, deep = tyre === 'terra' ? 0 : .007, pts = [[0, R - .0015]], crown = v => R + .0008 - .004 * Math.abs(2 * v - 1) ** 3;
    if (deep) for (const v of TREAD) pts.push([v - .06, crown(v - .06)], [v - .0245, crown(v)], [v - .018, crown(v) - deep], [v + .018, crown(v) - deep], [v + .0245, crown(v)], [v + .06, crown(v + .06)]); else pts.push([.5, R - .002]);
    pts.push([1, R - .0015]); const strip = lathe(pts.map(([v, r]) => [r, z0 + W * v]), 96), uv = strip.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 26, pts[i % pts.length][0]); g.add(mesh(strip, deep ? M.tread : M.tyre));
  }
  { const a = .62, v = mesh(new THREE.CylinderGeometry(.0035, .0045, .024, 12), M.rubber, ...polar(RIM - .022, a), .004); v.rotation.set(Math.PI / 2 - .35, 0, a - Math.PI / 2, 'ZYX'); g.add(v); } // bico
  if (tyre === 'terra') { // blocos de borracha
    const geo = new THREE.BoxGeometry(.03, .022, -B * .236), n = 34, im = new THREE.InstancedMesh(geo, M.tyre, n * 4), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
      const a = (i + (j % 2) * .5) / n * TAU; o.position.set(...polar(R + .003, a), B * (.113 + j * .256)); o.rotation.set(0, (j < 2 ? 1 : -1) * .32, a - Math.PI / 2, 'ZYX'); o.updateMatrix(); im.setMatrixAt(i * 4 + j, o.matrix);
    }
    im.castShadow = true; g.add(im);
  }
  const face = group(...RIMS[style](M)); face.scale.set(RIM / RIM15, RIM / RIM15, 1);
  g.add(face, mesh(new THREE.CylinderGeometry(.135, .135, .05, 40).rotateX(Math.PI / 2), M.under, 0, 0, -.14));
  return g;
}
/** Lateral de fora da roda, em metros a partir do centro do carro: pneu mais largo, espaçador e offset da gaúcha. */
export const wheelOut = (c, front) => WHEEL.z + (front ? 0 : .008) + (+(front ? c.tyreF : c.tyreR) - 195) * .0002 + +(front ? c.trackF : c.trackR) / 1000 + (c.wheel === 'gaucha' ? .025 : 0); // a gaúcha já sai 25 mm pelo offset negativo
export function wheels(M, c) {
  const g = group();
  for (const x of [WHEEL.front, WHEEL.rear]) for (const s of [1, -1]) {
    const mm = +(x > 0 ? c.tyreF : c.tyreR), w = wheel(M, c.wheel, c.tyre, mm, +(x > 0 ? c.rimF : c.rimR));
    w.position.set(x, WHEEL.y, s * wheelOut(c, x > 0)); if (s < 0) w.rotation.y = Math.PI; g.add(w);
  }
  return g;
}

// ---- Faróis (luz para +Z) --------------------------------------------------
export function headlight(M, style) {
  // Aro do carro: faixa preta larga entre dois filetes cromados
  const g = group(mesh(lathe([[.086, -.06], [.096, -.05], [.100, -.004], [.098, .006], [.086, .012], [.083, 0]]), M.ringBlack), ring(.100, .0022, .001, M.chrome), ring(.0855, .0028, .011, M.chrome));
  const dome = (m, h = .02) => { const d = mesh(lathe([[.088, 0], [.075, h * .5], [.045, h * .85], [0, h]]), m); d.castShadow = false; return d; };
  const bowl = m => mesh(lathe([[.088, 0], [.07, -.025], [.035, -.045], [0, -.05]]), m);
  if (style === 'led') g.add(bowl(M.smoke), ...around(24, a => { const f = mesh(soft(.0022, .026, .004, .001), M.chrome, ...polar(.054, a), -.0215); f.rotation.set(0, 0, a - Math.PI / 2); return f; }), ring(.074, .0055, .004, M.lampDrl), ring(.031, .0035, -.012, M.chrome), mesh(new THREE.SphereGeometry(.027, 28, 18), M.lampWhite, 0, 0, -.028), ...[-.04, .04].map(x => mesh(new THREE.BoxGeometry(.022, .03, .01), M.chrome, x, .004, -.018)), dome(M.lensSmoke));
  if (style === 'classico' || style === 'grade') {
    g.add(bowl(M.chrome), mesh(new THREE.SphereGeometry(.018, 16, 12), M.lampWhite, 0, 0, -.022), dome(M.lens));
    for (let i = -5; i <= 5; i++) { const x = i * .0135, h = Math.sqrt(.08 ** 2 - x * x); g.add(mesh(new THREE.BoxGeometry(.0012, h * 2, .003), M.lens, x, 0, .012 - x * x * 1.6)); }
  }
  if (style === 'amarelo') g.add(bowl(M.chrome), mesh(new THREE.SphereGeometry(.018, 16, 12), M.lampYellow, 0, 0, -.022), dome(M.lensYellow));
  if (style === 'grade') { for (let i = -3; i <= 3; i++) { const x = i * .024, h = Math.sqrt(.094 ** 2 - x * x); g.add(mesh(new THREE.BoxGeometry(.004, h * 2, .004), M.black, x, 0, .028), mesh(new THREE.BoxGeometry(h * 2, .004, .004), M.black, 0, x, .028)); } g.add(ring(.096, .005, .024, M.black)); }
  if (style === 'projetor') g.add(bowl(M.black), ring(.082, .004, .003, M.lampDrl), ...[[-.036, 0], [.036, 0]].map(([x, y]) => group(ring(.028, .004, -.004, M.chrome), mesh(new THREE.SphereGeometry(.026, 20, 14), M.lampWhite, 0, 0, -.018)).translateX(x).translateY(y)), dome(M.lens, .012));
  return g;
}
export function headlights(M, c) {
  return group(...[1, -1].map(s => { const h = headlight(M, c.head); h.position.set(HEAD.x + .016, HEAD.y - .016, s * HEAD.z); h.rotation.order = 'YXZ'; h.rotation.y = Math.PI / 2 - s * .05; h.rotation.x = -.16; return h; }));
}

/** Bolha transparente em gota sobre cada farol, rente à carroceria, com um friso em volta. */
export function covers(M, c) {
  const g = group(); if (c.cover === 'sem') return g;
  const N = 96, R = 20, { rim, foot, at } = bubble(N, c.head === 'grade' ? .026 : .005), ring = Array.from({ length: N + 1 }, (_, i) => i % N);
  for (const s of [1, -1]) {
    const flip = ([x, y, z]) => [x, y, s * z], glass = mesh(grid(ring.map(i => Array.from({ length: R + 1 }, (_, j) => flip(at(Math.sin(j / R * Math.PI / 2), i)))), { flip: s < 0 }), M.cover);
    glass.castShadow = false; glass.renderOrder = 3;
    g.add(glass, mesh(tube(rim.map(flip), .0045, { closed: true, seg: 220, radial: 10 }), c.cover === 'preto' ? M.rubber : M.chrome));
    g.add(mesh(grid(ring.map(i => [flip(rim[i]), flip(foot[i])]), { flip: s < 0 }), M.paint)); // base de fibra, só onde a borda passa acima da chapa
  }
  return g;
}

// ---- Lanternas (luz para +Z) -----------------------------------------------
export function taillight(M, style, inner) {
  if (style === 'kombi') return kombiLight(M);
  const R = style === 'redonda' ? .061 : .068, cup = m => mesh(lathe([[R - .002, -.02], [R + .004, -.018], [R + .005, .012], [R, .018], [R - .005, .014]]), m), g = group();
  const disk = (r, z, m) => mesh(lathe([[r, z - .004], [r * .96, z], [0, z + .002]]), m);
  if (style === 'led') {
    g.add(cup(M.chrome), disk(R - .004, .006, inner ? M.lampReverse : M.lampClear), mesh(lathe([[R - .024, .008], [R - .022, .013], [R - .006, .013], [R - .004, .008]]), M.lampRed));
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y < 7) g.add(mesh(new THREE.SphereGeometry(.0052, 8, 6), y === 0 ? M.lampAmber : M.chrome, x * .015, y * .015, .009));
  }
  if (style === 'classica') g.add(cup(M.chrome), mesh(lathe([[R - .004, .008], [R * .7, .024], [R * .3, .032], [0, .034]]), inner ? M.lampRed : M.lampAmber), ring(R * .55, .0025, .027, M.chrome));
  if (style === 'redonda') { // âmbar por fora, vermelha por dentro: aro preto, prismas em círculos e dois parafusos
    const lens = inner ? M.lampRed : M.lampAmber, wave = Array.from({ length: 25 }, (_, i) => { const r = (R - .005) * (1 - i / 24); return [r, .012 + .012 * (1 - (r / R) ** 2) + (i % 2 ? .0012 : 0) - .010 * Math.exp(-((r / .014) ** 2))]; });
    g.add(cup(M.black), mesh(lathe([[R - .004, .004], ...wave]), lens));
    for (const r of [.030, .036, .042, .048]) { const n = Math.round(TAU * r / .0062); g.add(...around(n, a => mesh(new THREE.SphereGeometry(.0026, 6, 4), lens, ...polar(r, a), .0125 + .012 * (1 - (r / R) ** 2)))); }
    for (const k of [1, -1]) g.add(mesh(new THREE.SphereGeometry(.0042, 14, 8).scale(1, 1, .6), M.chrome, k * .050, 0, .0175));
  }
  if (style === 'fume') { g.add(cup(M.black), disk(R - .004, .006, M.smoke), ring(R - .016, .0045, .01, M.lampRed), ring(R - .036, .004, .01, inner ? M.lampRed : M.lampAmber)); }
  if (style === 'afterburner') { g.add(cup(M.black), mesh(lathe([[R - .004, .01], [R - .012, .016], [R - .02, .01], [R - .03, -.004], [.02, -.01], [.018, .006], [0, .01]]), M.lampRed), ring(R - .026, .002, .001, M.chrome)); }
  return g;
}
/** Lanterna da Kombi deitada, a padrão do Bugre: peça plana de pontas arredondadas, âmbar por fora, vermelho no meio e ré por dentro (+X). */
function kombiLight(M) {
  const g = group(), L = .145, H = .051;
  // Meia altura da peça em x, com e de recuo em relação à borda de fora
  const half = (x, e) => { const t = Math.min(1, (L - e - Math.abs(x)) / (.029 - e * .4)); return (H - e) * (1 - .05 * (x / L) ** 2) * (1 - (1 - Math.max(0, t)) ** 2.5) ** (1 / 2.5); };
  const plate = (x0, x1, e, z0, z1, m, bevel = .002) => {
    const a = Math.max(x0, e - L), b = Math.min(x1, L - e), top = Array.from({ length: 49 }, (_, i) => { const x = a + (b - a) * (1 - Math.cos(Math.PI * i / 48)) / 2; return [x, half(x, e)]; });
    g.add(mesh(extrude(shapeOf([...top, ...top.slice().reverse().map(([x, y]) => [x, -y])].filter(([x, y], i, l) => !i || Math.hypot(x - l[i - 1][0], y - l[i - 1][1]) > 1e-5)), z1 - z0 - bevel * 2, bevel), m, 0, 0, z0 + bevel));
  };
  plate(-1, 1, -.003, -.02, .003, M.rubber); plate(-1, 1, 0, .001, .010, M.lampRim, .003);
  // Moldura transparente frisada em toda a volta
  const loop = e => { const t = Array.from({ length: 61 }, (_, i) => { const x = -(L - e) * Math.cos(Math.PI * i / 60); return [x, half(x, e)]; }); return [...t, ...t.slice(1, -1).reverse().map(([x, y]) => [x, -y])]; };
  const path = new THREE.CatmullRomCurve3(loop(.0065).map(([x, y]) => new THREE.Vector3(x, y, .0098)), true), n = 200, ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(.0014, .0075, .0016), M.chrome, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const p = path.getPointAt(i / n), t = path.getTangentAt(i / n); o.position.copy(p); o.rotation.z = Math.atan2(t.y, t.x); o.updateMatrix(); ribs.setMatrixAt(i, o.matrix); }
  g.add(ribs);
  for (const e of [.0015, .0125]) g.add(mesh(tube(loop(e).map(([x, y]) => [x, y, .0095]), .0011, { closed: true, seg: 160, radial: 5 }), M.lampRim));
  // Lentes, com frisos nos dois sentidos
  for (const [a, b, m, dx] of [[-1, -.047, M.lampAmber, .007], [-.046, .003, M.lampRed, .0045], [.004, .073, M.lampRed, .007], [.074, 1, M.lampReverse, .0045]]) {
    plate(a, b, .014, .008, .021, m);
    const x0 = Math.max(a, .014 - L) + .003, x1 = Math.min(b, L - .014) - .003, bars = [];
    for (let x = x0 + .004; x < x1; x += dx) bars.push([x, 0, .0011, half(x, .017) * 2]);
    for (let y = -.032; y <= .0321; y += .008) { let p = x0, q = x1; while (half(p, .017) < Math.abs(y)) p += .001; while (half(q, .017) < Math.abs(y)) q -= .001; bars.push([(p + q) / 2, y, q - p, .0011]); }
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, .0012), m, bars.length); bars.forEach(([x, y, w, h], i) => { o.position.set(x, y, .0212); o.rotation.set(0, 0, 0); o.scale.set(w, h, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); o.scale.set(1, 1, 1); g.add(im);
  }
  for (const x of [-.120, .0035, .120]) g.add(mesh(lathe([[.0065, .020], [.006, .0235], [.0045, .0235], [.004, .021], [0, .021]], 20), M.lampRim, x, 0, 0), mesh(new THREE.SphereGeometry(.0032, 10, 8), M.steelDark, x, 0, .0215));
  return g;
}
export function taillights(M, c) {
  const g = group();
  // Cada lado tem o seu material aceso, para o pisca funcionar separado; sem lente âmbar, a vermelha de fora é que pisca
  const wire = (t, s, turn = false) => { const k = s > 0 ? 'R' : 'L', amber = M['rearAmber' + k], red = turn ? M['rearTurn' + k] : M.lampRed; t.traverse(o => { if (o.material === M.lampAmber) o.material = amber; else if (o.material === M.lampRed) o.material = red; }); return t; };
  // Salientes ficam sobre a fibra; embutidas entram no recorte, um pouco menores, com a lente rente à chapa
  const kombi = c.tail === 'kombi', sunk = c.tailFit === 'embutida';
  for (const { s, inner, pos, turn } of tailSeats(c).list) {
    const t = wire(taillight(M, c.tail, inner), s, c.tail === 'afterburner' && !inner), k = sunk ? (kombi ? .94 : .84) : kombi ? 1.07 : 1;
    t.scale.set(kombi && s > 0 ? -k : k, k, kombi ? 1 : k); t.position.set(...pos); t.rotation.y = turn; t.translateZ(sunk ? -.029 : kombi ? 0 : .012); g.add(t);
  }
  return g;
}

// ---- Para-choques -----------------------------------------------------------
const FRONTBUMP = curve([[0, .053], [.24, .046], [.40, .037], [.53, .039], [.62, .038], [.655, .032], [.69, .016], [.72, .008], [.75, .014]]); // afastamento da peça até o contorno da carroceria, pela lateral
export function bumpers(M) { // de fibra, junto da carroceria: não é opção
  const g = group();
  const run = h => (h[0].x > 0 ? [h.slice().reverse(), h] : [h, h.slice().reverse()]); // de ponta a ponta, passando pelo centro
  const band = (y, f, taper, H = 1.15, D = 1) => {
    const [half, p] = contour(y, 0, f), [r, l] = run(half), pts = [...r.map(o => [o, 1]), ...l.map(o => [o, -1])].filter((q, i, a) => !i || q[0] !== a[i - 1][0] || Math.abs(q[0].z) > 1e-6);
    const nose = half[0].x > 0, back = nose ? -.07 : -.02, prof = [[back, -.036], [.012, -.036], [.03, -.024], [.034, -.004], [.026, .003], [.034, .010], [.03, .028], [.012, .038], [back, .038]];
    // A peça passa reto pelas ondulações da chapa: só a distância média até o contorno liso conta
    const near = nose ? [-.04, 0, .03, .055].map(h => contour(y + h, 0, f)[1]) : [p]; // na frente, a parte mais saliente de toda a altura da peça
    let off = pts.map(([o, s]) => { return Math.max(...near.map(q => { const a = q(o, s); return (a[0] - o.x) * o.nx + (a[2] - s * o.z) * s * o.nz; })); });
    if (nose) off = pts.map(([o], i) => Math.max(FRONTBUMP(o.z), o.x > 1.6 ? off[i] - .012 : -1)); // na frente, a distância medida no escaneamento
    const raw = off; for (let k = 0; k < 8; k++) off = (k === 6 ? off.map((v, i) => Math.max(v, raw[i] - .010)) : off).map((v, i) => { const w = off.slice(Math.max(0, i - 3), i + 4); return w.reduce((m, q) => m + q, 0) / w.length; });
    off = off.map((v, i) => Math.max(v, raw[i] - .010));
    return pts.map(([o, s], i) => { const a = [o.x + o.nx * off[i], 0, s * (o.z + o.nz * off[i])], e = taper ? Math.min(1, .75 + .25 * Math.min(i, pts.length - 1 - i) / 3) : 1; const tip = Math.min(i, pts.length - 1 - i), groove = taper ? .008 * (1 - smooth(3, 12, tip)) : 0; return prof.map(([d, h], j) => [(d > 0 ? d * D : d) + (j === 4 ? groove : 0), h]).map(([d, h]) => [a[0] + o.nx * d * e, y + h * e * H, a[2] + s * o.nz * d * e]); });
  };
  const front = o => o.x > 1.49, rear = o => o.x < -1.47;
  for (const [y, f, ...size] of [[.382, front], [.493, rear, .79, .55]]) { const r = band(y, f, true, ...size), cap = (a, b) => { const mid = q => q[1].map((v, n) => (v + q[2][n] + q.at(-2)[n] + q.at(-3)[n]) / 4), m = mid(a), t = m.map((v, n) => v - mid(b)[n]), e = Math.hypot(...t), at = (k, d) => a.map(p => p.map((v, n) => m[n] + (v - m[n]) * k + t[n] / e * d)); return [at(.001, .012), at(.55, .0115), at(.85, .008), at(.96, .004)]; }; /* ponta arredondada e fechada */ r.unshift(...cap(r[0], r[1])); r.push(...cap(r.at(-1), r.at(-2)).reverse()); g.add(mesh(grid(r, { flip: f === front }), M.bumper)); }
  return g;
}
/** Luzes sob o para-choque dianteiro, centralizadas na faixa de fibra: farolete laranja da Variant, rente à fibra num encaixe da quina e encostado no para-choque, e o farol de milha opcional ao lado da placa. */
export const LOW = .300;
export function smallLamps(M, c) {
  const g = group();
  for (const s of [1, -1]) {
    // Farolete: lente laranja em arco sobre uma base clara, que acompanha a curva da quina, com um parafuso no fundo de um furo em cada ponta
    const amber = M[s > 0 ? 'frontAmberR' : 'frontAmberL'], put = onCorner(s, .3195, .655), W = .186, holes = [.0115, W - .0115];
    const low = -.0245, high = (u, e = 0) => .0245 + e - .0055 * (2 * u / W - 1) ** 2, N = 186, K = 26, uv = [];
    const lens = mesh(grid(Array.from({ length: N + 1 }, (_, i) => Array.from({ length: K + 1 }, (_, j) => {
      const u = W * i / N, t = j / K, v = low + (high(u) - low) * t, rim = Math.min(u, W - u, v - low, high(u) - v) / .0035, side = 1 - Math.min(1, Math.max(0, rim));
      const hole = Math.min(...holes.map(h => Math.hypot(u - h, v + .001)));
      uv.push(u / W, t); return put(u, v, .0035 + .0085 * Math.sqrt(1 - side ** 2) + .0012 * (1 - (2 * t - 1) ** 2) - .0065 * (1 - smooth(.0038, .0062, hole)));
    }))), amber); lens.name = 'Farolete'; lens.geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.add(lens);
    const E = .0022, tray = mesh(grid(Array.from({ length: 63 }, (_, i) => { const u = -E + (W + 2 * E) * i / 62, a = low - E, b = high(Math.min(W, Math.max(0, u)), E), d = i && i < 62 ? .0045 : 0; return [[a, 0], [a, d], [b, d], [b, 0]].map(([v, q]) => put(u, v, q)); })), M.lampBase); tray.name = 'Base do farolete'; g.add(tray);
    for (const u of holes) { const at = d => put(u, -.001, d), screw = group(mesh(new THREE.SphereGeometry(.0034, 14, 10).scale(1, 1, .45), M.chrome), mesh(new THREE.BoxGeometry(.0052, .0008, .0006), M.black, 0, 0, .0015)); screw.position.set(...at(.0062)); screw.lookAt(...at(1)); g.add(screw); }
    if (c.fog === 'com') {
      const box = (w, h, r) => roundPolyPath([[-w, -h], [w, -h], [w, h], [-w, h]], r, 12), frame = shapeOf(box(.076, .040, .022)); frame.holes.push(new THREE.Path(box(.066, .030, .015).map(p => new THREE.Vector2(...p))));
      const lamp = group(mesh(extrude(shapeOf(box(.074, .038, .021)), .03, .001), M.black, 0, 0, -.034), mesh(extrude(frame, .010, .003), M.black, 0, 0, -.002), mesh(extrude(shapeOf(box(.064, .028, .014)), .002, .003), M.lampFog, 0, 0, .001));
      for (let x = -.056; x <= .0561; x += .008) lamp.add(mesh(soft(.0016, (x * x > .0026 ? .040 : .048), .002, .0007), M.lampClear, x, 0, .0062)); // frisos da lente
      const { pos, turn } = onNose(LOW, s * .295, .003); lamp.name = 'Farol de milha'; lamp.position.set(...pos); lamp.rotation.y = turn + Math.PI / 2; g.add(lamp);
    }
  }
  return g;
}
export function plates(M) {
  const g = group(), geo = h => new THREE.BoxGeometry(.4, h, .006);
  const f = mesh(geo(.106), [M.white, M.white, M.white, M.white, M.plateLow, M.white], Math.max(...[-.053, 0, .053].map(h => onNose(LOW - .012 + h, 0, .006).pos[0])), LOW - .012, 0); f.rotation.y = Math.PI / 2;
  const r = mesh(geo(.13), [M.white, M.white, M.white, M.white, M.plate, M.white]), at = y => onNose(y, 0, .006, true).pos[0], lean = Math.atan2(at(.27) - at(.40), .13); r.rotation.set(0, -Math.PI / 2, lean, 'ZYX'); r.position.set((at(.275) + at(.405)) / 2, .340, 0); // encostada na saia, que desce em rampa
  g.add(f, r); // e a luz da placa de trás: duas lâmpadas pequenas logo acima dela
  for (const s of [1, -1]) { const l = group(mesh(soft(.024, .016, .05, .005), M.black), mesh(soft(.018, .004, .036, .0015), M.lampPlate, 0, -.0085, 0)); l.name = 'Luz da placa'; l.position.set(at(.425) - .016, .425, s * .09); g.add(l); }
  return g;
}

/** Plaquinha "M150 BUGRE", a original: no painel de trás, do lado direito, logo acima da lanterna e com um parafuso em cada ponta. */
export function badge(M) {
  const k = .180 / BADGE.w, T = .0014, at = ([x, y]) => [(x - BADGE.w / 2) * k, (BADGE.h / 2 - y) * k], { pos, turn } = onTail(1, .740, .29, .48), g = group();
  const geo = new THREE.ExtrudeGeometry(shapeOf(BADGE.edge.map(at)), { depth: T, bevelEnabled: false }), face = new THREE.ShapeGeometry(shapeOf(BADGE.edge.map(at))), P = face.attributes.position, uv = face.attributes.uv;
  for (let i = 0; i < P.count; i++) uv.setXY(i, P.getX(i) / (BADGE.w * k) + .5, P.getY(i) / (BADGE.h * k) + .5);
  const p = group(mesh(geo, M.steelDark), mesh(face, M.badge, 0, 0, T + .0002));
  for (const s of BADGE.screws) { const [x, y] = at(s); p.add(mesh(new THREE.SphereGeometry(.0029, 20, 12).scale(1, 1, .55), M.chrome, x, y, T), ...[0, 1].map(q => mesh(new THREE.BoxGeometry(q ? .0007 : .0032, q ? .0032 : .0007, .0006), M.black, x, y, T + .0015))); }
  p.position.set(...pos); p.rotation.y = turn; g.add(p); return g;
}

// ---- Retrovisores -------------------------------------------------------------
export function mirrors(M, c) {
  const g = group();
  for (const s of [1, -1]) {
    const m = group();
    const shell = c.mirror === 'corpo' ? M.paint : M.mirrorShell;
    if (c.mirror === 'redondo') {
      m.add(mesh(new THREE.SphereGeometry(.062, 28, 18, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(.8, 1, 1), M.chrome), mesh(new THREE.CircleGeometry(.058, 32).rotateY(-Math.PI / 2), M.mirror, -.001, 0, 0), ring(.0595, .003, 0, M.chrome).rotateY(Math.PI / 2));
    } else {
      const face = [[-.085, -.05], [.075, -.058], [.085, .045], [-.07, .055]], at = (k, r) => roundPolyPath(face.map(([x, y]) => [x * k, y * k]), r, 16) // quinas bem redondas e lados levemente abaulados
        .map(([x, y]) => [x * (1 + .035 * (1 - (y / k / .058) ** 2)), y * (1 + .06 * (1 - (x / k / .085) ** 2))]);
      const rows = [[1, 0], [1.05, .004], [1.06, .016], [1.03, .034], [.93, .050], [.74, .062], [.45, .069], [.001, .071]].map(([k, d]) => { const p = at(k, .039 * k); return [...p, p[0]].map(([x, y]) => [d - .012, y, x * s]); });
      const glass = new THREE.ShapeGeometry(shapeOf(at(.94, .036))).rotateY(-Math.PI / 2).scale(1, 1, s);
      m.add(mesh(grid(rows), shell), mesh(glass, M.mirror, -.0105, 0, 0), mesh(tube([...at(.97, .0375)].map(([x, y]) => [-.011, y, x * s]), .0032, { closed: true, seg: 120 }), M.rubber));
    }
    m.scale.setScalar(.78); m.position.set(.53, .865, s * .825); g.add(m);
    g.add(mesh(tube([[.572, .770, s * .722], [.570, .808, s * .745], [.540, .842, s * .775]], .010, { radial: 14, seg: 24 }), c.mirror === 'redondo' ? M.chrome : M.mirrorShell));
    g.add(mesh(new THREE.CylinderGeometry(.019, .023, .012, 28), c.mirror === 'redondo' ? M.chrome : M.mirrorShell, .572, .784, s * .722));
  }
  return g;
}

// ---- Interior -------------------------------------------------------------------
/** Desenho do miolo do banco: relevo em (a, b), a de -1 a 1 na largura e b de 0 a 1 no comprimento, e as linhas de costura. n: gomos no comprimento. */
const QUILT = {
  deitados: n => ({ rise: (a, b) => Math.abs(Math.sin(Math.PI * b * n)) ** .45, lines: Array.from({ length: n + 1 }, (_, i) => [[-1, i / n], [1, i / n]]) }),
  empe: () => ({ rise: a => Math.abs(Math.sin(Math.PI * (a + 1) * 2.5)) ** .45, lines: [-.6, -.2, .2, .6].map(a => [[a, 0], [a, 1]]) }),
  losango: (n, m) => { // três losangos na largura
    const lines = [], cut = (b0, b1) => { const at = b => [-1 + 2 * (b - b0) / (b1 - b0), b], lim = b => Math.min(1, Math.max(0, b)); if (Math.max(b0, b1) > 1e-6 && Math.min(b0, b1) < 1 - 1e-6) lines.push([at(lim(b0)), at(lim(b1))]); };
    for (let k = -1; 2 * k - 3 < m; k++) { cut((2 * k - 3) / m, (2 * k + 3) / m); cut((2 * k + 3) / m, (2 * k - 3) / m); }
    return { rise: (a, b) => Math.abs(Math.sin(Math.PI * (b * m - 3 * a) / 2) * Math.sin(Math.PI * (b * m + 3 * a) / 2)) ** .4, lines };
  },
  liso: () => ({ rise: (a, b) => .55 + .45 * (1 - a * a), lines: [] }),
};
export function seats(M, c) {
  const g = group(), s = c.seatKind === 'encosto' ? highBack(M, c) : bucket(M, c);
  for (const z of [-.315, .315]) { const k = s.clone(); k.position.z = z; g.add(k); }
  return g;
}
/** Banco concha inteiriço, o do carro, com as medidas do escaneamento: uma peça só, da ponta do assento ao apoio de cabeça, abas altas dos lados e miolo afundado. */
function bucket(M, c) {
  // De baixo da ponta do assento até o alto: face da frente (x, y), face de trás (x, y), meia largura e altura das abas
  const T = [[.190, .350, .165, .345, .200, 0], [.201, .385, .150, .325, .220, 0], [.188, .425, .120, .316, .230, .004], [.150, .447, .090, .311, .233, .010], [.090, .449, .040, .307, .234, .020], [0, .424, -.02, .304, .235, .036], [-.10, .374, -.11, .301, .236, .054], [-.19, .347, -.20, .300, .236, .064],
    [-.27, .358, -.30, .304, .237, .068], [-.345, .425, -.400, .370, .237, .066], [-.44, .56, -.512, .520, .233, .056], [-.51, .69, -.592, .662, .222, .042], [-.545, .80, -.645, .782, .196, .024], [-.558, .87, -.670, .862, .170, .009], [-.571, .93, -.684, .932, .158, 0], [-.594, .975, -.680, .978, .146, 0], [-.628, .998, -.660, .996, .122, 0]];
  const len = [0]; for (let i = 1; i < T.length; i++) len.push(len[i - 1] + Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]));
  const L = len.at(-1), [fx, fy, kx, ky, wide, wing] = [0, 1, 2, 3, 4, 5].map(k => curve(T.map((r, i) => [len[i] / L, r[k]]))), t0 = len[4] / L - .02, t1 = (len[12] + .035) / L, n = 11, quilt = QUILT[c.seatSew](n, 20);
  const half = t => .148 - .022 * smooth(.62, t1, t); // meia largura do miolo
  // Altura da face da frente a s do meio, em metros
  const lift = (t, s) => {
    const w = wide(t), b = wing(t), a = Math.abs(s), p = half(t), th = Math.hypot(fx(t) - kx(t), fy(t) - ky(t)), eq = -th * .42, in01 = smooth(t0 - .012, t0 + .006, t) * (1 - smooth(t1 - .006, t1 + .012, t));
    const q = Math.max(0, (a - p) / (w - p)), side = q < .48 ? b * smooth(0, .48, q) : eq + (b - eq) * Math.sqrt(Math.max(0, 1 - ((q - .48) / .52) ** 2));
    const fold = .0022 * Math.sin(t * L * 2 * Math.PI / .021) * Math.exp(-(((t - len[8] / L) / .07) ** 2)) * smooth(.08, .3, q) * (1 - smooth(.5, .8, q)); // pregas da aba na dobra
    const dip = -.005 * Math.exp(-(((a - p) / .007) ** 2)) * in01, u = Math.min(1, a / p);
    return side + fold + dip + (a < p ? in01 * (-.006 + .012 * quilt.rise(s / p, (t - t0) / (t1 - t0)) * (1 - u ** 10)) : 0);
  };
  const point = (t, s, h) => { const a = fx(t), b = fy(t), dx = a - kx(t), dy = b - ky(t), l = Math.hypot(dx, dy); return [a + dx / l * h, b + dy / l * h, s]; };
  const on = (t, s, up = 0) => point(t, s, lift(t, s) + up), N = 220, J = 60;
  const ringAt = t => {
    const w = wide(t), th = Math.hypot(fx(t) - kx(t), fy(t) - ky(t)), eq = -th * .42, r = [];
    for (let j = 0; j <= J; j++) { const s = w * Math.sin(Math.PI * (j / J - .5)); r.push(on(t, s, -.010 * (1 - smooth(half(t) - .012, half(t) - .002, Math.abs(s))) * smooth(t0 - .006, t0 + .003, t) * (1 - smooth(t1 - .003, t1 + .006, t)))); } // a espuma fica abaixo do forro
    for (let j = 1; j <= 32; j++) { const s = w * Math.cos(Math.PI * j / 32); r.push(point(t, s, eq - (th + eq) * (1 - Math.abs(s / w) ** 3.5) ** .5)); }
    return r;
  };
  const rows = Array.from({ length: N + 1 }, (_, i) => ringAt(i / N)), shut = r => { const m = r[J / 2].map((v, k) => (v + r.at(-17)[k]) / 2); return [r.map(() => m), r.map(p => p.map((v, k) => m[k] + (v - m[k]) * .6))]; };
  const all = [...shut(rows[0]), ...rows, ...shut(rows[N]).reverse()], s = group(mesh(unroll(grid(all), all, .075), M.seat));
  // Forro do miolo, um milímetro acima da espuma
  const pad = Array.from({ length: 265 }, (_, i) => { const t = t0 + (t1 - t0) * i / 264; return Array.from({ length: 61 }, (_, j) => on(t, (half(t) - .028 + Math.sqrt(.028 ** 2 - Math.max(0, .028 - Math.min(t - t0, t1 - t) * L) ** 2)) * (j / 30 - 1), .0012)); });
  s.add(mesh(unroll(grid(pad), pad, .075), M.seatIn));
  const at = (a, b, up) => { const t = t0 + (t1 - t0) * b; return on(t, half(t) * a, up); }, run = (f, k) => Array.from({ length: k + 1 }, (_, i) => f(i / k));
  const border = d => { const q = .148 + d, a = t0 - d / L, b = t1 + d / L, r = .030; // volta do miolo, d para fora, de cantos redondos
    return roundPolyPath([[-1, a], [1, a], [1, b], [-1, b]].map(([x, t]) => [x * q, t * L]), r, 8).flatMap((p, i, l) => { const e = l[(i + 1) % l.length], k = Math.max(1, Math.round(Math.hypot(e[0] - p[0], e[1] - p[1]) / .02)); return Array.from({ length: k }, (_, m) => [p[0] + (e[0] - p[0]) * m / k, (p[1] + (e[1] - p[1]) * m / k) / L]); }).map(([x, t]) => [Math.sign(x) * Math.min(Math.abs(x) * half(t) / .148, wide(t) * .97), t]); };
  s.add(mesh(tube(border(.0005).map(([x, t]) => on(t, x, .0042)), .0036, { closed: true, seg: 520, radial: 8 }), M.seatSeam));
  for (const d of [.013, .020]) s.add(stitches(border(d).map(([x, t]) => on(t, x, .0010)), M.thread, { closed: true }));
  for (const [[a0, b0], [a1, b1]] of quilt.lines) { if (Math.abs(a0) === 1 && a0 === a1) continue; s.add(stitches(run(k => at((a0 + (a1 - a0) * k) * .955, b0 + (b1 - b0) * k, .0042), b0 === b1 ? 12 : 60), M.thread)); }
  // Vivo na quina das abas e trilhos no assoalho
  for (const k of [1, -1]) s.add(mesh(tube(run(v => { const t = .02 + .96 * v, w = wide(t), th = Math.hypot(fx(t) - kx(t), fy(t) - ky(t)); return point(t, k * (w + .0008), -th * .42); }, 90), .0028, { seg: 200, radial: 7 }), M.seatSeam), mesh(soft(.46, .016, .028), M.steelDark, -.07, .300, k * .14));
  return s;
}
/** Assento e encosto alto separados, com abas, vivo na emenda e costura dupla. */
function highBack(M, c) {
  const J = 96, SEAM = .60;
  // Perfil arredondado: ângulo a, com o miolo da frente (v > 0) deprimido entre as abas e cortado em gomos
  const ringAt = a => { const c = Math.cos(a), s = Math.sin(a), e = .5; return [Math.sign(c) * Math.abs(c) ** e, Math.sign(s) * Math.abs(s) ** (e + .2)]; };
  const relief = (u, v, t, quilt, [t0, t1]) => {
    if (v <= 0) return 0;
    const inside = 1 - smooth(SEAM - .05, SEAM + .02, Math.abs(u)), zone = smooth(t0 - .015, t0 + .015, t) * (1 - smooth(t1 - .015, t1 + .015, t));
    const rib = quilt.rise(Math.max(-1, Math.min(1, u / SEAM)), (t - t0) / (t1 - t0));
    const seam = Math.exp(-(((Math.abs(u) - SEAM) / .035) ** 2)) * smooth(.02, .06, t) * (1 - smooth(.93, .98, t));
    return -.012 * inside * smooth(.02, .1, t) * (1 - smooth(.9, .98, t)) + .009 * rib * inside * zone + .012 * smooth(SEAM, .8, Math.abs(u)) * (1 - smooth(.85, 1, Math.abs(u))) * smooth(.05, .2, t) * (1 - smooth(.6, .78, t)) - .005 * seam;
  };
  const shell = (N, at, quilt, zone) => {
    // at(t) devolve centro [x, y], normal para a frente [nx, ny], espessura e meia largura
    const point = (t, u, v, up = 0) => { const [x, y, nx, ny, th, w] = at(t), d = th * v + relief(u, v, t, quilt, zone) * Math.min(1, th / .03) + up; return [x + nx * d, y + ny * d, u * w]; };
    const rows = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: J + 1 }, (_, j) => { const [u, v] = ringAt(j / J * TAU - Math.PI / 2); const t = i / N, hide = v > 0 ? -.008 * (1 - smooth(SEAM - .07, SEAM - .01, Math.abs(u))) * smooth(zone[0] - .02, zone[0], t) * (1 - smooth(zone[1], zone[1] + .02, t)) : 0; return point(t, u, v, hide); }));
    const front = (t, u, up) => point(t, u, Math.max(.001, (1 - Math.abs(u) ** 4) ** .175), up);
    const pad = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: 41 }, (_, j) => front(zone[0] - .02 + (zone[1] - zone[0] + .04) * i / N, SEAM * (j / 20 - 1), .0012))); // forro do miolo
    return [group(mesh(unroll(grid(rows), rows, .075), M.seat), mesh(unroll(grid(pad), pad, .075), M.seatIn)), front];
  };
  const bw = curve([[0, .185], [.12, .215], [.35, .228], [.6, .205], [.70, .150], [.78, .132], [.92, .13], [.975, .112], [1, .07]]), bt = curve([[0, .03], [.05, .058], [.15, .068], [.7, .054], [.9, .046], [.97, .032], [1, .003]]);
  const back = t => { const l = Math.hypot(.66, .2 + .08 * t); return [-.30 - .2 * t - .04 * t * t, .42 + .66 * t, .66 / l, (.2 + .08 * t) / l, bt(t), bw(t)]; };
  const kt = curve([[0, .003], [.03, .032], [.1, .056], [.6, .07], [.95, .06], [1, .02]]), kw = curve([[0, .17], [.04, .205], [.12, .224], [1, .198]]);
  const base = t => [.24 - .56 * t, .47 - .055 * t, -.0977, .9952, kt(t), kw(t)];
  const qb = QUILT[c.seatSew](7, 9), qs = QUILT[c.seatSew](6, 9), [B, onB] = shell(150, back, qb, [.13, .66]), [S, onS] = shell(130, base, qs, [.10, .86]);
  const s = group(B, S);
  const line = (on, u, up, a, b, n = 26) => Array.from({ length: n }, (_, i) => on(a + (b - a) * i / (n - 1), u, up));
  for (const [on, a, b, zone, quilt] of [[onB, .05, .95, [.13, .66], qb], [onS, .06, .94, [.10, .86], qs]]) {
    for (const k of [1, -1]) {
      s.add(mesh(tube(line(on, k * SEAM, .0022, a, b), .0028, { radial: 7 }), M.seatSeam)); // vivo
      for (const d of [.055, .11]) s.add(stitches(line(on, k * (SEAM + d), .0012, a + .01, b - .01, 40), M.thread));
    }
    for (const [[a0, b0], [a1, b1]] of quilt.lines) s.add(stitches(Array.from({ length: 41 }, (_, j) => on(zone[0] + (zone[1] - zone[0]) * (b0 + (b1 - b0) * j / 40), SEAM * .88 * (a0 + (a1 - a0) * j / 40), .0024)), M.thread));
  }
  // Base, trilhos e regulagem do encosto
  s.add(mesh(soft(.42, .085, .3, .02), M.black, -.03, .35, 0));
  for (const k of [1, -1]) s.add(mesh(soft(.50, .014, .026), M.steelDark, -.03, .302, k * .13), mesh(new THREE.CylinderGeometry(.026, .028, .02, 28).rotateX(Math.PI / 2), M.black, -.285, .455, k * .212), mesh(new THREE.CylinderGeometry(.009, .009, .024, 16).rotateX(Math.PI / 2), M.steelDark, -.285, .455, k * .214));
  return s;
}

/** Volante de frente para +Z. Aro, raios e miolo mudam com o modelo. */
export function steeringWheel(M, kind, size = 36) {
  const old = kind === 'original', wood = kind === 'madeira', deep = kind === 'fundo', flat = kind === 'reto', r = old ? .0095 : .0135, R = size / 200 - r, // size: diâmetro externo em cm
     back = deep ? -.055 : 0;
  const rim = (k, z) => around(120, a => { const y = Math.sin(a) * k; return [Math.cos(a) * k, flat ? -.128 * k / .165 + Math.log(1 + Math.exp((y + .128 * k / .165) * 110)) / 110 : y, z]; });
  const v = group(mesh(metric(tube(rim(R, 0), r, { closed: true, seg: 160, radial: 20 }), .06), M.grip));
  const hub = group(mesh(lathe([[.052, -.026], [.053, -.014], [.050, -.0115], [.034, -.0115], [.032, -.014]], 48), M.spoke), mesh(lathe([[.033, -.014], [.032, .001], [.029, .0045], [.020, .0065], [0, .007]], 40), M.black), ring(.0235, .0011, .0062, M.chrome), mesh(lathe([[.021, .006], [.019, .0078], [0, .0082]], 32), M.horn));
  if (!old) hub.add(...around(6, a => mesh(new THREE.CylinderGeometry(.0034, .0034, .004, 6).rotateX(Math.PI / 2), M.chrome, ...polar(.0425, a), -.0105)));
  hub.position.z = back; v.add(hub);
  if (wood) v.add(...around(16, a => mesh(new THREE.SphereGeometry(.0028, 10, 8), M.chrome, ...polar(R, a), .013)));
  else if (old) v.add(...around(30, a => { const d = mesh(new THREE.SphereGeometry(.0075, 12, 8), M.grip, ...polar(R, a), -.0055); return d; }), mesh(tube(Array.from({ length: 33 }, (_, i) => [...polar(.118, Math.PI + i / 32 * Math.PI), -.006]), .0032, { radial: 12 }), M.chrome)); // apoio dos dedos e meio aro da buzina
  else v.add(stitches(rim(R - .0125, .004), M.thread, { closed: true, step: .009, len: .006, r: .0008 }));
  const D = Math.PI / 180, angles = { madeira: [0, 180, -90], original: [-8, 188], quatro: [18, 162, -42, -138] }[kind] || [30, 150, -90];
  for (const d of angles) {
    const a = d * D, end = flat && d === -90 ? R * .75 : R - .01, w = old ? .5 : kind === 'quatro' ? .8 : 1;
    const outline = [[.03, -.017 * w], [end, -.013 * w], [end, .013 * w], [.03, .017 * w]];
    if (deep) { // raio dobrado: sai do cubo recuado e sobe até o aro
      const len = Math.hypot(end - .045, -back), sh = shapeOf([[0, -.017], [len, -.013], [len, .013], [0, .017]]);
      for (const [k, q] of [[.3, .0075], [.52, .0065], [.72, .0055]]) { const h = new THREE.Path(); h.absarc(len * k, 0, q, 0, TAU); sh.holes.push(h); }
      const m = mesh(extrude(sh, .004, .001), M.spoke, .045, 0, back - .012), arm = group(m); m.rotation.y = -Math.atan2(-back, end - .045); arm.rotation.z = a; v.add(arm); continue;
    }
    const sh = shapeOf(outline); if (wood) for (const q of [.45, .6, .76]) { const h = new THREE.Path(); h.absarc(R * q, 0, .006, 0, TAU); sh.holes.push(h); }
    const m = mesh(extrude(sh, .004, .001), old ? M.black : M.spoke, 0, 0, -.014); m.rotation.z = a; v.add(m);
  }
  return v;
}

export function dash(M, c) {
  const g = group(), W = .625, rows = [];
  for (let i = 0; i <= 40; i++) { // cobertura preta do painel
    const z = -W + 2 * W * i / 40, b = 1 - (z / .66) ** 2, k = Math.abs(z) > .58 ? (Math.abs(z) - .58) * .5 : 0;
    rows.push([[.64 + .145 * b, .828 + .02 * b, z], [.56 + .06 * b, .835 + .01 * b, z], [.45, .825 - k, z], [.415, .81 - k, z], [.405, .785 - k, z], [.42, .772, z], [.455, .768, z], [.475, .63, z], [.50, .62, z], [.62, .62, z]]);
  }
  g.add(mesh(metric(grid(rows), .09), M.trim), stitches(rows.map(([, , p]) => [p[0] + .012, p[1] + .0022, p[2]]).slice(1, -1), M.thread, { step: .013, len: .008 }));
  // Painel de instrumentos: chapa com o desdobro central dos relógios pequenos
  const s = new THREE.Shape();
  s.moveTo(-.52, .055); s.quadraticCurveTo(-.585, 0, -.52, -.06); s.lineTo(-.25, -.07); s.lineTo(-.2, -.175); s.quadraticCurveTo(-.19, -.19, -.17, -.19); s.lineTo(.03, -.19); s.quadraticCurveTo(.05, -.19, .055, -.17); s.lineTo(.09, .03); s.quadraticCurveTo(.09, .06, .06, .06); s.closePath();
  const p = group(mesh(extrude(s, .008, .003), M.panel));
  const dial = (x, y, r, key) => { p.add(mesh(new THREE.CircleGeometry(r, 40), M.dials[key], x, y, .0125), mesh(lathe([[r - .001, .011], [r + .0005, .0165], [r + .003, .0175], [r + .0055, .0155], [r + .0065, .009]], 56), c.dial === 'preto' ? M.black : M.chrome, x, y, 0)); const glass = mesh(lathe([[r, .0145], [r * .6, .0162], [0, .0168]], 40), M.dialGlass, x, y, 0); glass.castShadow = false; p.add(glass); };
  dial(-.015, -.012, .052, 'speed'); dial(-.225, .02, .026, 'fuel'); dial(-.135, .024, .026, 'amp');
  dial(-.145, -.15, .024, 'oil'); dial(-.075, -.15, .024, 'temp'); dial(-.005, -.15, .024, 'volt');
  for (let i = 0; i < 4; i++) { const k = mesh(soft(.012, .024, .010, .003), M.black, -.155 + i * .019, -.045, .017); k.rotation.x = i % 2 ? .22 : -.22; p.add(mesh(soft(.016, .030, .006, .002), M.rubber, -.155 + i * .019, -.045, .012), k); }
  for (const [x, m] of [[-.095, M.red], [-.083, M.green], [-.071, M.lampAmber]]) p.add(mesh(new THREE.SphereGeometry(.0032, 14, 8), m, x - .045, -.092, .0115), ring(.0036, .0007, .0118, M.chrome).translateX(x - .045).translateY(-.092)); // luzes-espia
  for (const [x, y] of [[-.545, 0], [-.27, .045], [.07, .045], [.035, -.175], [-.185, -.175], [-.27, -.055]]) p.add(mesh(new THREE.SphereGeometry(.0048, 16, 8).scale(1, 1, .5), M.chrome, x, y, .0112), mesh(soft(.0066, .0011, .0008, .0003), M.black, x, y, .0136)); // parafusos
  p.add(mesh(lathe([[.014, .011], [.0135, .014], [.0105, .0155], [.010, .020], [0, .020]], 32), M.chrome, -.40, -.03, 0), mesh(soft(.002, .017, .022, .0009), M.steelDark, -.40, -.03, .031), mesh(soft(.003, .022, .014, .0014), M.black, -.40, -.03, .046));
  p.rotation.set(0, -Math.PI / 2, 0); p.position.set(.443, .705, -.02); p.rotation.order = 'YXZ'; p.rotation.x = -.12; g.add(p);
  // Porta-luvas aberto
  g.add(mesh(soft(.024, .074, .256, .008), M.trim, .456, .715, .32), mesh(soft(.02, .056, .236, .006), M.under, .4475, .715, .32), mesh(soft(.004, .004, .236, .0018), M.chrome, .443, .686, .32));
  // Volante
  const v = steeringWheel(M, c.steering, +c.steerD);
  v.position.set(.235, .77, -.33); v.rotation.order = 'YXZ'; v.rotation.y = -Math.PI / 2; v.rotation.x = -.42; g.add(v);
  g.add(mesh(tube([c.steering === 'fundo' ? [.31, .733, -.33] : [.262, .754, -.33], [.46, .66, -.33]], .022, { radial: 20 }), M.black), mesh(tube([[.315, .731, -.33], [.35, .714, -.33]], .029, { radial: 24 }), M.black), mesh(tube([[.29, .745, -.33], [.275, .762, -.41], [.262, .772, -.47]], .0045, { radial: 10 }), M.black), mesh(tube([[.2645, .770, -.46], [.258, .775, -.485]], .0075, { radial: 12 }), M.black));
  // Câmbio e freio de mão
  const boot = lathe([[.058, 0], [.060, .006], [.052, .010], [.050, .020], [.041, .024], [.040, .036], [.030, .040], [.029, .052], [.019, .056], [.012, .072]], 40).rotateX(-Math.PI / 2); // coifa sanfonada
  g.add(mesh(tube([[.16, .42, 0], [.15, .52, 0], [.12, .60, 0]], .0068, { radial: 16, seg: 24 }), M.chrome), mesh(boot, M.rubber, .158, .408, 0), mesh(new THREE.SphereGeometry(.022, 32, 22), M.knob, .12, .615, 0), mesh(new THREE.CylinderGeometry(.009, .0095, .012, 20), M.chrome, .1235, .594, 0));
  // Freio de mão: articulado atrás, com a empunhadura e o botão apontando para a frente
  g.add(mesh(soft(.09, .03, .034, .006), M.black, -.235, .415, 0), mesh(new THREE.CylinderGeometry(.008, .008, .04, 18).rotateX(Math.PI / 2), M.steelDark, -.235, .424, 0));
  g.add(mesh(tube([[-.235, .424, 0], [-.15, .438, 0], [-.08, .452, 0]], .0075, { radial: 14 }), M.steelDark), mesh(tube([[-.105, .447, 0], [.03, .474, 0]], .0125, { radial: 20 }), M.grip), mesh(new THREE.SphereGeometry(.0125, 20, 14), M.grip, .03, .474, 0), mesh(new THREE.CylinderGeometry(.005, .005, .016, 16).rotateZ(-Math.PI / 2 + .197), M.chrome, .046, .4772, 0));
  // Pedais com borracha frisada
  for (const [z, h] of [[-.42, .056], [-.34, .056], [-.24, .10]]) {
    const y = .40 + (h - .056) / 2, p = group(mesh(soft(.008, h, .046, .003), M.steelDark), mesh(soft(.008, h - .004, .043, .003), M.rubber, -.006, 0, 0), ...Array.from({ length: Math.round(h / .009) - 1 }, (_, i, l) => mesh(soft(.004, .003, .037, .0014), M.black, -.0108, -h / 2 + .009 * (i + 1), 0)));
    p.position.set(.68, y, z); p.rotation.z = -.35; g.add(p, mesh(tube([[.685, y, z], [.715, y + .06, z], [.735, .56, z]], .006, { radial: 10 }), M.steelDark));
  }
  return g;
}

// ---- Capota e acessórios ----------------------------------------------------------
export function roof(M, c) {
  const g = group(); if (c.roof === 'sem') return g;
  const ahead = c.roof !== 'traseira', behind = c.roof !== 'dianteira'; // a completa tem as duas partes
  // Traseira fechada: a lona cobre o santantônio inteiro e desce até a borda da cabine, com janela de plástico atrás
  const top = curve([[-1.095, .918], [-1.0, 1.005], [-.88, 1.115], [-.77, 1.190], [-.65, 1.224], [-.50, 1.231], [-.33, 1.231]]), N = 60, S = 72;
  // Seção da lona: o mesmo desenho do arco, um pouco maior para passar por fora dele (altura e meia largura de 0 a 1)
  const arc = new THREE.CatmullRomCurve3([[1.03, 0], [1.015, .2], [.98, .42], [.942, .64], [.905, .79], [.845, .892], [.745, .938], [.51, .972], [.26, .992], [0, 1]].map(([z, y]) => new THREE.Vector3(z, y, 0)), false, 'centripetal');
  const sec = Array.from({ length: S + 1 }, (_, j) => { const p = arc.getPointAt(1 - Math.abs(1 - 2 * j / S)); return [j > S / 2 ? -p.x : p.x, p.y]; });
  const kAt = z => { z = Math.abs(z) / .722; const i = Math.max(1, sec.findIndex(p => p[0] <= z)), [a, b] = [sec[i - 1], sec[i]]; return a[1] + (b[1] - a[1]) * (a[0] - z) / (a[0] - b[0]); };
  const yAt = (x, k) => { const y0 = deckY(x, .69) + .014; return y0 + (top(x) - y0) * k; };
  const front = k => { let x = -.50; for (let i = 0; i < 6; i++) x = hoopFront(yAt(x, k)) + .022; return x; }; // passa à frente do arco, que fica escondido
  const rows = Array.from({ length: N + 1 }, (_, i) => sec.map(([z, k]) => { const a = front(k), x = a + (-1.095 - a) * i / N; return [x, yAt(x, k), .722 * z]; }));
  if (ahead) {
    // Teto esticado: retas do quadro do para-brisa até o arco, sem barriga
    const U = 32, row = f => Array.from({ length: U + 1 }, (_, j) => f(j / U * 2 - 1));
    const lip = row(u => { const p = frameTop(u); return [p[0] + .01, p[1] + .018, p[2] * 1.02]; }), A = row(u => { const p = frameTop(u); return [p[0] - .06, p[1] + .034, p[2] * 1.03]; });
    const B = row(u => { const z = .640 * u, k = kAt(z), x = front(k) - .03; return [x, yAt(x, k) + .003, z]; });
    const R = [lip, ...Array.from({ length: 13 }, (_, i) => A.map((a, j) => a.map((v, n) => v + (B[j][n] - v) * i / 12)))];
    g.add(mesh(metric(grid(R, { flip: true }), .03), M.canvas));
    for (const s of [0, U]) { const t = mesh(tube(R.slice(1).map(r => r[s]), .007), M.canvas); t.name = 'Borda do teto'; g.add(t); }
    if (!behind) { // sozinha, a lona passa por cima do arco e prende atrás dele, com barra e botões
      const wrap = d => B.map(([, y, z]) => { const k = kAt(z), a = front(k) - .03, x = a + (-.657 - a) * Math.min(1, d); return [x, yAt(x, k) + .003 - .030 * (1 - .85 * (z / .640) ** 6) * Math.max(0, d - 1), z]; }), W = [0, .2, .4, .6, .8, .95, 1, 1.5, 2].map(wrap);
      const strap = mesh(metric(grid(W, { flip: true }), .03), M.canvas); strap.name = 'Barra sobre o arco'; g.add(strap, mesh(tube(W[8], .005), M.canvas), stitches(wrap(.9).map(([x, y, z]) => [x, y + .0012, z]), M.thread), stitches(wrap(.82).map(([x, y, z]) => [x, y + .0012, z]), M.thread));
      for (const s of [0, U]) g.add(mesh(tube(W.map(r => r[s]), .006), M.canvas));
      for (let j = 2; j < U; j += 4) { const [x, y, z] = W[7][j]; g.add(mesh(new THREE.SphereGeometry(.0062, 16, 10).scale(.5, 1, 1), M.chrome, x - .001, y, z)); }
    }
  }
  if (behind) {
    const hem = rows[0].map(([x, y, z]) => [x - .004, y - .035 * smooth(.95, 1.155, y), z * (1 - .045 * (1 - smooth(1.155, 1.215, y)))]);
    g.add(mesh(metric(grid([hem, rows[0]], { flip: true }), .03), M.canvas));
    const pane = roundPoly([[-1.035, -.50], [-.79, -.45], [-.79, .45], [-1.035, .50]], .05), high = x => deckY(x, .69) + (top(x) - deckY(x, .69)) * .55;
    const [win, cloth] = split(grid(rows, { flip: true }), (x, y, z) => y > high(x) ? pane(x, z) : -1);
    const w = mesh(win, M.vinyl); w.castShadow = false; w.name = 'Janela traseira'; g.add(mesh(metric(cloth, .03), M.canvas), w);
    const seam = roundPolyPath([[-1.035, -.50], [-.79, -.45], [-.79, .45], [-1.035, .50]], .05).map(([x, z]) => { const y0 = deckY(x, .69) + .014; return [x, y0 + (top(x) - y0) * kAt(z) + .001, z]; });
    g.add(mesh(tube(seam, .005, { closed: true, seg: 160 }), M.canvas));
    g.add(mesh(tube(rows[N].filter((_, j) => j % 3 === 0), .008), M.canvas));
    g.add(mesh(tube(rows[0].filter((_, j) => j % 3 === 0), .004), M.canvasSeam));
    for (const j of [0, S]) g.add(mesh(tube(rows.filter((_, i) => i % 6 === 0).map(r => r[j]), .008), M.canvas));
    // Costuras duplas na emenda do arco, na barra e em volta da janela
    const over = (i, d) => rows[i].filter((_, j) => j % 2 === 0).map(([x, y, z]) => { const l = Math.hypot(y - 1, z) || 1; return [x, y + (y - 1) / l * d, z + z / l * d]; });
    for (const i of [2, 3]) g.add(stitches(over(i, .0012), M.thread));
    for (const d of [.014, .021]) { const p = roundPolyPath([[-1.035 - d, -.50 - d], [-.79 + d, -.45 - d], [-.79 + d, .45 + d], [-1.035 - d, .50 + d]], .06), q = p.flatMap((a, i) => { const b = p[(i + 1) % p.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .03); return Array.from({ length: n }, (_, k) => [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); }); g.add(stitches(q.map(([x, z]) => [x - .0015, yAt(x, kAt(z)) + .0022, z]), M.thread, { closed: true })); }
    // Botões de pressão na borda de baixo
    for (const j of [1, S - 1]) for (let i = 4; i < N; i += 7) { const [x, y, z] = rows[i][j]; g.add(mesh(new THREE.SphereGeometry(.0062, 16, 10).scale(1, 1, .5), M.chrome, x, y + .014, z * 1.004)); }
  }
  if (c.roof === 'fechada') {
    const U = 32, edgeAt = f => { const a = front(kAt(.640)) - .03, k = kAt(.640), p = frameTop(1), A = [p[0] - .06, p[1] + .034, p[2] * 1.03], B = [a, yAt(a, k) + .003, .640]; return A.map((v, n) => v + (B[n] - v) * f); };
    for (const s of [1, -1]) g.add(sideCurtain(M, s, edgeAt, rows[0].slice(0, S / 2 + 1).filter(p => p[2] >= .640)));
  }
  return g;
}
/**
 * Fechamento da porta: pano com a janela grande de plástico transparente. Preso na coluna do para-brisa, no teto,
 * no arco e, com botões, por fora da borda da cabine. top(f): beira do teto da frente para trás; hind: beira da lona de trás, de baixo para cima.
 */
function sideCurtain(M, s, top, hind) {
  const g = group(), line = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'); c.arcLengthDivisions = 300; return f => c.getPointAt(f).toArray(); };
  const A = 72, B = 44, mix = (a, b, f) => a.map((v, n) => v + (b[n] - v) * f), add = (a, b, f) => a.map((v, n) => v + b[n] * f), sub = (a, b) => a.map((v, n) => v - b[n]);
  const back = line(hind.map(([x, y, z]) => [x - .010, y, z + .005])), post = line(Array.from({ length: 12 }, (_, i) => { const [x, y, z] = pillar(.03 + .955 * i / 11, .62); return [x, y, z + .006]; }));
  const sill = line(rimPath().filter(p => p[2] > 0 && p[0] < .485 && p[0] > back(0)[0]).map(([x, y, z]) => [x, y + .004, z + .031 + .034 * smooth(.30, .47, x)])), roof = f => { const [x, y, z] = top(f); return [x, y - .002, z + .007]; };
  // As quatro beiras se encontram nas quinas: a de baixo e a de cima cedem até as laterais
  const tied = (c, a, b) => { const da = sub(a, c(0)), db = sub(b, c(1)); return f => add(add(c(f), da, (1 - f) ** 3), db, f ** 3); }, low = tied(sill, post(0), back(0)), high = tied(roof, post(1), back(1));
  const over = ([x, y, z]) => [x, y, z + .024 * Math.exp(-(((x - .50) / .06) ** 2) - ((y - .69) / .08) ** 2)]; // por fora do pé da coluna, que é mais saliente
  const at = (u, v) => { const p = mix(low(u), high(u), v), q = mix(post(v), back(v), u), r = mix(mix(low(0), low(1), u), mix(high(0), high(1), u), v), n = p.map((a, i) => a + q[i] - r[i]); n[2] += .010 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v); return over(n); };
  const R = Array.from({ length: B + 1 }, (_, j) => Array.from({ length: A + 1 }, (_, i) => at(i / A, j / B))), rim = [...Array.from({ length: 49 }, (_, i) => low(i / 48)), ...Array.from({ length: 25 }, (_, i) => back(i / 24)).slice(1), ...Array.from({ length: 49 }, (_, i) => high(1 - i / 48)).slice(1), ...Array.from({ length: 25 }, (_, i) => post(1 - i / 24)).slice(1, -1)];
  // Distância até a beira, vista de lado; a janela começa onde sobra a largura da barra, com as quinas arredondadas
  const sides = [[0, 49], [48, 73], [72, 121], [120, 145]].map(([a, b]) => rim.slice(a, b).concat(b > rim.length ? [rim[0]] : [])), far = (p, x, y) => { let d = 9; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], ex = p[i][0] - ax, ey = p[i][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); } return d; };
  const band = [.058, .050, .050, .046], inside = (x, y) => { const d = sides.map((p, i) => far(p, x, y) - band[i]), r = .022; return -r * Math.log(d.reduce((t, v) => t + Math.exp(-v / r), 0)) + r * .35; };
  const turn = geo => { if (s < 0) { const p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) { p.setZ(i, -p.getZ(i)); n.setZ(i, -n.getZ(i)); } const ix = geo.index; if (ix) for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } else for (const b of Object.values(geo.attributes)) for (let i = 0; i < b.count; i += 3) for (let k = 0; k < b.itemSize; k++) { const a = b.getComponent(i, k); b.setComponent(i, k, b.getComponent(i + 1, k)); b.setComponent(i + 1, k, a); } } return geo; }, flip = p => p.map(([x, y, z]) => [x, y, s * z]);
  const [win, cloth] = split(grid(R), (x, y) => inside(x, y)), pane = mesh(turn(win), M.clearVinyl); pane.castShadow = false; pane.name = 'Janela da porta'; const hem = mesh(metric(turn(cloth), .03), M.canvas); hem.name = 'Pano da porta'; g.add(hem, pane);
  for (const c of [low, high, back, post]) g.add(mesh(tube(flip(Array.from({ length: 33 }, (_, i) => over(c(i / 32)))), .0045, { seg: 90 }), M.canvas));
  // Contorno da janela: anda do meio do pano para fora até achar a borda; recebe o vivo e duas costuras
  const ring = (d, o) => flip(Array.from({ length: 150 }, (_, i) => {
    const a = i / 150 * TAU, du = Math.cos(a), dv = Math.sin(a), end = Math.min(.5 / Math.max(1e-6, Math.abs(du)), .5 / Math.max(1e-6, Math.abs(dv))) * .999; let lo = 0, hi = end;
    for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2, p = at(.5 + m * du, .5 + m * dv); if (inside(p[0], p[1]) > -d) lo = m; else hi = m; }
    const p = at(.5 + lo * du, .5 + lo * dv); return [p[0], p[1], p[2] + o];
  }));
  g.add(mesh(tube(ring(.002, .001), .0036, { closed: true, seg: 220 }), M.canvas));
  for (const d of [.011, .018]) g.add(stitches(ring(d, .0016), M.thread, { closed: true }));
  for (let i = 1; i < 9; i++) { const p = at(i / 9, .035); g.add(mesh(new THREE.SphereGeometry(.0068, 16, 10).scale(1, 1, .5), M.chrome, p[0], p[1], s * (p[2] + .001))); }
  return g;
}
/** Ponteiras dos dois escapamentos, saindo pelos sulcos da fibra. */
export function exhaust(M, c) {
  const r = { fina: .023, media: .034, grossa: .047 }[c.pipe], m = { aco: M.steelDark, preto: M.black, cromado: M.chrome }[c.pipeFinish], g = group();
  for (const s of [1, -1]) { const e = mesh(lathe([[r - .004, 0], [r - .004, .196], [r - .002, .2], [r, .197], [r, 0]]), m, -1.80, EXH.y, s * EXH.z); e.rotation.y = -Math.PI / 2; g.add(e, mesh(new THREE.CircleGeometry(r - .003, 24).rotateY(-Math.PI / 2), M.under, -1.845, EXH.y, s * EXH.z)); }
  return g;
}

/** Suporte de bicicleta apoiado no quadro do para-brisa e no santantônio, com a bicicleta opcional. */
export function rack(M, c) {
  const g = group(); if (c.rack === 'sem') return g;
  const Y = 1.318, bar = (pts, r, m, more) => mesh(tube(pts, r, more), m), box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const R = .37, hubR = [-.80, Y + .006 + R, 0], hubF = [.32, Y + .006 + R, 0], bb = [-.36, Y + .006 + R - .05, 0];
  // Trilho em U, com pés nos dois apoios
  g.add(box(1.42, .008, .062, M.black, -.25, Y, 0)); for (const s of [1, -1]) g.add(box(1.42, .026, .006, M.black, -.25, Y + .012, s * .031));
  for (const [x, y0] of [[.30, 1.198], [-.575, 1.208]]) { g.add(box(.07, Y - y0, .05, M.black, x, (Y + y0) / 2, 0), box(.09, .014, .16, M.rubber, x, y0 + .006, 0)); for (const s of [1, -1]) g.add(mesh(new THREE.CylinderGeometry(.009, .009, .018, 6), M.chrome, x, y0 + .02, s * .06)); }
  // Braço que segura o quadro e cintas das rodas
  const arm = [[.20, Y + .01, .055], [-.02, Y + .30, .055], [-.155, Y + .475, .05]];
  g.add(bar(arm, .014, M.black), mesh(new THREE.CylinderGeometry(.018, .018, .09, 20).rotateX(Math.PI / 2), M.steelDark, .20, Y + .014, .035), box(.075, .06, .085, M.black, -.165, Y + .485, .012), mesh(new THREE.CylinderGeometry(.02, .02, .03, 20).rotateX(Math.PI / 2), M.knob, -.165, Y + .485, .07));
  for (const x of [hubR[0], hubF[0]]) for (const s of [1, -1]) g.add(box(.03, .05, .008, M.rubber, x, Y + .03, s * .034));
  if (c.rack !== 'bicicleta') return g;
  // Bicicleta aro 29, lado da corrente para a direita do carro
  const b = group(), at = (p, z = 0) => [p[0], p[1], z];
  for (const h of [hubR, hubF]) {
    const w = group(mesh(new THREE.TorusGeometry(R - .027, .027, 14, 72), M.tyre), mesh(new THREE.TorusGeometry(R - .062, .010, 8, 72), M.black), mesh(new THREE.CylinderGeometry(.02, .02, .1, 16).rotateX(Math.PI / 2), M.black), mesh(new THREE.TorusGeometry(.078, .006, 6, 36), M.steelDark, 0, 0, -.045));
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, e = i % 2 ? .3 : -.3, [x0, y0] = polar(.02, a + e), [x1, y1] = polar(R - .068, a); w.add(bar([[x0, y0, i % 4 < 2 ? .035 : -.035], [x1, y1, 0]], .0011, M.chrome, { seg: 1, radial: 4 })); }
    w.position.set(...h); b.add(w);
  }
  const y = Y + .006 + R, seat = [-.50, y + .37], head = [.13, y + .40], low = [.165, y + .30], crown = [.19, y + .245];
  b.add(bar([at(bb), at([seat[0], seat[1], 0])], .017, M.bike), bar([at(seat), at(head)], .017, M.bike), bar([at(bb), at(low)], .022, M.bikeRed), bar([[.12, y + .425, 0], at(low)], .024, M.bike));
  for (const s of [1, -1]) b.add(bar([at(bb, s * .03), at(hubR, s * .062)], .010, M.bike), bar([at([seat[0], seat[1] - .05], s * .015), at(hubR, s * .062)], .008, M.bike), bar([at(crown, s * .058), [.255, y + .12, s * .058], at(hubF, s * .055)], .016, M.black));
  b.add(box(.05, .035, .15, M.black, crown[0], crown[1], 0), bar([at(crown), at(low)], .018, M.black));
  // Canote, selim, mesa e guidão
  b.add(bar([at(seat), [-.545, y + .515, 0]], .013, M.black), bar([[.118, y + .43, 0], [.112, y + .465, 0], [.17, y + .485, 0]], .014, M.black), bar([[.14, y + .505, -.35], [.165, y + .495, -.12], [.17, y + .485, 0], [.165, y + .495, .12], [.14, y + .505, .35]], .011, M.black));
  for (const s of [1, -1]) b.add(bar([[.153, y + .5, s * .24], [.14, y + .505, s * .355]], .016, M.rubber), bar([[.175, y + .49, s * .2], [.21, y + .475, s * .27]], .005, M.black));
  const sd = []; for (let i = 0; i <= 14; i++) { const t = i / 14, w = .068 * (1 - smooth(.25, .7, t)) + .02, x = -.68 + .27 * t, h = y + .535 + .012 * (1 - 2 * t) ** 2; sd.push([[x, h - .03, -w * .7], [x, h - .008, -w], [x, h, -w * .5], [x, h - .003, 0], [x, h, w * .5], [x, h - .008, w], [x, h - .03, w * .7]]); }
  b.add(mesh(grid(sd), M.black));
  // Coroa, pedivela, pedais, corrente e câmbio
  const cr = mesh(new THREE.TorusGeometry(.08, .006, 8, 40), M.steelDark, bb[0], bb[1], .05), ch = [];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + Math.PI * i / 12; ch.push([bb[0] + .083 * Math.cos(a), bb[1] + .083 * Math.sin(a), .05]); } for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 + Math.PI * i / 12; ch.push([hubR[0] + .045 * Math.cos(a), hubR[1] + .045 * Math.sin(a), .05]); }
  b.add(cr, bar(ch, .004, M.steelDark, { closed: true, seg: 120, radial: 5 }), mesh(new THREE.CylinderGeometry(.045, .03, .03, 24).rotateX(Math.PI / 2), M.steelDark, hubR[0], hubR[1], .05), bar([at(hubR, .06), [hubR[0] + .03, y - .07, .065], [hubR[0] + .02, y - .13, .06]], .009, M.black));
  for (const s of [1, -1]) { const e = [bb[0] + s * .10, bb[1] - s * .14, s * .085]; b.add(bar([[bb[0], bb[1], s * .06], e], .010, M.black), box(.09, .016, .08, M.black, e[0], e[1], s * .135)); }
  g.add(b); return g;
}
/** Parte da faixa que fica em uma tampa e anda com ela: de x0, no comprimento len. */
const stripeOn = (x0, len) => (M, c) => {
  const up = c.scoops === 'com' && x0 < 0 ? scoopUp : () => 0, run = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1)), x1 = x0 - len;
  const parts = c.scoops === 'com' && x0 < 0 ? [run(x0, SCOOP.x + .001, 9), run(SCOOP.x - SCOOP.lean - .004, x1, 55)] : [run(x0, x1, 61)]; // nas entradas de ar, a faixa para na face das bocas e segue por cima
  const g = group(), strip = (z0, z1) => parts.forEach(rows => g.add(mesh(grid(rows.map(x => Array.from({ length: 7 }, (_, j) => { const z = z0 + (z1 - z0) * j / 6; return [x, deckY(x, z) + up(x, z) + .0022, z]; }))), M.stripe)));
  if (c.stripe === 'dupla') { strip(-.17, -.04); strip(.04, .17); } if (c.stripe === 'central') strip(-.14, .14);
  return g;
};
export const lidStripe = stripeOn(-1.278, .622), bonnetStripe = stripeOn(1.725, .907);

/** Ressalto das entradas de ar: começa logo atrás das dobradiças, com H de altura, e some na tampa L adiante. */
export const SCOOP = { x: -1.354, H: .035, L: .36, lean: .010, slot: [.112, .374], low: .006, high: .0285 };
/** Altura do ressalto sobre a tampa em (x, z); zero à frente dele. */
export const scoopUp = (x, z) => { const { x: x0, H, L, lean } = SCOOP; return H * clamp((x0 - x) / lean, 0, 1) * (1 - smooth(0, 1, (x0 - lean - x) / (L - lean))) * (1 - smooth(.384, .418, Math.abs(z))); };
/** Duas entradas de ar na frente da tampa do motor, com tela colmeia preta no fundo; andam com a tampa. */
export function scoops(M, c) {
  const g = group(); if (c.scoops !== 'com') return g;
  const { x: x0, H, L, lean, slot: [za, zb], low, high } = SCOOP, mid = (low + high) / 2, half = (high - low) / 2, Z = .420;
  // Colunas de um lado ao outro, mais juntas nas pontas redondas de cada boca
  const end = Array.from({ length: 9 }, (_, i) => half * (1 - Math.cos(i / 8 * Math.PI / 2))), one = [...Array.from({ length: 9 }, (_, i) => za * i / 9), ...end.map(d => za + d), ...Array.from({ length: 9 }, (_, i) => za + half + (zb - za - 2 * half) * (i + 1) / 10), ...end.map(d => zb - d).reverse(), .376, .380, .384, .388, .392, .396, .400, .404, .408, .412, .416, Z];
  const cols = [...one.slice(1).map(z => -z).reverse(), ...one], open = z => { const d = Math.min(Math.abs(z) - za, zb - Math.abs(z)); return d <= 0 ? 0 : Math.sqrt(Math.max(0, half * half - Math.max(0, half - d) ** 2)); };
  const tall = z => 1 - smooth(.384, .418, Math.abs(z)), at = (z, h, back = 0) => { const k = tall(z), x = x0 - lean * h / H - back; return [x, deckY(x, z) + h * k - .0008 * (1 - k), z]; }, r = .007;
  const lid = Array.from({ length: 33 }, (_, i) => { const x = x0 - lean - r - (L - lean - r) * i / 32; return z => [x, deckY(x, z) + scoopUp(x, z) - .0008 * Math.max(1 - tall(z), smooth(.8, 1, i / 32)), z]; });
  const brow = Array.from({ length: 6 }, (_, i) => { const a = (i + 1) / 6 * Math.PI / 2; return z => at(z, H - r + r * Math.sin(a), r * (1 - Math.cos(a))); });
  const lip = (h, s) => [at2(h, .0025, 0), at2(h, .0007, .0007), at2(h, 0, .003)].map(f => z => f(z, s));
  function at2(h, d, back) { return (z, s) => { const k = Math.min(1, open(z) / .003); return at(z, h(z) + s * d * k, back * k); }; }
  const top = z => mid + open(z), bottom = z => mid - open(z);
  const paint = (rows, name) => { const m = mesh(grid(cols.map(z => rows.map(f => f(z))), { flip: true }), M.paint); m.name = name; g.add(m); };
  paint([...lip(top, 1).reverse(), ...brow, ...lid], 'Ressalto da tampa'); paint([z => at(z, -.002), ...lip(bottom, -1)], 'Base das entradas de ar');
  for (const s of [1, -1]) {
    const zs = one.filter(z => z >= za && z <= zb).map(z => s * z), edge = [...zs.map(z => [z, top(z)]), ...[...zs].reverse().map(z => [z, bottom(z)])], box = mesh(grid([...edge, edge[0]].map(([z, h]) => [at(z, h, .002), at(z, h, .030), at(z, mid, .030)])), M.under); box.name = 'Entrada de ar'; g.add(box);
    // Tela colmeia: três fileiras de hexágonos, cortadas pela borda da boca
    const R = .0052, w = R * Math.sqrt(3), P = [], I = []; for (let row = -2; row <= 2; row++) for (let z = za - w; z < zb + w; z += w) { const cz = z + (row & 1 ? w / 2 : 0), cy = mid + row * R * 1.5; for (let k = 0; k < 3; k++) { const a = Math.PI / 6 + k * Math.PI / 3, b = a + Math.PI / 3, p = [[cz + R * Math.cos(a), cy + R * Math.sin(a)], [cz + R * Math.cos(b), cy + R * Math.sin(b)]]; if (p.some(([q, h]) => Math.abs(h - mid) > open(Math.min(zb - .0005, Math.max(za + .0005, q))) + .004 || q < za - .003 || q > zb + .003)) continue; const nx = Math.cos((a + b) / 2) * .0007, ny = Math.sin((a + b) / 2) * .0007, o = P.length / 3; for (const [q, h] of p) for (const e of [1, -1]) for (const back of [.0075, .0105]) P.push(...at(s * (q + e * nx), h + e * ny, back)); I.push(o, o + 2, o + 4, o + 2, o + 6, o + 4, o, o + 4, o + 1, o + 1, o + 4, o + 5, o + 2, o + 3, o + 6, o + 3, o + 7, o + 6); } }
    const below = mesh(grid(zs.map(z => [-.012, 0, .012].map(d => { const x = x0 - .010 + d * open(z) / half; return [x, deckY(x, z) - .0112, z]; }))), M.under); below.name = 'Saída por baixo da tampa'; g.add(below);
    const net = mesh(geometry(P, I), M.black); net.name = 'Tela da entrada de ar'; g.add(net);
  }
  return g;
}
export function extras(M, c) {
  const g = group();
  const lamp = (r, x, y, z) => { const l = group(mesh(lathe([[0, -.06], [r * .7, -.05], [r, -.01], [r * 1.05, .004], [r * .95, .01]]), M.black), mesh(lathe([[r * .95, .004], [r * .6, .012], [0, .015]]), M.lampFog)); l.position.set(x, y, z); l.rotation.y = Math.PI / 2; return l; };
  if (c.aux === 'milha') for (const s of [1, -1]) { g.add(lamp(.075, NOSE + .04, .52, s * .22), mesh(tube([[NOSE + .01, .42, s * .22], [NOSE + .01, .475, s * .22]], .009), M.black)); }
  if (c.aux === 'santo') { const y = c.roof === 'sem' ? 1.265 : 1.290; for (const z of [-.39, -.13, .13, .39]) g.add(lamp(.075, -.53, y, z), mesh(tube([[-.57, y - .1, z], [-.57, y - .05, z]], .009), M.black)); }
  if (c.aux === 'barra') { const y = c.roof === 'sem' ? 1.232 : 1.253; for (const z of [-.34, .34]) g.add(mesh(new THREE.BoxGeometry(.04, .05, .03), M.black, -.52, y - .035, z)); g.add(mesh(new THREE.BoxGeometry(.06, .05, .9), M.black, -.52, y, 0), mesh(new THREE.BoxGeometry(.006, .036, .87), M.lampFog, -.488, y, 0)); }
  if (c.stripe !== 'sem') {
    const strip = (z0, z1) => { for (const [a, b] of [[NOSE - .02, 1.731], [.859, .80], [-1.085, -1.272]]) { const rows = []; for (let i = 0; i <= 90; i++) { const x = a + (b - a) * i / 90; rows.push(Array.from({ length: 7 }, (_, j) => { const z = z0 + (z1 - z0) * j / 6; return [x, deckY(x, z) + .0022, z]; })); } g.add(mesh(grid(rows, { flip: false }), M.stripe)); } };
    if (c.stripe === 'dupla') { strip(-.17, -.04); strip(.04, .17); }
    if (c.stripe === 'central') strip(-.14, .14);
    if (c.stripe === 'lateral') for (const s of [1, -1]) {
      for (const [y0, y1] of [[.425, .455], [.40, .412]]) { const [h, p] = [...contour(y0, .003, o => o.x > -.68 && o.x < .72), 0]; const q = contour(y1, .003, () => false)[1]; g.add(mesh(grid(h.map(o => [p(o, s), q(o, s)]), { flip: s > 0 }), M.stripe)); }
    }
  }
  return g;
}
