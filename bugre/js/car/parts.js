// Peças trocáveis. Cada função devolve um THREE.Group pronto para montar no carro.
import * as THREE from 'three';
import { HEAD, WHEEL, contour, deckY, edge, glassPoint, onNose } from './body.js';
import { curve, grid, group, lathe, mesh, tube } from './geom.js';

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
  return mesh(lathe([[RIM + .004, -.185], [RIM + .012, -.18], [RIM - .012, -.165], [RIM - .03, -.1], [RIM - .03, dish - .012], [RIM - .022, dish], [RIM - .018, -.022], [RIM - .008, -.014], [RIM - .006, -.003], [RIM + .006, .002], [RIM + .012, -.004]], 64), mat);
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
};
export function wheel(M, style, tyre) {
  const k = tyre === 'cidade' ? 0 : .006, R = WHEEL.r, g = group();
  const T = [[RIM, -.19], [RIM + .03, -.2], [R - .045, -.2], [R - .012, -.192], [R, -.172], [R, -.022], [R - .012, -.004], [R - .045, .008], [RIM + .03, .008], [RIM + .004, -.004]];
  g.add(mesh(lathe(T, 72), M.tyre));
  if (tyre === 'branca') g.add(mesh(lathe([[RIM + .022, .0062], [RIM + .026, .0102], [RIM + .058, .0102], [RIM + .062, .008]], 72), M.whitewall));
  if (tyre === 'cidade') for (const z of [-.055, -.097, -.14]) g.add(ring(R - .0015, .0032, z, M.black));
  else { // blocos de borracha
    const geo = new THREE.BoxGeometry(.03, .016 + k, .046), n = 34, im = new THREE.InstancedMesh(geo, M.tyre, n * 4), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) {
      const a = (i + (j % 2) * .5) / n * TAU; o.position.set(...polar(R + .003, a), -.022 - j * .05); o.rotation.set(0, 0, a - Math.PI / 2); o.updateMatrix(); im.setMatrixAt(i * 4 + j, o.matrix);
    }
    im.castShadow = true; if (tyre === 'terra') g.add(im);
  }
  g.add(...RIMS[style](M), mesh(new THREE.CylinderGeometry(.135, .135, .05, 40).rotateX(Math.PI / 2), M.under, 0, 0, -.14));
  return g;
}
export function wheels(M, c) {
  const g = group();
  for (const x of [WHEEL.front, WHEEL.rear]) for (const s of [1, -1]) {
    const w = wheel(M, c.wheel, c.tyre); w.position.set(x, WHEEL.y, s * (x > 0 ? WHEEL.z : WHEEL.z + .008)); if (s < 0) w.rotation.y = Math.PI; g.add(w);
  }
  return g;
}

