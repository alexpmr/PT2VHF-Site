// Escoamento de ar em volta do carro: ar sem compressão numa malha de cubos (projeção de pressão, velocidades nas faces).
// Roda num Worker para a página não travar. É uma aproximação para visualizar, não uma medição.

/** Fecha os vãos sem saída: todo cubo que o ar de fora não alcança vira sólido. */
export function seal(solid, [nx, ny, nz]) {
  const X = nx, Y = nx * ny, seen = new Uint8Array(solid.length), stack = [];
  const visit = id => { if (!seen[id] && !solid[id]) { seen[id] = 1; stack.push(id); } };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) visit(nx - 2 + X * j + Y * k);
  while (stack.length) { const id = stack.pop(), i = id % X, j = Math.floor(id / X) % ny, k = Math.floor(id / Y); if (i > 1) visit(id - 1); if (i < nx - 2) visit(id + 1); if (j > 1) visit(id - X); if (j < ny - 2) visit(id + X); if (k > 1) visit(id - Y); if (k < nz - 2) visit(id + Y); }
  for (let id = 0; id < solid.length; id++) if (!seen[id]) solid[id] = 1;
  return solid;
}

/**
 * Velocidade média do ar em cada cubo, com o vento entrando pela frente (+x) com velocidade 1.
 * A camada de fora da malha é a borda: entrada na frente, saída livre atrás, chão e paredes que não seguram o ar.
 */
export function solve(mask, dims, { steps = 170, sweeps = 22, dt = 1.5, progress } = {}) {
  const [nx, ny, nz] = dims, X = nx, Y = nx * ny, n = nx * ny * nz, solid = seal(mask.slice(), dims);
  const u = new Float32Array(n), v = new Float32Array(n), w = new Float32Array(n), p = new Float32Array(n), U = new Float32Array(n), V = new Float32Array(n), W = new Float32Array(n);
  // 1 nas faces por onde o ar passa; a saída (i = 0) fica com pressão zero
  const ax = new Float32Array(n), ay = new Float32Array(n), az = new Float32Array(n), inv = new Float32Array(n), cells = [[], []];
  const inner = (i, j, k) => j > 0 && k > 0 && j < ny - 1 && k < nz - 1 && i < nx - 1 && (i === 0 || !solid[i + X * j + Y * k]);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx; i++) {
    const id = i + X * j + Y * k; if (i === nx - 1) { u[id] = U[id] = solid[id - 1] ? 0 : -1; continue; } if (solid[id]) continue;
    if (inner(i - 1, j, k)) { ax[id] = 1; u[id] = -1; } if (inner(i, j - 1, k)) ay[id] = 1; if (inner(i, j, k - 1)) az[id] = 1; cells[(i + j + k) & 1].push(id);
  }
  const lists = cells.map(c => Int32Array.from(c)), all = Int32Array.from([...cells[0], ...cells[1]].sort((a, b) => a - b));
  for (const id of all) { const s = ax[id] + ax[id + 1] + ay[id] + ay[id + X] + az[id] + az[id + Y]; inv[id] = s ? 1 / s : 0; }
  const at = (f, x, y, z, x0, x1, y0, y1, z0, z1) => {
    x = x < x0 ? x0 : x > x1 ? x1 : x; y = y < y0 ? y0 : y > y1 ? y1 : y; z = z < z0 ? z0 : z > z1 ? z1 : z;
    let i = x | 0, j = y | 0, k = z | 0; if (i >= x1) i = x1 - 1; if (j >= y1) j = y1 - 1; if (k >= z1) k = z1 - 1; const a = x - i, b = y - j, c = z - k, q = i + X * j + Y * k, A = 1 - a;
    return (1 - c) * ((1 - b) * (A * f[q] + a * f[q + 1]) + b * (A * f[q + X] + a * f[q + X + 1])) + c * ((1 - b) * (A * f[q + Y] + a * f[q + Y + 1]) + b * (A * f[q + X + Y] + a * f[q + X + Y + 1]));
  };
  const mean = new Float32Array(n * 3), from = Math.floor(steps * .5); let count = 0;
  for (let s = 0; s < steps; s++) {
    // O ar carrega a própria velocidade: cada face busca o valor de onde o ar veio
    for (const id of all) {
      const i = id % X, j = ((id / X) | 0) % ny, k = (id / Y) | 0;
      if (ax[id]) { const a = u[id], b = (v[id] + v[id - 1] + v[id + X] + v[id + X - 1]) / 4, c = (w[id] + w[id - 1] + w[id + Y] + w[id + Y - 1]) / 4; U[id] = at(u, i - dt * a, j - dt * b, k - dt * c, 1, nx - 1, 1, ny - 2, 1, nz - 2); }
      if (ay[id]) { const b = v[id], a = (u[id] + u[id + 1] + u[id - X] + u[id + 1 - X]) / 4, c = (w[id] + w[id - X] + w[id + Y] + w[id + Y - X]) / 4; V[id] = at(v, i - dt * a, j - dt * b, k - dt * c, 1, nx - 1, 1, ny - 1, 1, nz - 2); }
      if (az[id]) { const c = w[id], a = (u[id] + u[id + 1] + u[id - Y] + u[id + 1 - Y]) / 4, b = (v[id] + v[id + X] + v[id - Y] + v[id + X - Y]) / 4; W[id] = at(w, i - dt * a, j - dt * b, k - dt * c, 1, nx - 1, 1, ny - 2, 1, nz - 1); }
    }
    // Pressão que impede o ar de se acumular ou de atravessar o carro
    for (let q = 0; q < sweeps; q++) for (const list of lists) for (let m = 0; m < list.length; m++) {
      const id = list[m], d = U[id + 1] - U[id] + V[id + X] - V[id] + W[id + Y] - W[id];
      p[id] += 1.72 * ((ax[id] * p[id - 1] + ax[id + 1] * p[id + 1] + ay[id] * p[id - X] + ay[id + X] * p[id + X] + az[id] * p[id - Y] + az[id + Y] * p[id + Y] - d) * inv[id] - p[id]);
    }
    for (const id of all) { if (ax[id]) u[id] = U[id] - p[id] + p[id - 1]; if (ay[id]) v[id] = V[id] - p[id] + p[id - X]; if (az[id]) w[id] = W[id] - p[id] + p[id - Y]; }
    if (s >= from) { count++; for (const id of all) { mean[id * 3] += u[id] + u[id + 1]; mean[id * 3 + 1] += v[id] + v[id + X]; mean[id * 3 + 2] += w[id] + w[id + Y]; } }
    if (progress && s % 5 === 4) progress((s + 1) / steps);
  }
  for (let i = 0; i < mean.length; i++) mean[i] /= 2 * count;
  return { mean, solid };
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = ({ data }) => {
  const { mean, solid } = solve(data.mask, data.dims, { progress: k => self.postMessage({ progress: k }) }); self.postMessage({ mean, solid }, [mean.buffer, solid.buffer]);
};
