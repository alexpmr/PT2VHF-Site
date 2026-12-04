#!/usr/bin/env node
/* Publica uma versão do PT2VHF CW Decoder no site oficial.
 *
 * Lê o artefato do workflow "Instalador Windows (teste)" do repositório do app (instalador,
 * SHA256SUMS.txt e cw-update.json), confere tamanho e SHA-256, divide o instalador em partes
 * < 100 MiB em downloads/cw-decoder/ (remontadas pelo download.php), atualiza o produto "cw"
 * do updates.json e os valores fixos da página cw.html.
 *
 * Uso: node scripts/publish_cw.cjs <pasta-do-artefato> <versão-esperada> <arquivo-com-as-notas>
 *
 * A versão anterior sai: o updates.json tem uma única versão por produto. O script não faz
 * commit nem push; quem faz é o workflow .github/workflows/publish-cw.yml.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.join(__dirname, '..');
const [source, expectedVersion, notesFile] = process.argv.slice(2);
if (!source || !expectedVersion || !notesFile) throw new Error('uso: publish_cw.cjs <pasta-do-artefato> <versão-esperada> <arquivo-com-as-notas>');

const fail = (message) => {
  throw new Error(message);
};
const sha256 = (data) => crypto.createHash('sha256').update(data).digest('hex');

const notes = fs.readFileSync(notesFile, 'utf8').trim();
if (notes.length < 10 || notes.length > 600 || /[\u0000-\u001f<>]/.test(notes)) fail('notas da versão inválidas (10 a 600 caracteres, sem marcação nem quebras de linha)');

const manifestText = fs.readFileSync(path.join(source, 'cw-update.json'), 'utf8');
const entry = JSON.parse(manifestText.charCodeAt(0) === 0xfeff ? manifestText.slice(1) : manifestText); // o PowerShell grava com BOM
if (!/^\d+\.\d+\.\d+(?:-(?:beta|rc)\.\d+)?$/.test(expectedVersion) || entry.version !== expectedVersion) fail(`versão do artefato (${entry.version}) diferente da pedida (${expectedVersion})`);
if (!Array.isArray(entry.files) || entry.files.length !== 1) fail('cw-update.json: esperado um instalador');
const file = entry.files[0];
if (file.name !== `PT2VHF-CW-Setup-${expectedVersion}.exe`) fail('nome do instalador inesperado: ' + file.name);
if (file.url !== `https://www.pt2vhf.com/downloads/cw-decoder/${file.name}`) fail('URL do instalador fora do site oficial');
if (file.category !== 'windows-installer' || file.counterKey !== 'win-setup-x64' || file.platform !== 'windows-x64') fail('categoria, contador ou plataforma inesperados');

const data = fs.readFileSync(path.join(source, file.name));
const sha = sha256(data);
const sums = fs.readFileSync(path.join(source, 'SHA256SUMS.txt'), 'utf8');
if (data.length !== file.size || sha !== file.sha256 || !sums.includes(`${sha}  ${file.name}`)) fail('SHA-256 ou tamanho não conferem com o artefato');
if (data[0] !== 0x4d || data[1] !== 0x5a) fail('o instalador não é um executável Windows (MZ)');

// Partes < 100 MiB (limite de arquivo do GitHub), como nos demais pacotes segmentados do site.
const dir = path.join(ROOT, 'downloads', 'cw-decoder');
fs.mkdirSync(dir, { recursive: true });
for (const old of fs.readdirSync(dir)) fs.rmSync(path.join(dir, old));
const CHUNK = 48 * 1024 * 1024;
const count = Math.max(2, Math.ceil(data.length / CHUNK));
if (count > 16) fail('instalador grande demais');
const size = Math.ceil(data.length / count);
const parts = [];
for (let i = 0; i < count; i++) {
  const block = data.subarray(i * size, Math.min(data.length, (i + 1) * size));
  if (block.length === 0 || block.length >= 100 * 1024 * 1024) fail('parte inválida');
  const name = `${file.name}.part${String(i).padStart(2, '0')}`;
  fs.writeFileSync(path.join(dir, name), block);
  parts.push({ name, size: block.length, sha256: sha256(block) });
}
if (sha256(Buffer.concat(parts.map((p) => fs.readFileSync(path.join(dir, p.name))))) !== sha) fail('a remontagem das partes não confere');
fs.writeFileSync(path.join(dir, `${file.name}.parts.json`), JSON.stringify({ name: file.name, size: data.length, sha256: sha, parts }, null, 2) + '\n');

// updates.json: troca só o produto cw e a data geral, mantendo a formatação do arquivo.
const catalogFile = path.join(ROOT, 'updates.json');
const raw = fs.readFileSync(catalogFile, 'utf8');
const crlf = raw.includes('\r\n');
const catalog = JSON.parse(raw);
const previous = catalog.products.cw;
if (!previous) fail('produto cw ausente do updates.json');
entry.notes = notes;
catalog.products.cw = entry;
if (entry.date > catalog.updated) catalog.updated = entry.date;
let out = JSON.stringify(catalog, null, 2) + (raw.endsWith('\n') ? '\n' : '');
if (crlf) out = out.replace(/\n/g, '\r\n');
fs.writeFileSync(catalogFile, out);

// Página: os valores fixos (usados sem JavaScript) ficam iguais ao manifesto.
const pageFile = path.join(ROOT, 'cw.html');
let page = fs.readFileSync(pageFile, 'utf8');
page = page
  .split(previous.version).join(entry.version)
  .replace(/(<span data-ota="sha256">)[0-9a-f]{64}(<\/span>)/, `$1${sha}$2`)
  .replace(/(<span data-ota="size">)[^<]*(<\/span>)/, `$1${Math.round(data.length / 1048576)} MB$2`);
if (!page.includes(sha) || !page.includes(file.name) || (previous.version !== entry.version && page.includes(previous.version))) fail('a página cw.html não foi atualizada por completo');
fs.writeFileSync(pageFile, page);

console.log(JSON.stringify({ de: previous.version, para: entry.version, arquivo: file.name, bytes: data.length, sha256: sha, partes: parts.map((p) => p.size) }));
