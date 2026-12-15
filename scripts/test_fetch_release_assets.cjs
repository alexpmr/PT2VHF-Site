#!/usr/bin/env node
/** Testa scripts/fetch_release_assets.cjs sem rede: fetch simulado e pasta temporária. */
'use strict';
const assert = require('assert');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { plan, download, readRemoteList } = require('./fetch_release_assets.cjs');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pt2vhf-fetch-'));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const sat = Buffer.from('MZ sat tool 9.9.9');
const apk = Buffer.from('PK sonde');
const entry = (folder, name, body, extra = {}) => ({
  name, size: body.length, sha256: sha(body), url: `https://www.pt2vhf.com/downloads/${folder}/${name}`, ...extra,
});
const manifest = { schema: 1, products: {
  sat: { version: '9.9.9', files: [entry('sat-tool', 'PT2VHF-Sat-Tool-v9.9.9-Win11-x64-Setup.exe', sat)] },
  sonde: { version: '1.13.0', files: [entry('sonde-finder', 'PT2VHF-Sonde-Finder-v1.13.0.apk', apk)] },
  // Fora do escopo: redirecionados pelo download.php ou sem Release.
  sdr: { version: '1.0.18', files: [entry('sdr-tool', 'x.exe', sat, { delivery: 'github-release' })] },
  prog: { version: '1.3.3', files: [entry('prog-tool', 'PT2VHFProgTool-1.3.3-instalador.exe', sat)] },
} };
const fakeFetch = (bodies) => async (url) => {
  const body = bodies[url];
  return body ? new Response(body) : new Response('não existe', { status: 404 });
};
let passed = 0;
const t = async (name, fn) => { await fn(); passed++; console.log('ok -', name); };

(async () => {
  try {
    await t('origem sempre do repositório do app, tag v<versão>', () => {
      const jobs = plan(manifest, new Map(), root);
      assert.deepStrictEqual(jobs.map((j) => j.source), [
        'https://github.com/alexpmr/PT2VHF-Sat-Tool/releases/download/v9.9.9/PT2VHF-Sat-Tool-v9.9.9-Win11-x64-Setup.exe',
        'https://github.com/alexpmr/PT2VHF-Sonde-Finder/releases/download/v1.13.0/PT2VHF-Sonde-Finder-v1.13.0.apk',
      ]);
    });

    await t('pula o que o servidor já tem (inteiro do mesmo tamanho ou em partes)', () => {
      const list = path.join(root, 'remote.tsv');
      fs.writeFileSync(list, `downloads/sat-tool/PT2VHF-Sat-Tool-v9.9.9-Win11-x64-Setup.exe.parts.json\t900\n`
        + `downloads/sonde-finder/PT2VHF-Sonde-Finder-v1.13.0.apk\t${apk.length}\n`);
      assert.deepStrictEqual(plan(manifest, readRemoteList(list), root), []);
      // Tamanho diferente no servidor: baixa de novo.
      fs.writeFileSync(list, `downloads/sonde-finder/PT2VHF-Sonde-Finder-v1.13.0.apk\t1\n`);
      assert.strictEqual(plan(manifest, readRemoteList(list), root).length, 2);
    });

    await t('baixa e confere tamanho e SHA-256', async () => {
      const [job] = plan(manifest, new Map(), root);
      await download(job, root, fakeFetch({ [job.source]: sat }));
      assert.ok(fs.readFileSync(path.join(root, job.rel)).equals(sat));
      assert.strictEqual(plan(manifest, new Map(), root).length, 1, 'presente no checkout: não baixa de novo');
    });

    await t('recusa arquivo do Release diferente do updates.json e não deixa sobra', async () => {
      const job = plan(manifest, new Map(), root).find((j) => j.rel.includes('sonde'));
      await assert.rejects(download(job, root, fakeFetch({ [job.source]: Buffer.from('PK outro') })), /não confere/);
      assert.ok(!fs.existsSync(path.join(root, job.rel)) && !fs.existsSync(path.join(root, job.rel + '.download')));
    });

    await t('falha se o Release não tem o arquivo', async () => {
      const job = plan(manifest, new Map(), root).find((j) => j.rel.includes('sonde'));
      await assert.rejects(download(job, root, fakeFetch({})), /HTTP 404/);
    });

    await t('recusa URL fora do site oficial ou nome com caminho', () => {
      const bad = JSON.parse(JSON.stringify(manifest));
      bad.products.sonde.files[0].url = 'https://evil.example/downloads/sonde-finder/PT2VHF-Sonde-Finder-v1.13.0.apk';
      assert.throws(() => plan(bad, new Map(), root), /URL ou nome inválido/);
      bad.products.sonde.files[0] = entry('sonde-finder', '../../x.apk', apk);
      assert.throws(() => plan(bad, new Map(), root), /URL ou nome inválido/);
    });

    await t('sem SHA-256 no manifesto não baixa às cegas', () => {
      const bad = JSON.parse(JSON.stringify(manifest));
      delete bad.products.sonde.files[0].sha256;
      assert.throws(() => plan(bad, new Map(), root), /sem tamanho\/SHA-256/);
    });

    await t('updates.json real: todo instalador mapeado tem URL oficial, tamanho e SHA-256', () => {
      const real = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'updates.json'), 'utf8'));
      const jobs = plan(real, new Map(), fs.mkdtempSync(path.join(os.tmpdir(), 'pt2vhf-empty-')));
      assert.ok(jobs.length > 10);
      for (const j of jobs) assert.match(j.source, /^https:\/\/github\.com\/alexpmr\/[A-Za-z0-9-]+\/releases\/download\/v[0-9][^/]*\/[A-Za-z0-9_.-]+$/);
    });
    console.log(`\n${passed} testes passaram`);
  } catch (e) {
    console.error('FALHOU:', e);
    process.exitCode = 1;
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
})();
