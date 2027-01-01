// Ferramentas de geometria usadas por todas as peças.
// Eixos: X para a frente, Y para cima, Z para a direita do carro. Unidade: metro.
import * as THREE from 'three';

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Curva monótona (PCHIP) por pontos [x, y] em ordem crescente de x. */
export function curve(pts) {
  const n = pts.length, h = [], d = [], m = [];
  for (let i = 0; i < n - 1; i++) { h[i] = pts[i + 1][0] - pts[i][0]; d[i] = (pts[i + 1][1] - pts[i][1]) / h[i]; }
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return x => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const t = (x - pts[i][0]) / h[i], t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h[i] * m[i]
      + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h[i] * m[i + 1];
  };
}

/** Distância com sinal a um polígono convexo de cantos arredondados (positivo dentro). */
export function roundPoly(pts, r) {
  let area = 0;
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const s = Math.sign(area);
  const edges = pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [p, -(q[1] - p[1]) / l * s, (q[0] - p[0]) / l * s];
  });
  return (x, z) => {
    const ds = edges.map(([p, nx, nz]) => (x - p[0]) * nx + (z - p[1]) * nz).sort((a, b) => a - b);
    const [a, b] = ds;
    return a < r && b < r ? r - Math.hypot(r - a, r - b) : a;
  };
}

/** Pontos [x, z] do contorno de roundPoly, no sentido dado. */
export function roundPolyPath(pts, r, seg = 8) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = new THREE.Vector2(...pts[i]);
    const a = new THREE.Vector2(...pts[(i + n - 1) % n]).sub(p).normalize();
    const b = new THREE.Vector2(...pts[(i + 1) % n]).sub(p).normalize();
    const half = Math.acos(clamp(a.dot(b), -1, 1)) / 2, t = r / Math.tan(half);
    const s = p.clone().addScaledVector(a, t), e = p.clone().addScaledVector(b, t);
    for (let k = 0; k <= seg; k++) {
      const u = k / seg;
      out.push([(1 - u) ** 2 * s.x + 2 * u * (1 - u) * p.x + u * u * e.x, (1 - u) ** 2 * s.y + 2 * u * (1 - u) * p.y + u * u * e.y]);
    }
  }
  return out;
}

export function geometry(pos, idx, nor, uv) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); else g.computeVertexNormals();
  return g;
}

/** Corta a malha na superfície fn = 0, com borda lisa. Devolve [dentro, fora]. */
export function split(geo, fn) {
  const P = geo.attributes.position.array, N = geo.attributes.normal.array, I = geo.index.array;
  const val = new Float32Array(P.length / 3);
  for (let i = 0; i < val.length; i++) val[i] = fn(P[3 * i], P[3 * i + 1], P[3 * i + 2]) || 1e-9;
  return [1, -1].map(sign => {
    const pos = [], nor = [], idx = [], map = new Map();
    const vert = i => {
      if (!map.has(i)) { map.set(i, pos.length / 3); for (let k = 0; k < 3; k++) { pos.push(P[3 * i + k]); nor.push(N[3 * i + k]); } }
      return map.get(i);
    };
    const cut = (a, b) => {
      const key = a < b ? a + '_' + b : b + '_' + a;
      if (!map.has(key)) {
        const t = val[a] / (val[a] - val[b]); map.set(key, pos.length / 3);
        for (let k = 0; k < 3; k++) { pos.push(P[3 * a + k] + t * (P[3 * b + k] - P[3 * a + k])); nor.push(N[3 * a + k] + t * (N[3 * b + k] - N[3 * a + k])); }
      }
      return map.get(key);
    };
    for (let t = 0; t < I.length; t += 3) {
      const poly = [];
      for (let k = 0; k < 3; k++) {
        const a = I[t + k], b = I[t + (k + 1) % 3];
        if (val[a] * sign > 0) poly.push(vert(a));
        if (val[a] * val[b] < 0) poly.push(cut(a, b));
      }
      for (let k = 2; k < poly.length; k++) idx.push(poly[0], poly[k - 1], poly[k]);
    }
    return geometry(pos, idx, nor);
  });
}

/** Superfície por linhas de pontos; cada linha tem o mesmo número de pontos. */
export function grid(rows, { closeRow = false, flip = false } = {}) {
  const pos = [], idx = [], uv = [], m = rows[0].length;
  rows.forEach((r, i) => r.forEach((p, j) => { pos.push(...p); uv.push(i / (rows.length - 1), j / (m - 1)); }));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < (closeRow ? m : m - 1); j++) {
    const a = i * m + j, b = i * m + (j + 1) % m, c = a + m, d = b + m;
    if (flip) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d);
  }
  return geometry(pos, idx, null, uv);
}

