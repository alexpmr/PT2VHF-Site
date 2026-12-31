// Peças trocáveis. Cada função devolve um THREE.Group pronto para montar no carro.
import * as THREE from 'three';
import { EXH, HEAD, WHEEL, contour, deckY, edge, glassPoint, onCorner, onNose } from './body.js';
import { curve, grid, group, lathe, mesh, roundPoly, roundPolyPath, smooth, split, tube } from './geom.js';

const TAU = Math.PI * 2;
const ring = (R, r, z, mat) => mesh(new THREE.TorusGeometry(R, r, 12, 48), mat, 0, 0, z);
const extrude = (shape, depth, bevel = .004) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 24 });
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
const RIM = .187;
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
  gaucha(M) { // seis pontas em estrela, tala funda e copo central cônico
    const D = -.088, spokes = around(6, a => {
      const rows = []; for (let i = 0; i <= 14; i++) { const t = i / 14, r = .05 + .112 * t, w = .036 * (1 - t) ** 1.25 + .006, z = D + .012 + .012 * t * t; rows.push([[r, -w, z - .03], [r, -w, z - .012], [r, 0, z], [r, w, z - .012], [r, w, z - .03]]); }
      const m = mesh(grid(rows), M.rim); m.rotation.z = a; return m;
    }, Math.PI / 6);
    return [barrel(M.rim, D), mesh(lathe([[RIM + .012, -.004], [RIM + .010, .004], [RIM - .008, .005], [RIM - .012, 0], [RIM - .022, D + .006], [RIM - .034, D], [RIM - .034, D - .03]], 72), M.rim), ...spokes,
      mesh(lathe([[.07, D - .02], [.07, D + .006], [.064, D + .012], [.04, D + .013]]), M.rim), mesh(lathe([[.040, D + .01], [.031, D + .055], [.028, D + .058]]), M.rim), mesh(lathe([[.0285, D + .056], [.02, D + .061], [0, D + .062]]), M.black), ...nuts(4, .055, D + .014, M.chrome)];
  },
};
/** width: largura do pneu em mm. A face externa fica no lugar e o pneu cresce para dentro. */
export function wheel(M, style, tyre, width = 195) {
  const R = WHEEL.r, g = group(), B = -width / 1000;
  const T = [[RIM - .012, B + .02], [RIM, B + .005], [RIM + .03, B - .005], [R - .045, B - .005], [R - .012, B + .003], [R, B + .023], [R, -.022], [R - .012, -.004], [R - .045, .008], [RIM + .03, .008], [RIM + .004, -.004]];
  g.add(mesh(lathe(T, 72), M.tyre));
  if (tyre === 'branca') g.add(mesh(lathe([[RIM + .022, .0062], [RIM + .026, .0102], [RIM + .058, .0102], [RIM + .062, .008]], 72), M.whitewall));
  if (tyre === 'cidade') for (const t of [.28, .5, .72]) g.add(ring(R - .0015, .0032, B * t, M.black));
  if (tyre === 'terra') { // blocos de borracha
    const geo = new THREE.BoxGeometry(.03, .022, -B * .236), n = 34, im = new THREE.InstancedMesh(geo, M.tyre, n * 4), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
      const a = (i + (j % 2) * .5) / n * TAU; o.position.set(...polar(R + .003, a), B * (.113 + j * .256)); o.rotation.set(0, 0, a - Math.PI / 2); o.updateMatrix(); im.setMatrixAt(i * 4 + j, o.matrix);
    }
    im.castShadow = true; g.add(im);
  }
  g.add(...RIMS[style](M), mesh(new THREE.CylinderGeometry(.135, .135, .05, 40).rotateX(Math.PI / 2), M.under, 0, 0, -.14));
  return g;
}
export function wheels(M, c) {
  const g = group();
  for (const x of [WHEEL.front, WHEEL.rear]) for (const s of [1, -1]) {
    const mm = +(x > 0 ? c.tyreF : c.tyreR), w = wheel(M, c.wheel, c.tyre, mm),
          out = +(x > 0 ? c.trackF : c.trackR) / 1000 + (c.wheel === 'gaucha' ? .025 : 0); // espaçador; a gaúcha já sai 25 mm pelo offset negativo
    w.position.set(x, WHEEL.y, s * ((x > 0 ? WHEEL.z : WHEEL.z + .008) + (mm - 195) * .0002 + out)); if (s < 0) w.rotation.y = Math.PI; g.add(w);
  }
  return g;
}

