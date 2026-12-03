/* PT2VHF Support: teste da página /apoie num Chromium de verdade (Playwright).

   O site é servido a partir dos arquivos deste repositório, interceptando https://www.pt2vhf.com/ (nada sai para a
   rede; qualquer outro endereço é recusado e anotado). Cenários:
   1. configuração assinada por uma chave DESCARTÁVEL (TEST-ONLY), gerada na hora e nunca gravada: para isso, e só
      neste teste, o support.js servido troca a chave embutida pela de teste;
   2. a mesma configuração com um byte alterado e com redirecionamento: contribuições indisponíveis;
   3. os bytes REAIS publicados em api/ com o support.js sem alteração (chave de produção): prova de que chave e
      verificação estão corretas no navegador;
   4. as outras páginas não consultam a configuração de apoio.
   Nenhum pagamento é feito. Rodar: node scripts/test_support_ui.cjs [--screens pasta] */
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const playwright = require("playwright");
// Navegador: chromium (padrão), firefox ou webkit. O CI roda os três.
const ENGINE = process.env.SUPPORT_UI_BROWSER || "chromium";
if (!["chromium", "firefox", "webkit"].includes(ENGINE)) throw new Error("SUPPORT_UI_BROWSER inválido");

const ROOT = path.resolve(__dirname, "..");
const ORIGIN = "https://www.pt2vhf.com";
const S = require(path.join(ROOT, "assets/js/support.js"));
const screensAt = process.argv.indexOf("--screens");
const SCREENS = screensAt > 0 ? process.argv[screensAt + 1] : null;
const UNAVAILABLE = "Contribuições temporariamente indisponíveis. As demais funcionalidades permanecem operacionais.";
const TEST_PIX_KEY = "teste-nao-usar@example.invalid";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".json": "application/json; charset=utf-8", ".sig": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".xml": "application/xml" };

// ---- chave descartável e configuração de teste -------------------------------------------------------------------
const testKey = crypto.generateKeyPairSync("ed25519");
const testPublic = Buffer.from(testKey.publicKey.export({ format: "jwk" }).x, "base64url");
const testKeyId = crypto.createHash("sha256").update(testPublic).digest("hex").slice(0, 16);
const iso = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");
const testConfig = Buffer.from(JSON.stringify({
  schema_version: 1, config_version: 3, issued_at: iso(Date.now() - 3600e3), expires_at: iso(Date.now() + 30 * 86400e3),
  enabled: true,
  pix: { enabled: true, key: TEST_PIX_KEY, merchant_name: "TESTE NAO USAR", merchant_city: "BRASILIA", currency: "BRL",
    suggested_amounts: [10, 25, 50, 100] },
  buy_me_a_coffee: { enabled: true, url: "https://buymeacoffee.com/pt2vhf" },
  github_sponsors: { enabled: true, url: "https://github.com/sponsors/alexpmr" }
}, null, 1));
const sign = (bytes) => Buffer.from(JSON.stringify({ schema_version: 1, key_id: testKeyId, algorithm: "ed25519",
  signature: crypto.sign(null, bytes, testKey.privateKey).toString("base64") }));
const testSignature = sign(testConfig);
const realSupportJs = fs.readFileSync(path.join(ROOT, "assets/js/support.js"), "utf8");
const PROD_LINE = '    c166fd0e203c8a4c: "wq5Jb4iLSJ4G1O1eb8aH+rUFa2HTVQFMLYbb8PUE9GQ="';
assert.ok(realSupportJs.includes(PROD_LINE));
// Cabeçalhos que o .htaccess manda junto com apoie.html (CSP etc.): o teste serve exatamente os mesmos.
const htaccess = fs.readFileSync(path.join(ROOT, ".htaccess"), "utf8");
const filesBlock = /<Files "apoie\.html">([\s\S]*?)<\/Files>/.exec(htaccess);
assert.ok(filesBlock, ".htaccess sem os cabeçalhos da página /apoie");
const PAGE_HEADERS = {};
for (const m of filesBlock[1].matchAll(/Header set ([A-Za-z-]+) "([^"]*)"/g)) PAGE_HEADERS[m[1]] = m[2];
assert.match(PAGE_HEADERS["Content-Security-Policy"], /frame-ancestors 'none'/);
const testSupportJs = realSupportJs.replace(PROD_LINE, "    \"" + testKeyId + '": "' + testPublic.toString("base64") + '"');