export function tube(points, r, { closed = false, seg, radial = 8 } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed, 'centripetal');
  return new THREE.TubeGeometry(c, seg || Math.max(12, points.length * 4), r, radial, closed);
}

/** Torneado em torno do eixo Z local, a partir de pares [raio, z]. */
export function lathe(pairs, seg = 48) {
  const g = new THREE.LatheGeometry(pairs.map(p => new THREE.Vector2(p[0], p[1])), seg);
  return g.rotateX(Math.PI / 2);
}

/** Refaz o UV em tamanho real, para a trama de couro, lona e carpete sair igual em qualquer peça. */
export function metric(geo, size = .1) {
  if (geo.index === null && !geo.attributes.normal) geo.computeVertexNormals();
  const P = geo.attributes.position, N = geo.attributes.normal, uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) {
    const n = [N.getX(i), N.getY(i), N.getZ(i)].map(Math.abs), p = [P.getX(i), P.getY(i), P.getZ(i)], k = n[1] > n[0] && n[1] > n[2] ? [0, 2] : n[0] > n[2] ? [2, 1] : [0, 1];
    uv[2 * i] = p[k[0]] / size; uv[2 * i + 1] = p[k[1]] / size;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return geo;
}

/** UV pelo comprimento real de cada linha da malha, para o couro acompanhar a forma sem emendas. */
export function unroll(geo, rows, size) {
  const uv = [], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), mid = rows[0].length >> 1; let v = 0;
  rows.forEach((r, i) => { if (i) v += d(r[mid], rows[i - 1][mid]); const at = [0]; for (let j = 1; j < r.length; j++) at.push(at[j - 1] + d(r[j], r[j - 1])); for (const u of at) uv.push((u - at[mid]) / size, v / size); });
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return geo;
}

/** Costura: pontos de linha ao longo de um caminho. */
export function stitches(points, mat, { step = .011, len = .0072, r = .0011, closed = false } = {}) {
  const c = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)), closed, 'centripetal'), n = Math.max(1, Math.round(c.getLength() / step));
  const im = new THREE.InstancedMesh(new THREE.CapsuleGeometry(r, len - 2 * r, 2, 5), mat, n), o = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) { const t = (i + .5) / n; o.position.copy(c.getPointAt(t)); o.quaternion.setFromUnitVectors(up, c.getTangentAt(t)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  im.name = 'Costura'; return im;
}

/** Junta as peças opacas de mesmo material numa malha só: a placa de vídeo recebe dezenas de pedidos em vez de centenas. */
export function compact(g) {
  g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), sets = new Map();
  g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && !o.material.transparent) { const k = o.material.uuid + o.castShadow; sets.has(k) ? sets.get(k).push(o) : sets.set(k, [o]); } });
  for (const list of sets.values()) {
    if (list.length < 2) continue;
    let n = 0, t = 0; for (const { geometry: q } of list) { n += q.attributes.position.count; t += q.index ? q.index.count : q.attributes.position.count; }
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = new Uint32Array(t); let v = 0, k = 0;
    for (const o of list) {
      const q = o.geometry.clone(), m = inv.clone().multiply(o.matrixWorld), c = q.attributes.position.count, len = q.index ? q.index.count : c, flip = m.determinant() < 0;
      for (let i = 0; i < len; i++) { const j = flip ? i - i % 3 + 2 - i % 3 : i; idx[k + i] = v + (q.index ? q.index.getX(j) : j); }
      q.applyMatrix4(m); pos.set(q.attributes.position.array, v * 3); nor.set(q.attributes.normal.array, v * 3); if (q.attributes.uv) uv.set(q.attributes.uv.array, v * 2);
      v += c; k += len; o.removeFromParent();
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(new THREE.BufferAttribute(idx, 1));
    const one = mesh(geo, list[0].material); one.castShadow = list[0].castShadow; one.name = 'Conjunto'; g.add(one);
  }
  for (const o of [...g.children]) if (o.isGroup && !o.children.length && !o.name) o.removeFromParent(); // grupos que ficaram vazios
  return g;
}

export function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
}
export const group = (...c) => { const g = new THREE.Group(); if (c.length) g.add(...c); return g; };