// ---- Faróis (luz para +Z) --------------------------------------------------
export function headlight(M, style) {
  // Aro do carro: faixa preta larga entre dois filetes cromados
  const g = group(mesh(lathe([[.086, -.06], [.100, -.05], [.103, -.004], [.100, .006], [.086, .012], [.083, 0]]), M.ringBlack), ring(.103, .0022, .001, M.chrome), ring(.0855, .0028, .011, M.chrome));
  const dome = (m, h = .02) => { const d = mesh(lathe([[.088, 0], [.075, h * .5], [.045, h * .85], [0, h]]), m); d.castShadow = false; return d; };
  const bowl = m => mesh(lathe([[.088, 0], [.07, -.025], [.035, -.045], [0, -.05]]), m);
  if (style === 'led') g.add(bowl(M.smoke), ring(.072, .0062, .004, M.lampWarm), mesh(new THREE.SphereGeometry(.03, 20, 14), M.lampWhite, 0, -.004, -.03), ...[-.04, .04].map(x => mesh(new THREE.BoxGeometry(.022, .03, .01), M.chrome, x, .004, -.018)), dome(M.lensSmoke));
  if (style === 'classico' || style === 'grade') {
    g.add(bowl(M.chrome), mesh(new THREE.SphereGeometry(.018, 16, 12), M.lampWhite, 0, 0, -.022), dome(M.lens));
    for (let i = -5; i <= 5; i++) { const x = i * .0135, h = Math.sqrt(.08 ** 2 - x * x); g.add(mesh(new THREE.BoxGeometry(.0012, h * 2, .003), M.lens, x, 0, .012 - x * x * 1.6)); }
  }
  if (style === 'amarelo') g.add(bowl(M.chrome), mesh(new THREE.SphereGeometry(.018, 16, 12), M.lampYellow, 0, 0, -.022), dome(M.lensYellow));
  if (style === 'grade') { for (let i = -3; i <= 3; i++) { const x = i * .024, h = Math.sqrt(.094 ** 2 - x * x); g.add(mesh(new THREE.BoxGeometry(.004, h * 2, .004), M.black, x, 0, .028), mesh(new THREE.BoxGeometry(h * 2, .004, .004), M.black, 0, x, .028)); } g.add(ring(.096, .005, .024, M.black)); }
  if (style === 'projetor') g.add(bowl(M.black), ring(.082, .004, .003, M.lampWhite), ...[[-.036, 0], [.036, 0]].map(([x, y]) => group(ring(.028, .004, -.004, M.chrome), mesh(new THREE.SphereGeometry(.026, 20, 14), M.lampWhite, 0, 0, -.018)).translateX(x).translateY(y)), dome(M.lens, .012));
  return g;
}
export function headlights(M, c) {
  return group(...[1, -1].map(s => { const h = headlight(M, c.head); h.position.set(HEAD.x + .03, HEAD.y, s * HEAD.z); h.rotation.order = 'YXZ'; h.rotation.y = Math.PI / 2 - s * .05; h.rotation.x = -.12; return h; }));
}

