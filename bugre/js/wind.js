// Túnel de vento: transforma o carro montado em cubos, pede o escoamento ao Worker e desenha os fios de fumaça.
import * as THREE from 'three';

/** Malha do túnel, em metros; a primeira e a última camada de cada eixo são a borda. */
export function tunnel(h) { const dims = [Math.round(8.1 / h) + 2, Math.round(2.9 / h) + 2, Math.round(4.2 / h) + 2]; return { h, dims, origin: [-4.6 - h, -h, -dims[2] * h / 2] }; }

/** Marca os cubos tocados por qualquer peça do carro, do jeito que ele está montado. */
export function voxels(car, { h, dims: [nx, ny, nz], origin: [ox, oy, oz] }) {
  const mask = new Uint8Array(nx * ny * nz), M = new THREE.Matrix4(), I = new THREE.Matrix4(), P = new Float64Array(9); car.updateMatrixWorld(true);
  const mark = (x, y, z) => { const i = Math.floor((x - ox) / h), j = Math.floor((y - oy) / h), k = Math.floor((z - oz) / h); if (i > 0 && j > 0 && k > 0 && i < nx - 1 && j < ny - 1 && k < nz - 1) mask[i + nx * (j + ny * k)] = 1; };
  const inner = new Set(); car.traverse(o => {
    if (o.userData.inner || inner.has(o.parent)) return inner.add(o); if (!o.isMesh) return; // a mecânica que só aparece com a carroceria transparente não muda o vento
    const a = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : a.count;
    for (let c = 0; c < (o.isInstancedMesh ? o.count : 1); c++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(c, I); M.multiply(I); } const e = M.elements;
      for (let t = 0; t < n; t += 3) {
        for (let q = 0; q < 3; q++) { const s = ix ? ix.getX(t + q) : t + q, x = a.getX(s), y = a.getY(s), z = a.getZ(s); P[q * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[q * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[q * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
        const long = Math.max(Math.hypot(P[3] - P[0], P[4] - P[1], P[5] - P[2]), Math.hypot(P[6] - P[0], P[7] - P[1], P[8] - P[2]), Math.hypot(P[6] - P[3], P[7] - P[4], P[8] - P[5])), m = Math.max(1, Math.ceil(long / h * 2.5));
        for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const A = i / m, B = j / m, C = 1 - A - B; mark(C * P[0] + A * P[3] + B * P[6], C * P[1] + A * P[4] + B * P[7], C * P[2] + A * P[5] + B * P[8]); }
      }
    }
  });
  return mask;
}

/** Velocidade do ar num ponto, interpolada entre os cubos. */
export function sampler({ mean, solid }, { h, dims: [nx, ny, nz], origin: [ox, oy, oz] }) {
  return (x, y, z, out) => {
    const a = Math.min(nx - 2.001, Math.max(1, (x - ox) / h - .5)), b = Math.min(ny - 2.001, Math.max(1, (y - oy) / h - .5)), c = Math.min(nz - 2.001, Math.max(1, (z - oz) / h - .5)), i = a | 0, j = b | 0, k = c | 0, f = a - i, g = b - j, e = c - k;
    out[0] = out[1] = out[2] = 0;
    for (let q = 0; q < 8; q++) { const w = (q & 1 ? f : 1 - f) * (q & 2 ? g : 1 - g) * (q & 4 ? e : 1 - e), id = 3 * (i + (q & 1) + nx * (j + (q >> 1 & 1) + ny * (k + (q >> 2)))); out[0] += w * mean[id]; out[1] += w * mean[id + 1]; out[2] += w * mean[id + 2]; }
    return !solid[Math.floor((x - ox) / h) + nx * (Math.floor((y - oy) / h) + ny * Math.floor((z - oz) / h))];
  };
}

const X0 = -4.3, X1 = 3.2;
/** Caminho do ar a partir de um ponto: posições, tempo desde o início e velocidade em relação ao vento. */
export function trace(air, start, dir = 1, reach = 11, ds = .035) {
  const v = [0, 0, 0], q = [0, 0, 0], p = [...start], pts = []; let t = 0;
  for (let d = 0; d < reach; d += ds) {
    if (!air(...p, v)) break; const s = Math.hypot(...v); if (s < .025 || p[0] < X0 || p[0] > X1 + .01 || p[1] < .01) break;
    pts.push([p[0], p[1], p[2], t, s]); const e = dir * ds / s / 2; if (!air(p[0] + v[0] * e, p[1] + v[1] * e, p[2] + v[2] * e, q)) break;
    const m = Math.hypot(...q); if (m < .025) break; for (let i = 0; i < 3; i++) p[i] += dir * ds * q[i] / m; t += dir * ds / m;
  }
  for (let r = 0; r < 4; r++) for (let i = 1; i < pts.length - 1; i++) for (const c of [0, 1, 2, 4]) pts[i][c] = (pts[i - 1][c] + 2 * pts[i][c] + pts[i + 1][c]) / 4; // tira o degrau dos cubos
  return pts;
}
/** Fios que entram pela frente, mais os que giram na cabine e atrás do carro. */
export function smoke(air) {
  const lines = []; let r = 7; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647;
  for (const y of [.07, .2, .34, .48, .62, .76, .9, 1.04, 1.2, 1.4, 1.65, 1.95]) for (let z = -1.05; z < 1.06; z += .175) lines.push(trace(air, [X1, y + (rnd() - .5) * .05, z + (rnd() - .5) * .06]));
  for (const [n, [a, b], [c, d], w] of [[26, [-2.9, -1.95], [.15, .95], .75], [22, [-.95, .25], [.75, 1.25], .55]]) for (let i = 0; i < n; i++) {
    const s = [a + (b - a) * rnd(), c + (d - c) * rnd(), (rnd() * 2 - 1) * w]; lines.push([...trace(air, s, -1, 1.1).slice(1).reverse(), ...trace(air, s, 1, 1.6)]);
  }
  return lines.filter(l => l.length > 12);
}

function ribbons(lines) {
  const n = lines.reduce((s, l) => s + l.length, 0), pos = new Float32Array(n * 6), dir = new Float32Array(n * 6), info = new Float32Array(n * 8), index = []; let o = 0;
  lines.forEach((l, c) => l.forEach((p, i) => {
    const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)], end = Math.min(1, i / 9, (l.length - 1 - i) / 9);
    for (const side of [0, 1]) { const q = o * 2 + side; for (let k = 0; k < 3; k++) { pos[q * 3 + k] = p[k]; dir[q * 3 + k] = b[k] - a[k]; } info.set([p[3] + c * .618, p[4], side * 2 - 1, end], q * 4); }
    if (i) index.push(o * 2 - 2, o * 2 - 1, o * 2, o * 2, o * 2 - 1, o * 2 + 1); o++;
  }));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('dir', new THREE.BufferAttribute(dir, 3)); g.setAttribute('info', new THREE.BufferAttribute(info, 4)); g.setIndex(index); return g;
}
const material = () => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { time: { value: 0 }, tail: { value: 3 }, fade: { value: 1 }, night: { value: 0 }, px: { value: .001 } },
  vertexShader: `attribute vec3 dir;attribute vec4 info;varying vec4 f;uniform float px;
    void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec2 d=(modelViewMatrix*vec4(dir,0.)).xy;d=length(d)>1e-5?normalize(d):vec2(1.,0.);p.xy+=vec2(-d.y,d.x)*info.z*max(.0065,-p.z*px);f=info;gl_Position=projectionMatrix*p;}`,
  // f: tempo do ar naquele ponto, velocidade relativa, lado da fita e sumiço nas pontas
  fragmentShader: `varying vec4 f;uniform float time,tail,fade,night;
    void main(){float g=fract((f.x-time)/1.1),s=clamp(f.y/1.35,0.,1.);
    vec3 c=mix(vec3(.10,.22,.66),vec3(.02,.52,.55),smoothstep(.1,.5,s));c=mix(c,vec3(.90,.50,.02),smoothstep(.5,.78,s));c=mix(c,vec3(.80,.10,.07),smoothstep(.78,1.,s));
    float a=.11+.89*pow(g,tail)*(1.-smoothstep(.96,1.,g));gl_FragColor=vec4(mix(c,vec3(1.),night*.35),a*f.w*fade*(1.-smoothstep(.5,1.,abs(f.z))));}`,
});