function fileFor(pathname) {
  if (pathname === "/") return "index.html";
  const clean = pathname.replace(/^\/+/, "");
  if (/^[a-z-]+$/.test(clean) && fs.existsSync(path.join(ROOT, clean + ".html"))) return clean + ".html";
  return clean;
}

async function newContext(browser, scenario) {
  const context = await browser.newContext({ locale: "pt-BR", acceptDownloads: true });
  // Só o Chromium deixa o teste ler a área de transferência; nos outros, confere-se a mensagem.
  if (ENGINE === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN });
  await context.addCookies([{ name: "probe", value: "nao-deve-sair", domain: "www.pt2vhf.com", path: "/", secure: true }]);
  const log = { requests: [], blocked: [], api: [], errors: [] };
  await context.route("**/*", async (route) => {
    const request = route.request(), url = new URL(request.url());
    log.requests.push(request.url());
    if (url.origin === "https://buymeacoffee.com" || url.origin === "https://github.com") {
      return route.fulfill({ status: 200, contentType: "text/html", body: "<title>destino</title>" });
    }
    // Fontes do Google (as demais páginas também usam): respondidas vazias, sem rede.
    if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
      return route.fulfill({ status: 200, contentType: "text/css", body: "" });
    }
    if (url.origin !== ORIGIN) { log.blocked.push(request.url()); return route.abort(); }
    if (url.pathname.startsWith("/api/support.json")) {
      log.api.push({ url: request.url(), headers: await request.allHeaders(), method: request.method() });
      const answer = scenario.api && scenario.api(url.pathname);
      if (answer) return route.fulfill(answer);
    }
    if (url.pathname === "/assets/js/support.js" && scenario.supportJs) {
      return route.fulfill({ status: 200, contentType: TYPES[".js"], body: scenario.supportJs });
    }
    const file = path.join(ROOT, fileFor(url.pathname));
    if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      return route.fulfill({ status: 404, body: "not found" });
    }
    return route.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || "application/octet-stream",
      headers: path.basename(file) === "apoie.html" ? PAGE_HEADERS : {}, body: fs.readFileSync(file) });
  });
  context.on("page", (page) => {
    page.on("pageerror", (e) => log.errors.push(String(e)));
    page.on("console", (m) => { if (m.type() === "error") log.errors.push(m.text()); if (process.env.SUPPORT_UI_VERBOSE) console.log("[console]", m.type(), m.text()); });
  });
  return { context, log };
}

const signedTest = (overrides = {}) => ({
  supportJs: testSupportJs,
  api: (p) => p === "/api/support.json" ? { status: 200, contentType: TYPES[".json"], body: overrides.config || testConfig }
    : { status: 200, contentType: TYPES[".json"], body: overrides.signature || testSignature }
});

async function openSupport(context) {
  const page = await context.newPage();
  await page.goto(ORIGIN + "/apoie");
  await page.waitForFunction(() => {
    const s = document.getElementById("support-status");
    return s && !/Verificando/.test(s.textContent);
  });
  return page;
}

/** Lê o QR desenhado no canvas e devolve as linhas "0"/"1" (amostra no centro de cada módulo). */
async function canvasRows(page, size) {
  return page.evaluate((n) => {
    const canvas = document.getElementById("support-qr"), ctx = canvas.getContext("2d");
    const total = n + 8, scale = canvas.width / total, rows = [];
    for (let r = 0; r < n; r++) {
      let row = "";
      for (let c = 0; c < n; c++) {
        const d = ctx.getImageData(Math.floor((c + 4.5) * scale), Math.floor((r + 4.5) * scale), 1, 1).data;
        row += d[0] < 128 ? "1" : "0";
      }
      rows.push(row);
    }
    return rows;
  }, size);
}

async function screenshot(page, name, options) {
  if (!SCREENS) return;
  fs.mkdirSync(SCREENS, { recursive: true });
  await page.screenshot(Object.assign({ path: path.join(SCREENS, name + ".png"), fullPage: true }, options || {}));
}