// ---- Lanternas (luz para +Z) -----------------------------------------------
export function taillight(M, style, inner) {
  if (style === 'kombi') return kombiLight(M, (u, v, d) => [u - KOMBI / 2, v, d - .5 * (u - KOMBI / 2) ** 2], false);
  const R = .068, cup = m => mesh(lathe([[R - .002, -.02], [R + .004, -.018], [R + .005, .012], [R, .018], [R - .005, .014]]), m), g = group();
  const disk = (r, z, m) => mesh(lathe([[r, z - .004], [r * .96, z], [0, z + .002]]), m);
  if (style === 'led') {
    g.add(cup(M.chrome), disk(R - .004, .006, M.lampClear), mesh(lathe([[R - .024, .008], [R - .022, .013], [R - .006, .013], [R - .004, .008]]), M.lampRed));
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (x * x + y * y < 7) g.add(mesh(new THREE.SphereGeometry(.0052, 8, 6), y === 0 ? M.lampAmber : M.chrome, x * .015, y * .015, .009));
  }
  if (style === 'classica') g.add(cup(M.chrome), mesh(lathe([[R - .004, .008], [R * .7, .024], [R * .3, .032], [0, .034]]), inner ? M.lampRed : M.lampAmber), ring(R * .55, .0025, .027, M.chrome));
  if (style === 'fume') { g.add(cup(M.black), disk(R - .004, .006, M.smoke), ring(R - .016, .0045, .01, M.lampRed), ring(R - .036, .004, .01, inner ? M.lampRed : M.lampAmber)); }
  if (style === 'afterburner') { g.add(cup(M.black), mesh(lathe([[R - .004, .01], [R - .012, .016], [R - .02, .01], [R - .03, -.004], [.02, -.01], [.018, .006], [0, .01]]), M.lampRed), ring(R - .026, .002, .001, M.chrome)); }
  return g;
}
/** Lanterna da Kombi deitada, a padrão do Bugre: âmbar na quina, dois gomos vermelhos e a ré para o centro. `put(u, v, d)` leva cada ponto à chapa. */
const KOMBI = .30;
function kombiLight(M, put, flip) {
  const g = group(), H = .052;
  // Almofada de cantos arredondados que acompanha a curva da carroceria
  const pad = (u0, u1, h, d0, d1, ra, rb, m) => {
    const rows = [], n = Math.max(8, Math.round((u1 - u0) / .006)), round = (t, r) => t >= r ? 0 : r - Math.sqrt(Math.max(0, r * r - (r - t) ** 2));
    for (let i = 0; i <= n; i++) {
      const u = u0 + (u1 - u0) * (1 - Math.cos(Math.PI * i / n)) / 2, k = h - Math.max(round(u - u0, ra), round(u1 - u, rb)), e = Math.min(1, Math.min(u - u0, u1 - u) / .004), d = d0 + (d1 - d0) * e;
      rows.push([[-k, d0], [-k, d0 + (d - d0) * .7], [-k + .004, d], [0, d + .003 * e], [k - .004, d], [k, d0 + (d - d0) * .7], [k, d0]].map(([v, q]) => put(u, v, q)));
    }
    g.add(mesh(grid(rows, { flip }), m));
  };
  pad(-.005, KOMBI + .005, H + .005, -.004, .005, .03, .03, M.black);
  pad(0, KOMBI, H, .003, .011, .026, .026, M.lampClear);
  for (const [a, b, ra, rb, m] of [[.010, .096, .02, .002, M.lampAmber], [.0975, .150, .002, .002, M.lampRed], [.151, .218, .002, .002, M.lampRed], [.2195, .290, .002, .02, M.lampClear]]) {
    pad(a, b, H - .008, .009, .024, ra, rb, m);
    for (let i = -4; i <= 4; i++) g.add(mesh(tube([0, .25, .5, .75, 1].map(t => put(a + .006 + (b - a - .012) * t, i * .0088, .0258)), .0009, { seg: 10, radial: 4 }), m));
  }
  for (const u of [.030, .150, .270]) g.add(mesh(new THREE.SphereGeometry(.0042, 10, 8), M.chrome, ...put(u, .004, .027)));
  return g;
}
export function taillights(M, c) {
  const g = group();
  if (c.tail === 'kombi') {
    for (const s of [1, -1]) g.add(kombiLight(M, onCorner(s, .678, .705), s > 0));
    return g;
  }
  for (const s of [1, -1]) for (const [z, inner] of [[.415, true], [.568, false]]) {
    const t = taillight(M, c.tail, inner); const { pos, turn } = onNose(.692, s * z, .012, true); t.position.set(...pos); t.rotation.y = turn + Math.PI / 2; g.add(t);
  }
  return g;
}

