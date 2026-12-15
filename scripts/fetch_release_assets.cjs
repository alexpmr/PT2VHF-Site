#!/usr/bin/env node
/**
 * Baixa dos GitHub Releases os instaladores que o updates.json anuncia e que ainda não estão na
 * Hostinger, para o deploy (rsync) enviá-los. Assim os binários não precisam ficar no Git.
 *
 * Uso: node scripts/fetch_release_assets.cjs [--remote-list ARQUIVO] [--dry-run]
 *   --remote-list: linhas "caminho<TAB>tamanho" do public_html (downloads/...), lidas por SSH.
 *
 * - A origem nunca vem do manifesto: é https://github.com/alexpmr/<repo do app>/releases/download/v<versão>/<nome>.
 * - O arquivo só é aceito com o tamanho e o SHA-256 exatos do updates.json; senão o deploy falha
 *   antes do rsync (nunca publica um manifesto que aponte para arquivo ausente ou diferente).
 * - Pula o que já existe no servidor ou no checkout (arquivo inteiro do mesmo tamanho ou partes .parts.json).
 * - Os apps continuam baixando de www.pt2vhf.com com HTTP 200 (download.php conta uma vez):
 *   APRS, Prop, QSL e Sat recusam redirecionamentos, então nada aqui redireciona usuário.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Readable } = require('stream');
const { pipeline } = require('stream/promises');

const ROOT = path.resolve(__dirname, '..');
// Produto do updates.json -> pasta em downloads/ e repositório com as Releases.
// Fora daqui: prog e cw (sem GitHub Release) e sdr/speed (delivery "github-release", o download.php redireciona).
const PRODUCTS = {
  aprs: { folder: 'aprs-client', repo: 'PT2VHF-APRS-Client' },
  prop: { folder: 'prop-tool', repo: 'PT2VHF-Prop-Tool' },
  mesh: { folder: 'mesh-analyzer', repo: 'PT2VHF-Mesh-Analyzer' },
  sat: { folder: 'sat-tool', repo: 'PT2VHF-Sat-Tool' },
  qsl: { folder: 'qsl-analyzer', repo: 'QSL-Analyzer' },
  'aprs-android': { folder: 'aprs-android', repo: 'PT2VHF-APRS-Android' },
  sonde: { folder: 'sonde-finder', repo: 'PT2VHF-Sonde-Finder' },
};
const NAME = /^[A-Za-z0-9_.-]+$/;
const VERSION = /^\d+\.\d+(?:\.\d+)?(?:-[0-9A-Za-z.]+)?$/;

/** Lista o que precisa ser baixado. remote: Map caminho -> tamanho. */
function plan(manifest, remote, root = ROOT) {
  const jobs = [];
  for (const [product, cfg] of Object.entries(PRODUCTS)) {
    const entry = manifest.products?.[product];
    if (!entry || !Array.isArray(entry.files)) continue;
    for (const f of entry.files) {
      if (f.delivery === 'github-release') continue;
      const rel = `downloads/${cfg.folder}/${f.name}`;
      if (!NAME.test(String(f.name)) || f.url !== `https://www.pt2vhf.com/${rel}`) {
        throw new Error(`${product}: URL ou nome inválido no updates.json: ${f.name}`);
      }
      const present = (p) => remote.get(p) === f.size || fileSize(path.join(root, p)) === f.size;
      const parts = (p) => remote.has(p + '.parts.json') || fs.existsSync(path.join(root, p + '.parts.json'));
      if (present(rel) || parts(rel)) continue;
      if (!VERSION.test(String(entry.version))) throw new Error(`${product}: versão inválida ${entry.version}`);
      if (!Number.isInteger(f.size) || f.size <= 0 || !/^[a-f0-9]{64}$/.test(String(f.sha256))) {
        throw new Error(`${rel}: sem tamanho/SHA-256 no updates.json, não dá para conferir o download`);
      }
      jobs.push({
        rel, size: f.size, sha256: f.sha256,
        source: `https://github.com/alexpmr/${cfg.repo}/releases/download/v${entry.version}/${f.name}`,
      });
    }
  }
  return jobs;
}

function fileSize(p) {
  try { const s = fs.statSync(p); return s.isFile() ? s.size : -1; } catch { return -1; }
}

/** Baixa para um temporário, confere tamanho e SHA-256 e só então move para o destino. */
async function download(job, root = ROOT, fetchImpl = fetch) {
  const dest = path.join(root, job.rel);
  const tmp = dest + '.download';
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetchImpl(job.source, { redirect: 'follow' });
  if (!res.ok || !res.body) throw new Error(`${job.source}: HTTP ${res.status}`);
  const hash = crypto.createHash('sha256');
  let size = 0;
  const body = Readable.fromWeb(res.body);
  body.on('data', (c) => { hash.update(c); size += c.length; });
  try {
    await pipeline(body, fs.createWriteStream(tmp));
    const digest = hash.digest('hex');
    if (size !== job.size || digest !== job.sha256) {
      throw new Error(`${job.rel}: o Release não confere com o updates.json (tamanho ${size}/${job.size}, SHA-256 ${digest})`);
    }
    fs.renameSync(tmp, dest);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
}

function readRemoteList(file) {
  const map = new Map();
  if (!file) return map;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const [p, s] = line.split('\t');
    if (p && /^\d+$/.test(s || '')) map.set(p.replace(/^\.\//, ''), Number(s));
  }
  return map;
}

async function main(argv) {
  const listAt = argv.indexOf('--remote-list');
  const remote = readRemoteList(listAt >= 0 ? argv[listAt + 1] : '');
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'updates.json'), 'utf8'));
  const jobs = plan(manifest, remote);
  if (!jobs.length) { console.log('Nenhum instalador a baixar: todos já estão no servidor ou no checkout.'); return; }
  for (const job of jobs) {
    console.log(`${argv.includes('--dry-run') ? 'Baixaria' : 'Baixando'} ${job.rel} (${job.size} bytes) de ${job.source}`);
    if (!argv.includes('--dry-run')) await download(job);
  }
}

module.exports = { plan, download, readRemoteList, PRODUCTS };
if (require.main === module) {
  main(process.argv.slice(2)).catch((e) => { console.error('ERRO: ' + e.message); process.exit(1); });
}
