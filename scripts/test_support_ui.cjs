/* PT2VHF Support: teste da página /support num Chromium de verdade (Playwright).

   O site é servido a partir dos arquivos deste repositório, interceptando https://www.pt2vhf.com/ (nada sai para a
   rede; qualquer outro endereço é recusado e anotado). Cenários:
   1. configuração assinada por uma chave DESCARTÁVEL (TEST-ONLY), gerada na hora e nunca gravada: para isso, e só
      neste teste, o support.js servido troca a chave embutida pela de teste. Tela da v0.7.1 da referência: só a
      chave Pix escrita ao lado de "Chave Pix" (sem botão de copiar), a marca Pix, a faixa Verde Pix e os links lado a lado; temas claro e escuro;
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
// Cabeçalhos que o .htaccess manda junto com support.html (CSP etc.): o teste serve exatamente os mesmos.
const htaccess = fs.readFileSync(path.join(ROOT, ".htaccess"), "utf8");
const filesBlock = /<Files "support\.html">([\s\S]*?)<\/Files>/.exec(htaccess);
assert.ok(filesBlock, ".htaccess sem os cabeçalhos da página /support");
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

async function newContext(browser, scenario, colorScheme) {
  const context = await browser.newContext({ locale: "pt-BR", colorScheme: colorScheme || "light" });
  // Só o Chromium deixa o teste ler a área de transferência; nos outros, confere-se a mensagem.
  await context.addCookies([{ name: "probe", value: "nao-deve-sair", domain: "www.pt2vhf.com", path: "/", secure: true }]);
  const log = { requests: [], blocked: [], api: [], errors: [], console: [] };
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
      headers: path.basename(file) === "support.html" ? PAGE_HEADERS : {}, body: fs.readFileSync(file) });
  });
  context.on("page", (page) => {
    page.on("pageerror", (e) => log.errors.push(String(e)));
    page.on("console", (m) => { log.console.push(m.text()); if (m.type() === "error") log.errors.push(m.text()); if (process.env.SUPPORT_UI_VERBOSE) console.log("[console]", m.type(), m.text()); });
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
  await page.goto(ORIGIN + "/support");
  await page.waitForFunction(() => {
    const s = document.getElementById("support-status");
    return s && !/Verificando/.test(s.textContent);
  });
  return page;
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
      assert.equal(await page.getAttribute("#support-bmc", "href"), "https://buymeacoffee.com/pt2vhf");
      assert.equal(await page.getAttribute("#support-sponsors", "href"), "https://github.com/sponsors/alexpmr");
      assert.equal(await page.textContent("#support-bmc .support-host"), "buymeacoffee.com");
      assert.equal(await page.textContent("#support-sponsors .support-host"), "github.com");
      assert.equal(await page.getAttribute("#support-site", "href"), "https://www.pt2vhf.com");
      assert.equal(await page.textContent(".site-nav-support"), "Apoie o projeto");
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

      // O Pix é só a chave, escrita ao lado de "Chave Pix" (sem campo nem botão de copiar), e o beneficiário, num bloco
      // com a faixa Verde Pix.
      const shape = await page.evaluate(() => {
        const $ = (id) => document.getElementById(id), pixBox = $("support-pix");
        return { key: $("support-pix-key").textContent, beneficiary: $("support-beneficiary").textContent,
          copy: ["support-copy", "support-copy-status"].filter((id) => $(id)), title: $("support-pix-title").textContent,
          keyInTitle: $("support-pix-title").contains($("support-pix-key")),
          sameLine: Math.abs($("support-pix-key").getBoundingClientRect().top - $("support-pix-title").querySelector("span").getBoundingClientRect().top) < 4,
          gone: ["support-amounts", "support-custom", "support-custom-go", "support-range", "support-result", "support-qr",
            "support-payload", "support-save", "support-amount-text", "support-copy", "support-copy-status"].filter((id) => $(id)),
          extra: pixBox.querySelectorAll("ol, canvas, input, textarea, select").length,
          buttons: pixBox.querySelectorAll("button").length,
          accent: getComputedStyle(pixBox).borderLeftColor, accentWidth: getComputedStyle(pixBox).borderLeftWidth,
          mono: /mono|consolas|menlo|courier/i.test(getComputedStyle($("support-pix-key")).fontFamily),
          intro: Array.from($("support-intro").children).map((e) => [e.tagName, e.textContent]),
          others: $("support-links-title").textContent };
      });
      assert.deepEqual([shape.key, shape.beneficiary, shape.copy, shape.title, shape.keyInTitle, shape.sameLine],
        [TEST_PIX_KEY, "TESTE NAO USAR — BRASILIA", [], "Chave Pix: " + TEST_PIX_KEY, true, true], JSON.stringify(shape));
      assert.deepEqual([shape.gone, shape.extra, shape.buttons], [[], 0, 0], "só a chave, sem botão: " + JSON.stringify(shape));
      assert.deepEqual([shape.accent, shape.accentWidth], ["rgb(119, 182, 168)", "4px"], "faixa Verde Pix (#77B6A8)");
      assert.equal(shape.mono, true, "chave em letra monoespaçada");
      assert.deepEqual(shape.intro, [
        ["STRONG", "Todos os aplicativos PT2VHF são 100% gratuitos, sem publicidade, assinaturas obrigatórias ou limitações de funcionalidades."],
        ["SPAN", "Sua contribuição voluntária ajuda a manter a infraestrutura, os equipamentos de teste e o desenvolvimento de novas funcionalidades."]]);
      assert.equal(shape.others, "Outras formas de contribuir");
      ok("Pix: chave (texto puro) ao lado de \"Chave Pix\", sem campo nem botão de copiar; beneficiário e aviso; sem valores, QR Code nem Copia e Cola");

      // Chave de teste ≠ chave do QR Code estático: nada de QR Code (nem a imagem é baixada); a chave fica em texto.
      const noQr = await page.evaluate(() => { const q = document.getElementById("support-pix-qr");
        return { hidden: q.hidden, src: q.getAttribute("src"), shown: q.getBoundingClientRect().height,
          titleHidden: document.getElementById("support-pix-title").classList.contains("sr-only") }; });
      assert.deepEqual(noQr, { hidden: true, src: null, shown: 0, titleHidden: false }, JSON.stringify(noQr));
      assert.ok(!log.requests.some((u) => u.includes("pix-qr")), "imagem do QR Code baixada sem a chave certa");
      ok("chave da configuração diferente da do QR Code: o QR Code não aparece nem é baixado; a chave fica em texto");

      // Outras formas de contribuir: blocos lado a lado (ícone, nome, descrição e servidor de destino).
      const boxes = await page.evaluate(() => ["support-bmc", "support-sponsors"].map((id) => {
        const r = document.getElementById(id).getBoundingClientRect();
        return { top: Math.round(r.top), left: Math.round(r.left), icon: document.querySelector("#" + id + " .support-link-icon") !== null };
      }));
      assert.equal(boxes[0].top, boxes[1].top, "lado a lado: " + JSON.stringify(boxes));
      assert.ok(boxes[1].left > boxes[0].left && boxes.every((b) => b.icon), JSON.stringify(boxes));
      ok("Buy Me a Coffee e GitHub Sponsors lado a lado, com ícone, descrição e servidor de destino");
      await screenshot(page, "apoie-teste-claro");

      // Link: conferido de novo no clique e aberto em nova aba, sem acesso à página de origem.
      const [popup] = await Promise.all([context.waitForEvent("page"), page.click("#support-bmc")]);
      await popup.waitForLoadState();
      assert.equal(popup.url(), "https://buymeacoffee.com/pt2vhf");
      assert.equal(await popup.evaluate(() => window.opener), null);
      await popup.close();
      ok("Buy Me a Coffee abre em nova aba no endereço exato, sem window.opener");

      // Armazenamento: só cache e estado; nada em sessionStorage. Logs: nunca a chave Pix.
      const stored = await page.evaluate(() => Object.keys(localStorage).sort());
      assert.deepEqual(stored, ["pt2vhf-support-cache", "pt2vhf-support-state"]);
      assert.equal(await page.evaluate(() => sessionStorage.length), 0);
      assert.ok(!log.console.join("\n").includes(TEST_PIX_KEY), "chave Pix no console");
      ok("navegador guarda só a configuração assinada e o estado; a chave Pix não vai para o console");

      // Idiomas: a troca do menu reescreve a página.
      await page.click("#languageQuickCurrent");
      await page.click('.language-quick-option[data-language="en"]');
      await page.waitForFunction(() => document.title === "Support the project — PT2VHF");
      assert.equal(await page.textContent(".site-nav-support"), "Support the project");
      assert.equal(await page.textContent("#support-pix-title"), "Pix key: " + TEST_PIX_KEY);
      assert.equal(await page.textContent("#support-pix-key"), TEST_PIX_KEY, "a chave não é traduzida");
      const titles = {};
      for (const lang of ["es", "fr", "de", "it", "zh", "pt"]) {
        await page.click("#languageQuickCurrent");
        await page.click('.language-quick-option[data-language="' + lang + '"]');
        await page.waitForFunction((l) => document.documentElement.lang.slice(0, 2) === l, lang);
        titles[lang] = await page.title();
        assert.ok((await page.textContent(".support-warning")).length > 20);
        assert.equal((await page.$$eval("#support-intro > *", (e) => e.length)), 2, lang);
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
      await page.waitForFunction(() => document.getElementById("support-pix-key").textContent !== "");
      assert.equal(log.api.length, before);
      ok("recarga dentro de 1 h usa o cache revalidado, sem nova consulta");

      assert.deepEqual(log.blocked, []);
      assert.deepEqual(log.errors, []);
      await context.close();
    }

    // 1b. Tema escuro: faixa Verde Pix; celular sem rolagem horizontal --------------------------
    {
      const { context, log } = await newContext(browser, signedTest(), "dark");
      const page = await openSupport(context);
      const dark = await page.evaluate(() => ({ body: getComputedStyle(document.body).backgroundColor,
        accent: getComputedStyle(document.getElementById("support-pix")).borderLeftColor }));
      assert.notEqual(dark.body, "rgb(255, 255, 255)", "tema escuro ativo: " + JSON.stringify(dark));
      assert.equal(dark.accent, "rgb(119, 182, 168)");
      await screenshot(page, "apoie-teste-escuro");
      await page.setViewportSize({ width: 360, height: 780 });
      await screenshot(page, "apoie-teste-escuro-celular");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 1);
      assert.deepEqual(log.errors, []);
      await context.close();
      ok("tema escuro (faixa Verde Pix) e celular de 360 px sem rolagem horizontal");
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
      assert.equal(await page.textContent(".site-nav-support"), "Apoie o projeto");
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
      const published = JSON.parse(fs.readFileSync(path.join(ROOT, "api/support.json"), "utf8"));
      assert.equal(await page.textContent("#support-pix-key"), published.pix.key, "chave da configuração publicada");
      assert.equal(await page.textContent("#support-beneficiary"), published.pix.merchant_name + " — " + published.pix.merchant_city);
      // Chave publicada = chave do QR Code: a imagem (marca Pix, QR Code e chave) substitui o título visível.
      await page.waitForFunction(() => { const q = document.getElementById("support-pix-qr"); return q.complete && q.naturalWidth > 0; });
      const qr = await page.evaluate(() => { const q = document.getElementById("support-pix-qr"), r = q.getBoundingClientRect(),
        title = document.getElementById("support-pix-title");
        return { hidden: q.hidden, src: q.getAttribute("src"), alt: q.alt, width: r.width,
          ratio: Math.abs(r.width / r.height - q.naturalWidth / q.naturalHeight), titleHidden: title.classList.contains("sr-only"),
          titleHeight: title.getBoundingClientRect().height, title: title.textContent,
          first: q.parentElement.firstElementChild === title && title.nextElementSibling === q }; });
      assert.deepEqual([qr.hidden, qr.alt, qr.titleHidden, qr.title, qr.first],
        [false, "QR Code Pix", true, "Chave Pix: " + published.pix.key, true], JSON.stringify(qr));
      assert.match(qr.src, /^\/assets\/img\/pix-qr\.webp\?v=\d+$/);
      assert.ok(qr.width === 300 && qr.ratio < 0.02 && qr.titleHeight <= 1, JSON.stringify(qr));
      assert.equal(await page.$("#support-pix-mark"), null, "marca Pix antiga");
      await screenshot(page, "apoie-config-publicada");
      await page.setViewportSize({ width: 360, height: 780 });
      await screenshot(page, "apoie-config-publicada-celular");
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth) <= 1, "rolagem no celular");
      assert.ok(await page.evaluate(() => document.getElementById("support-pix-qr").getBoundingClientRect().width) <= 300);
      assert.deepEqual(log.blocked, []);
      assert.deepEqual(log.errors, []);
      await context.close();
      ok("configuração publicada (bytes reais de api/, chave de produção): QR Code Pix (mesma chave) e Buy Me a Coffee; GitHub Sponsors oculto");
    }

    // 3b. Menu e idioma: "Apoie o projeto" fica ao lado de Contato, no mesmo nível e com o mesmo estilo; o idioma
    //     escolhido em outra página vale para o item do menu e para a página /support inteira.
    {
      const { context, log } = await newContext(browser, signedTest());
      const page = await context.newPage();
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(ORIGIN + "/support");
      await page.waitForFunction(() => document.getElementById("support-pix-key").textContent !== "");
      const visibleTexts = () => page.evaluate(() => {
        const out = [], walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const text = n.textContent.replace(/\s+/g, " ").trim(), el = n.parentElement;
          if (!text || el.closest("script, style, noscript, [translate=no], .language-quick-switch")) continue;
          if (el.closest("[hidden]") || getComputedStyle(el).display === "none") continue;
          out.push(text);
        }
        return out;
      });
      const portuguese = new Set((await visibleTexts()).filter((t) => /[a-zà-ú]{4}/i.test(t)));
      const NAMES = new Set(["PT2VHF", "APRS Client", "APRS Android", "Prop Tool", "Mesh Analyzer", "Mesh Mapper", "SAT Tool", "SAT Tool Android", "SDR Tool",
        "Prog Tool", "QSL Manager", "Speed Alert", "Sonde Finder", "CW Decoder", "Repetidoras", "buymeacoffee.com", "github.com",
        "www.pt2vhf.com", "73 de PT2VHF"]);
      const navStyle = (selector) => page.evaluate((sel) => {
        const el = document.querySelector(sel), st = getComputedStyle(el), r = el.getBoundingClientRect();
        return { top: Math.round(r.top), height: Math.round(r.height), parent: el.parentElement.id, color: st.color,
          fontSize: st.fontSize, fontWeight: st.fontWeight, padding: st.padding, border: st.borderTopWidth, bg: st.backgroundColor };
      }, selector);
      for (const lang of ["en", "es", "fr", "de", "it", "zh", "pl", "ms", "hu", "tr", "cs", "id", "th"]) {
        await page.goto(ORIGIN + "/contato");
        await page.click("#languageQuickCurrent");
        await page.click('.language-quick-option[data-language="' + lang + '"]');
        await page.waitForFunction((l) => document.documentElement.lang.slice(0, 2) === l, lang);
        // Mesmo nível dos outros itens: mesma linha, mesmo pai (o <nav>), mesmo estilo de um item comum (Sobre, já que
        // aqui Contato é a página atual), logo à direita de Contato.
        const regular = await navStyle(".site-nav-about"), support = await navStyle(".site-nav-support");
        assert.deepEqual(support, regular, lang + ": estilo do item diferente dos demais itens do menu");
        assert.equal(await page.evaluate(() => document.querySelector(".site-nav-contact").nextElementSibling.className), "site-nav-support");
        const label = await page.textContent(".site-nav-support");
        // Ícone de coração antes do texto do item (vermelho, o mesmo do título da página), em qualquer idioma.
        const heart = await page.evaluate(() => {
          const el = document.querySelector(".site-nav-support"), st = getComputedStyle(el, "::before");
          return { content: st.content, color: st.color, display: st.display, labelColor: getComputedStyle(el).color };
        });
        assert.match(heart.content, /^"♥"/, lang + ": sem coração antes do item: " + JSON.stringify(heart));
        assert.deepEqual([heart.color, heart.display === "none"], ["rgb(229, 72, 77)", false], lang + JSON.stringify(heart));
        assert.ok(!label.includes("♥"), lang + ": coração duplicado no texto");
        assert.notEqual(label, "Apoie o projeto", lang + ": menu não traduzido");
        await page.click(".site-nav-support");
        await page.waitForURL(ORIGIN + "/support");
        await page.waitForFunction(() => document.getElementById("support-pix-key").textContent !== "");
        assert.equal(await page.evaluate(() => document.documentElement.lang.slice(0, 2)), lang);
        assert.equal(await page.textContent(".site-nav-support"), label);
        const left = (await visibleTexts()).filter((t) => portuguese.has(t) && !NAMES.has(t));
        assert.deepEqual(left, [], lang + ": texto em português na página /support");
        assert.notEqual(await page.title(), "Apoie o projeto — PT2VHF", lang);
        // Na própria /support, o destaque de página atual é o mesmo que Contato tem em /contato.
        const current = await navStyle(".site-nav-support");
        await page.goto(ORIGIN + "/contato");
        assert.deepEqual(current, await navStyle(".site-nav-contact"), lang + ": destaque de página atual diferente");
      }
      assert.deepEqual(log.errors, []);
      await context.close();
      ok("menu: Apoie o projeto ao lado de Contato, mesmo nível e estilo; idioma escolhido vale para o menu e a página /support inteira (13 idiomas)");
    }

    // 4. As demais páginas não consultam a configuração de apoio -------------------------------------------------------
    {
      const second = await newContext(browser, { api: () => ({ status: 500, body: "" }) });
      const p2 = await second.context.newPage();
      for (const route of ["/", "/sobre", "/mesh", "/contato", "/speed"]) {
        await p2.goto(ORIGIN + route);
        await p2.waitForLoadState("load");
        assert.equal(await p2.textContent(".site-nav-support"), "Apoie o projeto", route);
      }
      assert.equal(await p2.getAttribute(".about-support a", "href").catch(() => null), null);
      await p2.goto(ORIGIN + "/sobre");
      assert.equal(await p2.getAttribute(".about-support a", "href"), "/support");
      assert.equal(second.log.api.length, 0);
      await second.context.close();
      ok("início, Sobre, Mesh, Contato e Speed não consultam a configuração; só /support consulta");
    }
  } finally {
    await browser.close();
  }
  console.log("\n" + results.length + " verificações de interface passaram.");
})().catch((error) => { console.error(error); process.exit(1); });