// ---- Para-choques -----------------------------------------------------------
export function bumpers(M) { // de fibra, junto da carroceria: não é opção
  const g = group();
  const run = h => (h[0].x > 0 ? [h.slice().reverse(), h] : [h, h.slice().reverse()]); // de ponta a ponta, passando pelo centro
  const band = (y, f, taper) => {
    const [half, p] = contour(y, 0, f), [r, l] = run(half), pts = [...r.map(o => [o, 1]), ...l.map(o => [o, -1])].filter((q, i, a) => !i || q[0] !== a[i - 1][0] || Math.abs(q[0].z) > 1e-6);
    const prof = [[-.02, -.036], [.012, -.036], [.03, -.024], [.034, -.004], [.026, .003], [.034, .010], [.03, .028], [.012, .038], [-.02, .038]];
    return pts.map(([o, s], i) => { const a = p(o, s), e = taper ? Math.min(1, .55 + .45 * Math.min(i, pts.length - 1 - i) / 3) : 1; return prof.map(([d, h]) => [a[0] + o.nx * d * e, y + h * e, a[2] + s * o.nz * d * e]); });
  };
  const front = o => o.x > 1.49, rear = o => o.x < -1.47;
  for (const [y, f] of [[.435, front], [.54, rear]]) { const r = band(y, f, true); g.add(mesh(grid(r, { flip: y < .5 }), M.bumper)); }
  return g;
}
/** Faroletes: setas e luzes pequenas sob o para-choque dianteiro. */
export function smallLamps(M, c) {
  const g = group();
  for (const s of [1, -1]) {
    const put = (geo, mat, z, off) => { const { pos, turn } = onNose(.35, s * z, off), m = mesh(geo, mat, ...pos); m.rotation.y = turn; g.add(m); };
    const round = (r, m, z) => { put(new THREE.CylinderGeometry(r * 1.18, r * 1.18, .02, 28).rotateZ(Math.PI / 2), M.chrome, z, .002); put(new THREE.SphereGeometry(r, 24, 16).scale(.35, 1, 1), m, z, .012); };
    if (c.small === 'original') {
      put(new THREE.BoxGeometry(.014, .03, .10), M.lampAmber, .56, .003);
      put(new THREE.BoxGeometry(.03, .064, .15), M.black, .31, -.004);
      put(new THREE.BoxGeometry(.012, .046, .13), M.lampFog, .31, .008);
    }
    if (c.small === 'fabrica') { put(new THREE.BoxGeometry(.016, .05, .19), M.black, .47, 0); put(new THREE.BoxGeometry(.014, .038, .176), M.lampAmber, .47, .007); }
    if (c.small === 'redondo') { round(.03, M.lampAmber, .54); round(.034, M.lampFog, .32); }
    if (c.small === 'led') {
      put(new THREE.BoxGeometry(.022, .05, .30), M.black, .42, -.004);
      for (let i = 0; i < 6; i++) put(new THREE.BoxGeometry(.01, .026, .034), i > 3 ? M.lampAmber : M.lampWhite, .305 + i * .046, .010);
    }
  }
  return g;
}
export function plates(M) {
  const g = group(), geo = () => new THREE.BoxGeometry(.4, .13, .006);
  const f = mesh(geo(), [M.white, M.white, M.white, M.white, M.plate, M.white], 2.052, .315, 0); f.rotation.y = Math.PI / 2;
  const r = mesh(geo(), [M.white, M.white, M.white, M.white, M.plate, M.white], -1.952, .44, 0); r.rotation.y = -Math.PI / 2;
  g.add(f, r); return g;
}