export class Wind {
  constructor(car) { this.car = car; this.on = false; this.speed = 80; this.scene = new THREE.Scene(); this.grid = tunnel(.1); }
  get shown() { return this.on && !!this.mesh; }
  /** Peças e alturas que mudam o caminho do ar; cor não entra. */
  shape(c) { return Object.entries(this.car.slots).filter(([n]) => n !== 'chassis' && n !== 'axles').map(([, s]) => s.key).join() + [c.dropF, c.dropR, c.pokeF, c.pokeR, this.car.lid > 0, this.car.bonnet > 0].join('/'); }
  /** Recalcula se o carro mudou de forma. say recebe a porcentagem, 1 quando termina e null se falhar. */
  update(c) {
    if (!this.on) return; const say = k => this.say?.(k), key = this.shape(c); if (key === this.key) { if (!this.worker && this.mesh) say(1); return; } this.stop(); this.key = key; this.busy = true; say(0); if (this.mesh) this.mesh.material.uniforms.fade.value = .2;
    this.wait = setTimeout(() => {
      const fail = e => { console.error(e); this.stop(); this.key = null; say(null); };
      try {
        const w = this.worker = new Worker(new URL('./flow.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' }), mask = voxels(this.car, this.grid); w.onerror = fail;
        w.onmessage = ({ data }) => { if (data.progress) return say(Math.min(.99, data.progress)); this.busy = false; this.stop(); this.draw(smoke(sampler(data, this.grid))); say(1); };
        w.postMessage({ mask, dims: this.grid.dims }, [mask.buffer]);
      } catch (e) { fail(e); }
    }, 250);
  }
  /** Interrompe o cálculo; se ele não terminou, o próximo pedido começa de novo. */
  stop() { if (this.busy) this.key = null; this.busy = false; clearTimeout(this.wait); this.worker?.terminate(); this.worker = null; }
  draw(lines) { const g = ribbons(lines); if (this.mesh) { this.mesh.geometry.dispose(); this.mesh.geometry = g; } else { this.mesh = new THREE.Mesh(g, material()); this.mesh.frustumCulled = false; this.scene.add(this.mesh); } this.mesh.material.uniforms.fade.value = 1; }
  /** Anda com a fumaça, em câmera lenta: 15 vezes mais devagar que o vento escolhido. */
  step(t) { const u = this.mesh.material.uniforms, dt = Math.min(.1, (t - (this.last ?? t)) / 1000); this.last = t; u.time.value = (u.time.value + dt * this.speed / 3.6 / 15) % 1100; u.tail.value = 6.5 - 5 * Math.min(1, this.speed / 140); }
  /** Desenha os fios sobre a imagem pronta; antes refaz só a profundidade do carro, para ele esconder o que passa atrás. */
  render(r, stage, camera, floor, night) {
    const hide = []; stage.traverse(o => { if (o.isMesh && o.visible && (floor.includes(o) || o.material.transparent)) { hide.push(o); o.visible = false; } });
    const back = stage.background, clear = r.autoClear; this.depth ??= new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
    stage.background = null; stage.overrideMaterial = this.depth; r.autoClear = false; r.clearDepth(); r.render(stage, camera);
    stage.background = back; stage.overrideMaterial = null; for (const o of hide) o.visible = true;
    const u = this.mesh.material.uniforms; u.night.value = night ? 1 : 0; u.px.value = Math.tan(camera.fov * Math.PI / 360) * 2 / r.domElement.height * .9 * Math.max(1, r.domElement.height / 1100); r.render(this.scene, camera); r.autoClear = clear;
  }
}
