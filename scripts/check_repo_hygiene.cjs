#!/usr/bin/env node
/**
 * Mantém o repositório enxuto: falha se a mudança BASE..HEAD
 *  1. adicionar ou alterar instalador/pacote binário (exe, msi, zip, dmg, apk, AppImage, deb, tar.gz...)
 *     ou parte de instalador (.partNN) em qualquer pasta;
 *  2. adicionar ou alterar arquivo maior que MAX_MB (padrão 10 MiB);
 *  3. deixar alguma pasta de downloads/ com mais de MAX_VERSIONS versões (padrão 2), quando a mudança
 *     aumentar essa contagem (pastas que já estavam acima não bloqueiam quem não mexe nelas).
 * Os instaladores vêm dos GitHub Releases: o deploy os baixa (scripts/fetch_release_assets.cjs).
 *
 * Uso: node scripts/check_repo_hygiene.cjs BASE [HEAD]   (HEAD padrão: HEAD)
 * Só lê árvores do Git (nomes); tamanhos só dos arquivos adicionados/alterados.
 */
'use strict';
const { execFileSync } = require('child_process');

const BINARY = /\.(exe|msi|msix|appx|zip|7z|rar|dmg|pkg|apk|aab|appimage|deb|rpm|tar\.gz|tgz|tar\.xz|snap|flatpak|iso|img)$|\.part\d{2}$/i;
// Versão no nome do arquivo: v1.2.3, 1.2.3, 0.1.0-beta.6, v1.4 (APRS Android), _2.0.10_.
const VERSION = /(?:^|[-_ v])v?(\d+\.\d+(?:\.\d+)?(?:-(?:alpha|beta|rc)\.\d+)?)(?=[-_.](?!\d)|$)/i;

function git(args, cwd) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 });
}

function versionsByFolder(rev, cwd) {
  const out = git(['ls-tree', '-r', '--name-only', rev, '--', 'downloads'], cwd);
  const map = new Map();
  for (const p of out.split('\n')) {
    const m = /^downloads\/([^/]+)\/(.+)$/.exec(p);
    if (!m) continue;
    const v = VERSION.exec(m[2].replace(/\.parts\.json$|\.part\d{2}$/, ''));
    if (!v) continue;
    if (!map.has(m[1])) map.set(m[1], new Set());
    map.get(m[1]).add(v[1]);
  }
  return map;
}

function check(base, head = 'HEAD', { cwd = process.cwd(), maxMb = 10, maxVersions = 2 } = {}) {
  const errors = [];
  const changed = git(['diff', '--no-renames', '--name-status', '--diff-filter=AM', '-z', base, head], cwd)
    .split('\0').filter(Boolean);
  for (let i = 0; i + 1 < changed.length; i += 2) {
    const file = changed[i + 1];
    if (BINARY.test(file)) {
      errors.push(`${file}: binário no repositório. Publique no GitHub Release do app; o deploy baixa de lá.`);
      continue;
    }
    const size = Number(git(['cat-file', '-s', `${head}:${file}`], cwd).trim());
    if (size > maxMb * 1048576) errors.push(`${file}: ${(size / 1048576).toFixed(1)} MiB (limite ${maxMb} MiB).`);
  }
  const before = versionsByFolder(base, cwd);
  for (const [folder, versions] of versionsByFolder(head, cwd)) {
    const was = before.get(folder)?.size ?? 0;
    if (versions.size > maxVersions && versions.size > was) {
      errors.push(`downloads/${folder}: ${versions.size} versões (${[...versions].join(', ')}); máximo ${maxVersions}. Remova as antigas.`);
    }
  }
  return errors;
}

module.exports = { check, versionsByFolder, BINARY, VERSION };
if (require.main === module) {
  const [base, head = 'HEAD'] = process.argv.slice(2);
  if (!base) { console.error('uso: check_repo_hygiene.cjs BASE [HEAD]'); process.exit(2); }
  const errors = check(base, head, {
    maxMb: Number(process.env.MAX_MB || 10), maxVersions: Number(process.env.MAX_VERSIONS || 2),
  });
  for (const e of errors) console.log(`::error::${e}`);
  if (errors.length) process.exit(1);
  console.log(`Repositório enxuto: nenhum binário novo entre ${base.slice(0, 12)} e ${head}.`);
}
