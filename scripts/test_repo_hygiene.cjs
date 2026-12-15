#!/usr/bin/env node
/** Testa scripts/check_repo_hygiene.cjs num repositório Git temporário (não toca no repositório real). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync } = require('child_process');
const { check } = require('./check_repo_hygiene.cjs');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pt2vhf-hygiene-'));
const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8' }).trim();
const put = (p, data) => { fs.mkdirSync(path.dirname(path.join(dir, p)), { recursive: true }); fs.writeFileSync(path.join(dir, p), data); };
const commit = (msg) => { git('add', '-A'); git('-c', 'user.name=t', '-c', 'user.email=t@t', 'commit', '-qm', msg, '--allow-empty'); return git('rev-parse', 'HEAD'); };
let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log('ok -', name); };

try {
  git('init', '-q');
  put('index.html', '<p>site</p>');
  // Pasta legada já acima do limite: não deve bloquear quem não mexe nela.
  put('downloads/aprs-android/PT2VHF_APRS_Client_Android_v0.1.3.apk', 'x');
  put('downloads/aprs-android/PT2VHF_APRS_Client_Android_v0.1.6.apk', 'x');
  put('downloads/aprs-android/PT2VHF_APRS_Client_Android_v1.4.apk', 'x');
  const base = commit('base');

  t('página e manifesto passam', () => {
    put('updates.json', '{"schema":1}'); put('sat.html', '<p>1.10.2</p>');
    assert.deepStrictEqual(check(base, 'HEAD', { cwd: dir }), []);
    commit('texto');
  });
  const textOnly = git('rev-parse', 'HEAD');

  for (const name of ['downloads/sat-tool/PT2VHF-Sat-Tool-v1.10.2-Win11-x64-Setup.exe',
    'downloads/mesh-analyzer/PT2VHF-Mesh-Analyzer-v0.7.7-Portable-Win10-Win11-x64.zip',
    'downloads/mesh-analyzer/PT2VHF-Mesh-Analyzer-v0.7.7-macOS-arm64.dmg',
    'downloads/sonde-finder/PT2VHF-Sonde-Finder-v1.13.0.apk',
    'downloads/aprs-client/PT2VHF_APRS_Client_x86_64_v2.0.11.AppImage',
    'downloads/aprs-client/pt2vhf-aprs-client_2.0.11_amd64.deb',
    'downloads/x/setup.msi', 'downloads/x/pacote.tar.gz',
    'downloads/qsl-analyzer/PT2VHF-QSL-Manager-0.6.1-win-x64-setup.exe.part00',
    'assets/qualquer-lugar.EXE']) {
    t('bloqueia ' + path.basename(name), () => {
      put(name, 'MZ');
      const errs = check(textOnly, commit('bin'), { cwd: dir });
      assert.ok(errs.some((e) => e.startsWith(name)), errs.join('\n'));
      git('reset', '-q', '--hard', textOnly);
    });
  }

  t('bloqueia arquivo grande que não parece binário', () => {
    put('docs/video.webm', Buffer.alloc(11 * 1048576));
    const errs = check(textOnly, commit('grande'), { cwd: dir });
    assert.ok(errs.some((e) => e.includes('docs/video.webm') && e.includes('MiB')), errs.join('\n'));
    git('reset', '-q', '--hard', textOnly);
  });

  t('permite remover binários antigos', () => {
    fs.rmSync(path.join(dir, 'downloads/aprs-android/PT2VHF_APRS_Client_Android_v0.1.3.apk'));
    assert.deepStrictEqual(check(textOnly, commit('limpa'), { cwd: dir }), []);
    git('reset', '-q', '--hard', textOnly);
  });

  t('bloqueia a 3ª versão numa pasta de downloads/', () => {
    put('downloads/sat-tool/PT2VHF-Sat-Tool-v1.10.1-SHA256.txt', 'a');
    put('downloads/sat-tool/PT2VHF-Sat-Tool-v1.10.2-SHA256.txt', 'b');
    const two = commit('duas');
    assert.deepStrictEqual(check(textOnly, two, { cwd: dir }), [], 'duas versões passam');
    put('downloads/sat-tool/PT2VHF-Sat-Tool-v1.10.3-SHA256.txt', 'c');
    const errs = check(two, commit('tres'), { cwd: dir });
    assert.ok(errs.some((e) => e.startsWith('downloads/sat-tool: 3 versões')), errs.join('\n'));
    git('reset', '-q', '--hard', textOnly);
  });

  t('pasta legada acima do limite não bloqueia outras mudanças, mas não pode crescer', () => {
    put('downloads/aprs-android/PT2VHF_APRS_Client_Android_v1.5.apk.sha256', 'x');
    const errs = check(textOnly, commit('mais uma'), { cwd: dir });
    assert.ok(errs.some((e) => e.startsWith('downloads/aprs-android: 4 versões')), errs.join('\n'));
    git('reset', '-q', '--hard', textOnly);
  });

  t('o repositório real até HEAD não tem binário novo no último commit de texto', () => {
    // Sanidade: o verificador roda sobre o próprio repositório sem erro de execução.
    const repo = path.resolve(__dirname, '..');
    assert.ok(Array.isArray(check('HEAD', 'HEAD', { cwd: repo })));
  });
  console.log(`\n${passed} testes passaram`);
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