// ---- Retrovisores -------------------------------------------------------------
export function mirrors(M, c) {
  const g = group();
  for (const s of [1, -1]) {
    const m = group();
    const shell = c.mirror === 'corpo' ? M.paint : M.mirrorShell;
    if (c.mirror === 'redondo') {
      m.add(mesh(new THREE.SphereGeometry(.062, 28, 18, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(.8, 1, 1), M.chrome), mesh(new THREE.CircleGeometry(.058, 32).rotateY(-Math.PI / 2), M.mirror, -.001, 0, 0));
    } else {
      const sh = shapeOf([[-.085, -.05], [.075, -.058], [.085, .045], [-.07, .055]]);
      m.add(mesh(extrude(sh, .035, .014).rotateY(-Math.PI / 2).scale(1, 1, s), shell), mesh(new THREE.ShapeGeometry(sh).rotateY(-Math.PI / 2).scale(1, 1, s), M.mirror, -.052, 0, 0));
    }
    m.scale.setScalar(.78); m.position.set(.60, .872, s * .81); g.add(m);
    g.add(mesh(tube([[.61, .80, s * .725], [.615, .83, s * .745], [.605, .85, s * .765]], .010), c.mirror === 'redondo' ? M.chrome : M.mirrorShell));
  }
  return g;
}

// ---- Interior -------------------------------------------------------------------
export function seats(M) {
  const g = group();
  const loft = (st, w0, w1) => { // seções [x, y, espessura, largura]
    const rows = st.map(([x, y, tx, ty, w]) => Array.from({ length: 28 }, (_, j) => { const a = j / 28 * TAU, c = Math.cos(a), s = Math.sin(a), e = .45; const u = Math.sign(c) * Math.abs(c) ** e, v = Math.sign(s) * Math.abs(s) ** (e + .25); return [x + tx * v, y + ty * v, u * w]; }));
    return mesh(grid(rows, { closeRow: true }), M.seat);
  };
  for (const z of [-.33, .33]) {
    const s = group();
    const N = 26, back = [], base = [];
    const bw = curve([[0, .19], [.3, .225], [.62, .2], [.72, .135], [.9, .13], [1, .09]]), bt = curve([[0, .06], [.15, .07], [.7, .055], [.92, .045], [1, .004]]);
    for (let i = 0; i <= N; i++) { const t = i / N; back.push([-.30 - .2 * t - .04 * t * t, .42 + .66 * t, bt(t) * .95, bt(t) * .3, bw(t)]); }
    const kt = curve([[0, .004], [.08, .055], [.6, .07], [.95, .06], [1, .004]]);
    for (let i = 0; i <= N; i++) { const t = i / N; base.push([.24 - .56 * t, .47 - .055 * t, -kt(t) * .1, kt(t), .225 - .03 * t]); }
    s.add(loft(back), loft(base), mesh(new THREE.BoxGeometry(.4, .1, .3), M.black, -.03, .35, 0));
    // Gomos centrais
    for (let i = 0; i < 6; i++) { const t = .16 + i * .09; s.add(mesh(tube([[-.232 - .2 * t - .04 * t * t, .44 + .66 * t, -.115], [-.226 - .2 * t - .04 * t * t, .44 + .66 * t, 0], [-.232 - .2 * t - .04 * t * t, .44 + .66 * t, .115]], .006), M.seatSeam)); }
    for (let i = 0; i < 5; i++) { const t = .12 + i * .15; s.add(mesh(tube([[.24 - .56 * t, .54 - .055 * t, -.13], [.24 - .56 * t, .542 - .055 * t, .13]], .006), M.seatSeam)); }
    s.position.z = z; g.add(s);
  }
  return g;
}

export function dash(M, c) {
  const g = group(), W = .625, rows = [];
  for (let i = 0; i <= 40; i++) { // cobertura preta do painel
    const z = -W + 2 * W * i / 40, b = 1 - (z / .66) ** 2, k = Math.abs(z) > .58 ? (Math.abs(z) - .58) * .5 : 0;
    rows.push([[.64 + .145 * b, .828 + .02 * b, z], [.56 + .06 * b, .835 + .01 * b, z], [.45, .825 - k, z], [.415, .81 - k, z], [.405, .785 - k, z], [.42, .772, z], [.455, .768, z], [.475, .63, z], [.50, .62, z], [.62, .62, z]]);
  }
  g.add(mesh(grid(rows), M.trim));
  // Painel de instrumentos: chapa com o desdobro central dos relógios pequenos
  const s = new THREE.Shape();
  s.moveTo(-.52, .055); s.quadraticCurveTo(-.585, 0, -.52, -.06); s.lineTo(-.25, -.07); s.lineTo(-.2, -.175); s.quadraticCurveTo(-.19, -.19, -.17, -.19); s.lineTo(.03, -.19); s.quadraticCurveTo(.05, -.19, .055, -.17); s.lineTo(.09, .03); s.quadraticCurveTo(.09, .06, .06, .06); s.closePath();
  const p = group(mesh(extrude(s, .008, .003), M.panel));
  const dial = (x, y, r, key) => { p.add(mesh(new THREE.CircleGeometry(r, 40), M.dials[key], x, y, .0125), ring(r, r * .07 + .0015, .012, c.dial === 'preto' ? M.black : M.chrome).translateX(x).translateY(y)); };
  dial(-.015, -.012, .052, 'speed'); dial(-.225, .02, .026, 'fuel'); dial(-.135, .024, .026, 'amp');
  dial(-.145, -.15, .024, 'oil'); dial(-.075, -.15, .024, 'temp'); dial(-.005, -.15, .024, 'volt');
  for (let i = 0; i < 4; i++) p.add(mesh(new THREE.BoxGeometry(.012, .026, .014), M.black, -.155 + i * .019, -.045, .016));
  p.add(mesh(new THREE.CylinderGeometry(.011, .011, .012, 16).rotateX(Math.PI / 2), M.chrome, -.40, -.03, .014));
  p.rotation.set(0, -Math.PI / 2, 0); p.position.set(.443, .705, -.02); p.rotation.order = 'YXZ'; p.rotation.x = -.12; g.add(p);
  // Porta-luvas aberto
  g.add(mesh(new THREE.BoxGeometry(.02, .06, .24), M.black, .452, .715, .32));
  // Volante
  const v = group();
  v.add(ring(.165, .0135, 0, M.grip), mesh(new THREE.CylinderGeometry(.05, .05, .012, 32).rotateX(Math.PI / 2), M.spoke, 0, 0, -.018), mesh(new THREE.CylinderGeometry(.024, .026, .02, 24).rotateX(Math.PI / 2), M.horn, 0, 0, -.006));
  const deep = c.steering === 'madeira';
  for (const a of deep ? [0, Math.PI, -Math.PI / 2] : [Math.PI / 6, Math.PI * 5 / 6, -Math.PI / 2]) {
    const sh = shapeOf([[.03, -.017], [.155, -.013], [.155, .013], [.03, .017]]);
    if (deep) for (const r of [.075, .1, .125]) { const h = new THREE.Path(); h.absarc(r, 0, .006, 0, TAU); sh.holes.push(h); }
    const m = mesh(extrude(sh, .004, .001), M.spoke, 0, 0, -.014); m.rotation.z = a; v.add(m);
  }
  v.position.set(.235, .77, -.33); v.rotation.order = 'YXZ'; v.rotation.y = -Math.PI / 2; v.rotation.x = -.42; g.add(v);
  g.add(mesh(tube([[.24, .765, -.33], [.46, .66, -.33]], .022), M.black));
  // Câmbio e freio de mão
  g.add(mesh(tube([[.16, .40, 0], [.15, .52, 0], [.12, .60, 0]], .008), M.chrome), mesh(new THREE.ConeGeometry(.045, .1, 20), M.black, .155, .45, 0), mesh(new THREE.SphereGeometry(.022, 20, 14), M.knob, .12, .615, 0), mesh(tube([[-.02, .42, .02], [-.2, .47, .02]], .011), M.black));
  // Pedais
  for (const z of [-.42, -.34, -.24]) g.add(mesh(new THREE.BoxGeometry(.01, .06, .045), M.steelDark, .68, .40, z));
  return g;
}

// ---- Capota e acessórios ----------------------------------------------------------
export function roof(M, c) {
  const g = group(); if (c.roof === 'sem') return g;
  const U = 32, row = f => Array.from({ length: U + 1 }, (_, j) => f(j / U * 2 - 1));
  const side = (hw, crown, x, y) => row(u => { const e = Math.abs(u) ** 5; return [x, y + crown * (1 - u * u) - .055 * e, hw * u]; });
  const R = [row(u => { const p = glassPoint(u, 1); return [p[0] + .01, p[1] + .018, p[2] * 1.02]; }), row(u => { const p = glassPoint(u, 1); return [p[0] - .06, p[1] + .034, p[2] * 1.03]; }), side(.62, .045, 0, 1.2), side(.645, .04, -.3, 1.222), side(.66, .035, -.49, 1.236)];
  g.add(mesh(grid(R, { flip: true }), M.canvas));
  for (const s of [0, U]) g.add(mesh(tube(R.map(r => r[s]), .009), M.canvas));
  // Traseira fechada: a lona desce dos dois lados até a borda da cabine, com janela de plástico atrás
  const top = curve([[-1.095, .925], [-1.0, 1.02], [-.86, 1.15], [-.74, 1.228], [-.62, 1.262], [-.46, 1.268]]), N = 60, S = 72, rows = [];
  // Seção da lona: o mesmo desenho do arco, um pouco maior para passar por fora dele (altura e meia largura de 0 a 1)
  const arc = new THREE.CatmullRomCurve3([[1.03, 0], [1.015, .2], [.99, .42], [.965, .64], [.94, .79], [.885, .9], [.78, .955], [.53, .982], [.26, .995], [0, 1]].map(([z, y]) => new THREE.Vector3(z, y, 0)), false, 'centripetal');
  const sec = Array.from({ length: S + 1 }, (_, j) => { const p = arc.getPointAt(1 - Math.abs(1 - 2 * j / S)); return [j > S / 2 ? -p.x : p.x, p.y]; });
  const kAt = z => { z = Math.abs(z) / .722; const i = sec.findIndex(p => p[0] <= z), [a, b] = [sec[i - 1], sec[i]]; return a[1] + (b[1] - a[1]) * (a[0] - z) / (a[0] - b[0]); };
  for (let i = 0; i <= N; i++) {
    const x = -.46 - .635 * i / N, y0 = deckY(x, .69) + .014, h = top(x) - y0;
    rows.push(sec.map(([z, k]) => [x, y0 + h * k, .722 * z]));
  }
  const pane = roundPoly([[-1.035, -.50], [-.79, -.45], [-.79, .45], [-1.035, .50]], .05), high = x => deckY(x, .69) + (top(x) - deckY(x, .69)) * .55;
  const [win, cloth] = split(grid(rows, { flip: true }), (x, y, z) => y > high(x) ? pane(x, z) : -1);
  const w = mesh(win, M.vinyl); w.castShadow = false; w.name = 'Janela traseira'; g.add(mesh(cloth, M.canvas), w);
  const seam = roundPolyPath([[-1.035, -.50], [-.79, -.45], [-.79, .45], [-1.035, .50]], .05).map(([x, z]) => { const y0 = deckY(x, .69) + .014; return [x, y0 + (top(x) - y0) * kAt(z) + .001, z]; });
  g.add(mesh(tube(seam, .005, { closed: true, seg: 160 }), M.canvas));
  g.add(mesh(tube(rows[N].filter((_, j) => j % 3 === 0), .008), M.canvas));
  for (const j of [0, S]) g.add(mesh(tube(rows.filter((_, i) => i % 6 === 0).map(r => r[j]), .008), M.canvas));
  return g;
}
/** Ponteiras dos dois escapamentos, saindo pelos sulcos da fibra. */
export function exhaust(M, c) {
  const r = { fina: .023, media: .034, grossa: .047 }[c.pipe], m = { aco: M.steelDark, preto: M.black, cromado: M.chrome }[c.pipeFinish], g = group();
  for (const s of [1, -1]) { const e = mesh(lathe([[r - .004, 0], [r - .004, .196], [r - .002, .2], [r, .197], [r, 0]]), m, -1.755, .378 - Math.max(0, r - .034) * .4, s * EXH.z); e.rotation.y = -Math.PI / 2; g.add(e, mesh(new THREE.CircleGeometry(r - .003, 24).rotateY(-Math.PI / 2), M.under, -1.80, e.position.y, s * EXH.z)); }
  return g;
}

/** Suporte de bicicleta apoiado no quadro do para-brisa e no santantônio, com a bicicleta opcional. */
export function rack(M, c) {
  const g = group(); if (c.rack === 'sem') return g;
  const Y = 1.318, bar = (pts, r, m, more) => mesh(tube(pts, r, more), m), box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);
  const R = .37, hubR = [-.80, Y + .006 + R, 0], hubF = [.32, Y + .006 + R, 0], bb = [-.36, Y + .006 + R - .05, 0];
  // Trilho em U, com pés nos dois apoios
  g.add(box(1.42, .008, .062, M.black, -.25, Y, 0)); for (const s of [1, -1]) g.add(box(1.42, .026, .006, M.black, -.25, Y + .012, s * .031));
  for (const [x, y0] of [[.30, 1.222], [-.575, 1.238]]) { g.add(box(.07, Y - y0, .05, M.black, x, (Y + y0) / 2, 0), box(.09, .014, .16, M.rubber, x, y0 + .006, 0)); for (const s of [1, -1]) g.add(mesh(new THREE.CylinderGeometry(.009, .009, .018, 6), M.chrome, x, y0 + .02, s * .06)); }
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
export function extras(M, c) {
  const g = group();
  const lamp = (r, x, y, z) => { const l = group(mesh(lathe([[0, -.06], [r * .7, -.05], [r, -.01], [r * 1.05, .004], [r * .95, .01]]), M.black), mesh(lathe([[r * .95, .004], [r * .6, .012], [0, .015]]), M.lampFog)); l.position.set(x, y, z); l.rotation.y = Math.PI / 2; return l; };
  if (c.aux === 'milha') for (const s of [1, -1]) { g.add(lamp(.075, 2.06, .565, s * .22), mesh(tube([[2.03, .47, s * .22], [2.03, .52, s * .22]], .009), M.black)); }
  if (c.aux === 'santo') { const y = c.roof === 'sem' ? 1.31 : 1.335; for (const z of [-.39, -.13, .13, .39]) g.add(lamp(.075, -.5, y, z), mesh(tube([[-.54, y - .1, z], [-.54, y - .05, z]], .009), M.black)); }
  if (c.aux === 'barra') { const y = c.roof === 'sem' ? 1.262 : 1.288; g.add(mesh(new THREE.BoxGeometry(.06, .05, .9), M.black, -.52, y, 0), mesh(new THREE.BoxGeometry(.006, .036, .87), M.lampWhite, -.488, y, 0)); }
  if (c.stripe !== 'sem') {
    const strip = (z0, z1) => { for (const [a, b] of [[2.0, .80], [-1.085, -1.9]]) { const rows = []; for (let i = 0; i <= 90; i++) { const x = a + (b - a) * i / 90; rows.push(Array.from({ length: 7 }, (_, j) => { const z = z0 + (z1 - z0) * j / 6; return [x, deckY(x, z) + .0022, z]; })); } g.add(mesh(grid(rows, { flip: false }), M.stripe)); } };
    if (c.stripe === 'dupla') { strip(-.17, -.04); strip(.04, .17); }
    if (c.stripe === 'central') strip(-.14, .14);
    if (c.stripe === 'lateral') for (const s of [1, -1]) {
      for (const [y0, y1] of [[.425, .455], [.40, .412]]) { const [h, p] = [...contour(y0, .003, o => o.x > -.68 && o.x < .72), 0]; const q = contour(y1, .003, () => false)[1]; g.add(mesh(grid(h.map(o => [p(o, s), q(o, s)]), { flip: s > 0 }), M.stripe)); }
    }
  }
  return g;
}