(async () => {
  const browser = await playwright[ENGINE].launch();
  console.log("# navegador: " + ENGINE + " " + browser.version());
  let results = [];
  const ok = (name) => { results.push(name); console.log("ok - " + name); };
  try {
    // 1. Configuração assinada pela chave descartável -----------------------------------------------------------------
    {
      const { context, log } = await newContext(browser, signedTest());
      const page = await openSupport(context);
      assert.equal(await page.textContent("#support-status"), "");
      assert.equal(await page.isVisible("#support-pix"), true);
      assert.equal(await page.isVisible("text=Antes de confirmar o Pix, confira o nome e os dados do beneficiário apresentados pelo seu banco."), true);
      const amounts = await page.$$eval("#support-amounts button", (b) => b.map((x) => x.textContent.replace(/\s/g, " ")));
      assert.deepEqual(amounts, ["R$ 10,00", "R$ 25,00", "R$ 50,00", "R$ 100,00", "Valor livre"]);
      assert.match(await page.textContent("#support-range"), /Mínimo R\$\s1,00 · máximo R\$\s10\.000,00/);
      assert.equal(await page.getAttribute("#support-bmc", "href"), "https://buymeacoffee.com/pt2vhf");
      assert.equal(await page.getAttribute("#support-sponsors", "href"), "https://github.com/sponsors/alexpmr");
      assert.equal(await page.textContent("#support-bmc .support-host"), "abre em buymeacoffee.com");
      assert.equal(await page.textContent("#support-sponsors .support-host"), "abre em github.com");
      assert.equal(await page.textContent(".site-nav-support"), "♥ Apoie o projeto");
      assert.equal(await page.getAttribute(".site-nav-support", "aria-current"), "page");
      ok("configuração assinada (chave de teste): Pix, Buy Me a Coffee e GitHub Sponsors, com destino visível");

      // Requisições: só os dois arquivos, GET, sem cookie e sem referência; nada fora do site.
      assert.deepEqual(log.api.map((a) => a.url), [S.trust.CONFIG_URL, S.trust.SIGNATURE_URL]);
      for (const a of log.api) {
        assert.equal(a.method, "GET");
        assert.equal(a.headers.cookie, undefined, "cookie enviado");
        assert.equal(a.headers.referer, undefined, "referência enviada");
      }
      assert.deepEqual(log.requests.filter((u) => !u.startsWith(ORIGIN + "/")), [], "requisição fora do site");
      assert.equal(await page.evaluate(() => document.referrer), "");
      ok("download: só os dois arquivos, GET, sem cookie e sem referência; a página não acessa nenhum outro servidor");

      await page.click("#support-amounts button:nth-child(2)");
      const expected = S.pix.buildPayload(TEST_PIX_KEY, "TESTE NAO USAR", "BRASILIA", 2500n);
      assert.equal(await page.inputValue("#support-payload"), expected);
      assert.equal(await page.textContent("#support-beneficiary"), "TESTE NAO USAR — BRASILIA");
      assert.match(await page.textContent("#support-amount-text"), /^R\$\s25,00$/);
      assert.equal(await page.getAttribute("#support-amounts button:nth-child(2)", "aria-pressed"), "true");
      const rows = S.pix.qrRows(expected);
      assert.deepEqual(await canvasRows(page, rows.length), rows);
      ok("Pix de R$ 25,00: BR Code igual ao da biblioteca e QR Code desenhado módulo a módulo igual à matriz");
      await screenshot(page, "apoie-teste-pix-desktop");

      // Cópia sai da memória, não do campo.
      await page.$eval("#support-payload", (t) => { t.removeAttribute("readonly"); t.value = "ADULTERADO"; });
      await page.click("#support-copy");
      await page.waitForFunction(() => document.getElementById("support-copy-status").textContent !== "");
      const copyStatus = await page.textContent("#support-copy-status");
      if (ENGINE === "chromium") {
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), expected);
        assert.equal(copyStatus, "Código Pix copiado. Copiar não confirma o pagamento: conclua no aplicativo do seu banco.");
      } else {
        assert.ok(["Código Pix copiado. Copiar não confirma o pagamento: conclua no aplicativo do seu banco.",
          "Não foi possível copiar. Selecione o código e copie manualmente."].includes(copyStatus), copyStatus);
        assert.equal(await page.inputValue("#support-payload"), expected, "o campo volta ao código em memória");
      }
      ok("copiar usa o código em memória (campo adulterado não é copiado) e avisa que copiar não é pagar");

      const [download] = await Promise.all([page.waitForEvent("download"), page.click("#support-save")]);
      assert.equal(download.suggestedFilename(), "PT2VHF-Pix-QRCode.png");
      const png = fs.readFileSync(await download.path());
      assert.equal(png.subarray(1, 4).toString("ascii"), "PNG");
      ok("salvar QR Code gera PNG local");

      // Valor livre e valores digitados.
      await page.click("#support-amounts button[data-free]");
      const free = await page.inputValue("#support-payload");
      assert.equal(free, S.pix.buildPayload(TEST_PIX_KEY, "TESTE NAO USAR", "BRASILIA", null));
      assert.ok(!free.includes("5405") && !free.includes("5406"), "valor livre não leva o campo 54");
      for (const [typed, message] of [["", "Informe um valor."], ["abc", "Valor inválido."], ["0,50", "Valor fora da faixa permitida."],
        ["10000,01", "Valor fora da faixa permitida."], ["1e3", "Valor inválido."]]) {
        await page.fill("#support-custom", typed);
        await page.click("#support-custom-go");
        assert.equal(await page.textContent("#support-status"), message, typed);
        assert.equal(await page.isVisible("#support-result"), false, typed);
      }
      await page.fill("#support-custom", "33,33");
      await page.press("#support-custom", "Enter");
      assert.ok((await page.inputValue("#support-payload")).includes("540533.33"));
      ok("valor livre, valor digitado (33,33) e mensagens de valor ausente, inválido e fora da faixa");

      // Link: conferido de novo no clique e aberto em nova aba, sem acesso à página de origem.
      const [popup] = await Promise.all([context.waitForEvent("page"), page.click("#support-bmc")]);
      await popup.waitForLoadState();
      assert.equal(popup.url(), "https://buymeacoffee.com/pt2vhf");
      assert.equal(await popup.evaluate(() => window.opener), null);
      await popup.close();
      ok("Buy Me a Coffee abre em nova aba no endereço exato, sem window.opener");

      // Armazenamento: só cache e estado; nada do valor escolhido.
      const stored = await page.evaluate(() => Object.keys(localStorage).sort());
      assert.deepEqual(stored, ["pt2vhf-support-cache", "pt2vhf-support-state"]);
      const storedText = await page.evaluate(() => Object.values(localStorage).join("") + Object.values(sessionStorage).join(""));
      assert.ok(!storedText.includes("33.33") && !storedText.includes("33,33"));
      ok("navegador guarda só a configuração assinada e o estado; nada do valor escolhido");

      // Idiomas: a troca do menu reescreve a página.
      await page.click("#languageQuickCurrent");
      await page.click('.language-quick-option[data-language="en"]');
      await page.waitForFunction(() => document.title === "Support the project — PT2VHF");
      assert.equal(await page.textContent(".site-nav-support"), "♥ Support the project");
      assert.equal(await page.textContent("#support-pix-title"), "Pix — contribution in Brazilian reais");
      assert.match(await page.textContent("#support-amount-text"), /^R\$\s?33\.33$/);
      const titles = {};
      for (const lang of ["es", "fr", "de", "it", "zh", "pt"]) {
        await page.click("#languageQuickCurrent");
        await page.click('.language-quick-option[data-language="' + lang + '"]');
        await page.waitForFunction((l) => document.documentElement.lang.slice(0, 2) === l, lang);
        titles[lang] = await page.title();
        assert.ok((await page.textContent(".support-warning")).length > 20);
      }
      assert.equal(new Set(Object.values(titles)).size, 6);
      assert.equal(titles.pt, "Apoie o projeto — PT2VHF");
      ok("sete idiomas: título, menu e textos da página acompanham a troca de idioma");

      // Celular.
      await page.setViewportSize({ width: 390, height: 844 });
      await screenshot(page, "apoie-teste-pix-celular");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 1, "rolagem horizontal no celular: " + overflow);
      ok("celular (390 px): sem rolagem horizontal");

      // Recarregar dentro de 1 h: usa o cache revalidado, sem rede.
      const before = log.api.length;
      await page.reload();
      await page.waitForFunction(() => document.querySelectorAll("#support-amounts button").length === 5);
      assert.equal(log.api.length, before);
      ok("recarga dentro de 1 h usa o cache revalidado, sem nova consulta");

      assert.deepEqual(log.blocked, []);
      assert.deepEqual(log.errors, []);
      await context.close();
    }

    // 2. Um byte alterado, assinatura ausente e redirecionamento ------------------------------------------------------
    const tampered = Buffer.from(testConfig);
    tampered[tampered.indexOf("BRASILIA")] = "G".charCodeAt(0);
    for (const [name, scenario] of [
      ["um byte alterado", signedTest({ config: tampered })],
      ["assinatura de outra chave", signedTest({ signature: Buffer.from(JSON.stringify({ schema_version: 1, key_id: testKeyId,
        algorithm: "ed25519", signature: crypto.sign(null, testConfig, crypto.generateKeyPairSync("ed25519").privateKey).toString("base64") })) })],
      ["assinatura ausente", { supportJs: testSupportJs, api: (p) => p.endsWith(".sig") ? { status: 404, body: "" } : { status: 200, body: testConfig } }],
      ["redirecionamento", { supportJs: testSupportJs, api: () => ({ status: 302, headers: { location: "https://evil.example/support.json" } }) }],
      ["JSON com campo desconhecido", (() => {
        const doc = JSON.parse(testConfig); doc.paypal = { enabled: false };
        const raw = Buffer.from(JSON.stringify(doc)); return signedTest({ config: raw, signature: sign(raw) });
      })()]
    ]) {
      // O Playwright não consegue simular resposta 3xx no WebKit (route.fulfill recusa); esse caso roda no Chromium,
      // no Firefox e no teste do núcleo. Fica registrado como não executado, nunca como aprovado.
      if (name === "redirecionamento" && ENGINE === "webkit") {
        console.log("# não executado no WebKit: recusado (redirecionamento) — o Playwright não simula 3xx neste motor");
        continue;
      }
      const { context, log } = await newContext(browser, scenario);
      const page = await openSupport(context);
      assert.equal(await page.textContent("#support-status"), UNAVAILABLE, name);
      assert.equal(await page.isVisible("#support-pix"), false, name);
      assert.equal(await page.isVisible("#support-links"), false, name);
      assert.equal(await page.textContent(".site-nav-support"), "♥ Apoie o projeto");
      if (name === "um byte alterado") await screenshot(page, "apoie-indisponivel");
      assert.deepEqual(log.errors.filter((e) => !/Failed to load resource|ERR_|status of (302|404)/.test(e)), [], name);
      await context.close();
      ok("recusado (" + name + "): \"Contribuições temporariamente indisponíveis\" e o resto da página segue normal");
    }

    // 3. Bytes reais publicados, support.js sem alteração (chave de produção) ------------------------------------------
    {
      const real = { api: (p) => ({ status: 200, contentType: TYPES[".json"],
        body: fs.readFileSync(path.join(ROOT, p === "/api/support.json" ? "api/support.json" : "api/support.json.sig")) }) };
      const { context, log } = await newContext(browser, real);
      const page = await openSupport(context);
      assert.equal(await page.textContent("#support-status"), "");
      assert.equal(await page.isVisible("#support-pix"), true);
      assert.equal(await page.isVisible("#support-bmc"), true);
      assert.equal(await page.isVisible("#support-sponsors"), false);
      await page.click("#support-amounts button:nth-child(1)");
      assert.equal(await page.textContent("#support-beneficiary"), "Alex Rodrigues — BRASILIA");
      const payload = await page.inputValue("#support-payload");
      assert.match(payload, /^000201.*5802BR5914Alex Rodrigues6008BRASILIA.*6304[0-9A-F]{4}$/);
      assert.ok(payload.includes("540510.00"));
      const rows = S.pix.qrRows(payload);
      assert.deepEqual(await canvasRows(page, rows.length), rows);
      await screenshot(page, "apoie-config-publicada");
      if (SCREENS) fs.writeFileSync(path.join(SCREENS, "apoie-config-publicada-qr.png"),
        Buffer.from((await page.evaluate(() => document.getElementById("support-qr").toDataURL("image/png"))).split(",")[1], "base64"));
      assert.deepEqual(log.blocked, []);
      assert.deepEqual(log.errors, []);
      await context.close();
      ok("configuração publicada (bytes reais de api/, chave de produção): Pix e Buy Me a Coffee; GitHub Sponsors oculto");
    }

    // 4. As demais páginas não consultam a configuração de apoio -------------------------------------------------------
    {
      const second = await newContext(browser, { api: () => ({ status: 500, body: "" }) });
      const p2 = await second.context.newPage();
      for (const route of ["/", "/sobre", "/mesh", "/contato", "/speed"]) {
        await p2.goto(ORIGIN + route);
        await p2.waitForLoadState("load");
        assert.equal(await p2.textContent(".site-nav-support"), "♥ Apoie o projeto", route);
      }
      assert.equal(await p2.getAttribute(".about-support a", "href").catch(() => null), null);
      await p2.goto(ORIGIN + "/sobre");
      assert.equal(await p2.getAttribute(".about-support a", "href"), "/apoie");
      assert.equal(second.log.api.length, 0);
      await second.context.close();
      ok("início, Sobre, Mesh, Contato e Speed não consultam a configuração; só /apoie consulta");
    }
  } finally {
    await browser.close();
  }
  console.log("\n" + results.length + " verificações de interface passaram.");
})().catch((error) => { console.error(error); process.exit(1); });