// ---- Faróis (luz para +Z) --------------------------------------------------
export function headlight(M, style) {
  const g = group(mesh(lathe([[.088, -.06], [.101, -.05], [.104, -.004], [.1, .008], [.09, .010], [.086, 0]]), style === 'led' ? M.steelDark : M.chrome));
  const dome = (m, h = .02) => { const d = mesh(lathe([[.088, 0], [.075, h * .5], [.045, h * .85], [0, h]]), m); d.castShadow = false; return d; };
  const bowl = m => mesh(lathe([[.088, 0], [.07, -.025], [.035, -.045], [0, -.05]]), m);
  if (style === 'led') g.add(bowl(M.smoke), ring(.07, .0065, .002, M.lampWarm), mesh(new THREE.SphereGeometry(.03, 20, 14), M.lampWhite, 0, -.004, -.03), ...[-.04, .04].map(x => mesh(new THREE.BoxGeometry(.022, .03, .01), M.chrome, x, .004, -.018)), dome(M.lensSmoke));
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
export function taillights(M, c) {
  const g = group();
  for (const s of [1, -1]) for (const [z, inner] of [[.43, true], [.585, false]]) {
    const t = taillight(M, c.tail, inner); t.position.set(inner ? -1.915 : -1.902, .695, s * z); t.rotation.y = -Math.PI / 2 - s * (inner ? .02 : .1); g.add(t);
  }
  return g;
}

// ---- Para-choques -----------------------------------------------------------
export function bumpers(M, c) {
  const g = group();
  const run = h => (h[0].x > 0 ? [h.slice().reverse(), h] : [h, h.slice().reverse()]); // de ponta a ponta, passando pelo centro
  const band = (y, f, taper) => {
    const [half, p] = contour(y, 0, f), [r, l] = run(half), pts = [...r.map(o => [o, 1]), ...l.map(o => [o, -1])].filter((q, i, a) => !i || q[0] !== a[i - 1][0] || Math.abs(q[0].z) > 1e-6);
    const prof = [[-.02, -.036], [.012, -.036], [.03, -.024], [.034, -.004], [.026, .003], [.034, .010], [.03, .028], [.012, .038], [-.02, .038]];
    return pts.map(([o, s], i) => { const a = p(o, s), e = taper ? Math.min(1, .55 + .45 * Math.min(i, pts.length - 1 - i) / 3) : 1; return prof.map(([d, h]) => [a[0] + o.nx * d * e, y + h * e, a[2] + s * o.nz * d * e]); });
  };
  const front = o => o.x > 1.49, rear = o => o.x < -1.47;
  if (c.bumper === 'tubular') {
    for (const [f, ys] of [[front, [.43, .3]], [rear, [.54, .42]]]) for (const y of ys) {
      const [half, p] = contour(ys[0], .07, o => f(o) && Math.abs(o.z) < .7), [r, l] = run(half), a = r.map(o => p(o, 1)), b = l.map(o => p(o, -1));
      g.add(mesh(tube([...a, ...b.slice(1)].map(q => [q[0], y, q[2]]), .021, { seg: 120, radial: 14 }), M.bumper));
    }
    for (const [x, y0, y1] of [[2.05, .3, .43], [-1.95, .42, .54]]) for (const z of [-.3, .3]) { const dx = x > 0 ? -.005 : -.045; g.add(mesh(tube([[x + dx, y0, z], [x + dx, y1, z]], .016), M.bumper)); g.add(mesh(new THREE.BoxGeometry(.12, .03, .03), M.bumper, x + (x > 0 ? -.07 : .02), y1, z)); }
  } else {
    for (const [y, f] of [[.435, front], [.54, rear]]) { const r = band(y, f, true); g.add(mesh(grid(r, { flip: y < .5 }), M.bumper)); }
  }
  return g;
}
/** Setas, milhas embutidas e placas: ficam em todos os conjuntos. */
export function frontDetails(M) {
  const g = group();
  for (const s of [1, -1]) {
    const put = (geo, mat, z, off) => { const { pos, turn } = onNose(.35, s * z, off), m = mesh(geo, mat, ...pos); m.rotation.y = turn; g.add(m); };
    put(new THREE.BoxGeometry(.014, .03, .10), M.lampAmber, .56, .003);
    put(new THREE.BoxGeometry(.03, .064, .15), M.black, .31, -.004);
    put(new THREE.BoxGeometry(.012, .046, .13), M.lampFog, .31, .008);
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
    if (c.mirror === 'redondo') {
      m.add(mesh(new THREE.SphereGeometry(.062, 28, 18, 0, TAU, 0, Math.PI / 2).rotateZ(-Math.PI / 2).scale(.8, 1, 1), M.chrome), mesh(new THREE.CircleGeometry(.058, 32).rotateY(-Math.PI / 2), M.mirror, -.001, 0, 0));
    } else {
      const sh = shapeOf([[-.085, -.05], [.075, -.058], [.085, .045], [-.07, .055]]);
      m.add(mesh(extrude(sh, .035, .014).rotateY(-Math.PI / 2).scale(1, 1, s), M.mirrorShell), mesh(new THREE.ShapeGeometry(sh).rotateY(-Math.PI / 2).scale(1, 1, s), [M.mirror][0], -.052, 0, 0));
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
  const R = [row(u => { const p = glassPoint(u, 1); return [p[0] + .01, p[1] + .018, p[2] * 1.02]; }), row(u => { const p = glassPoint(u, 1); return [p[0] - .06, p[1] + .034, p[2] * 1.03]; }), side(.62, .045, 0, 1.2), side(.645, .04, -.3, 1.222), side(.65, .03, -.48, 1.225), side(.65, .028, -.66, 1.222)];
  if (c.roof === 'completa') R.push(side(.665, .03, -.8, 1.17), side(.68, .025, -.95, 1.045), row(u => [-1.09, deckY(-1.09, .66 * u) + .012, .69 * u]));
  g.add(mesh(grid(R, { flip: true }), M.canvas));
  g.add(mesh(tube(R[R.length - 1], .009), M.canvas));
  for (const s of [0, U]) g.add(mesh(tube(R.slice(0, 6).map(r => r[s]), .009), M.canvas));
  return g;
}
export function extras(M, c) {
  const g = group();
  const lamp = (r, x, y, z) => { const l = group(mesh(lathe([[0, -.06], [r * .7, -.05], [r, -.01], [r * 1.05, .004], [r * .95, .01]]), M.black), mesh(lathe([[r * .95, .004], [r * .6, .012], [0, .015]]), M.lampFog)); l.position.set(x, y, z); l.rotation.y = Math.PI / 2; return l; };
  if (c.aux === 'milha') for (const s of [1, -1]) { g.add(lamp(.075, 2.06, .565, s * .22), mesh(tube([[2.03, .47, s * .22], [2.03, .52, s * .22]], .009), M.black)); }
  if (c.aux === 'santo') { const y = c.roof === 'sem' ? 1.31 : 1.335; for (const z of [-.39, -.13, .13, .39]) g.add(lamp(.075, -.5, y, z), mesh(tube([[-.54, y - .1, z], [-.54, y - .05, z]], .009), M.black)); }
  if (c.aux === 'barra') { const y = c.roof === 'sem' ? 1.262 : 1.288; g.add(mesh(new THREE.BoxGeometry(.06, .05, .9), M.black, -.52, y, 0), mesh(new THREE.BoxGeometry(.006, .036, .87), M.lampWhite, -.488, y, 0)); }
  if (c.rack === 'prancha') {
    const N = 40, w = curve([[0, .01], [.08, .12], [.35, .255], [.6, .26], [.9, .16], [1, .05]]), up = c.roof === 'sem' ? 1.272 : 1.3, rows = [];
    for (let i = 0; i <= N; i++) { const t = i / N, h = w(t), x = .85 - 2.05 * t, y = up + .02 + .10 * Math.max(0, 1 - t * 3.2) ** 2; rows.push(Array.from({ length: 20 }, (_, j) => { const a = j / 20 * TAU; return [x, y + .028 * Math.sin(a), h * Math.cos(a)]; })); }
    g.add(mesh(grid(rows, { closeRow: true }), M.board));
    const line = rows.map(r => [r[5][0], r[5][1] + .001, 0]); g.add(mesh(tube(line, .004), M.boardStripe));
    for (const z of [-.12, .0, .12]) g.add(mesh(shapeFin(), M.boardStripe, -1.02 + Math.abs(z) * .6, up, z));
    for (const x of [.27, -.55]) { const y = x > 0 ? 1.215 : 1.225; g.add(mesh(tube([[x, y, -.42], [x, up - .008, -.36], [x, up - .008, .36], [x, y, .42]], .012), M.black)); }
  }
  if (c.rack === 'estepe') {
    const w = wheel(M, c.wheel, c.tyre); w.rotation.x = -Math.PI / 2; w.position.set(-1.6, deckY(-1.6, 0) + .215, 0); g.add(w);
    for (const z of [-.3, .3]) g.add(mesh(tube([[-1.3, deckY(-1.3, z) + .008, z], [-1.6, deckY(-1.6, z) + .012, z], [-1.86, deckY(-1.86, z) + .008, z]], .011), M.black));
  }
  if (c.antenna === 'sim') g.add(mesh(new THREE.CylinderGeometry(.011, .015, .03, 14), M.black, .79, edge(.79) + .015, .62), mesh(tube([[.79, .85, .62], [.70, 1.2, .64], [.60, 1.55, .655]], .0022), M.steelDark));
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
const shapeFin = () => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-.02, .1, -.09, .12); s.quadraticCurveTo(-.06, .05, -.08, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .006, bevelEnabled: false }); };
