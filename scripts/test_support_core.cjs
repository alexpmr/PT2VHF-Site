/* PT2VHF Support no site: assinatura Ed25519, JSON estrito, esquema, endereços, rollback, cache, falha segura e
   download. Porte de tests/test_support_core.py (PT2VHF Mesh Analyzer v0.7.0) para o módulo assets/js/support.js.

   Todas as chaves usadas aqui são DESCARTÁVEIS (TEST-ONLY): geradas em memória pela Web Crypto a cada execução e
   nunca gravadas. Não são chaves de produção. Nenhum teste acessa a rede nem realiza pagamento.
   Rodar: node --test scripts/test_support_core.cjs */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const nodeCrypto = require("node:crypto");
const { execFileSync } = require("node:child_process");

const ROOT = path.resolve(__dirname, "..");
const S = require(path.join(ROOT, "assets/js/support.js"));
const { trust, strictJson, schema, urls, signature, client, Store, SupportService, SecurityError, TransportError } = S;
const subtle = globalThis.crypto.subtle;

const NOW = 1_800_000_000; // 2027-01-15T08:00:00Z
const ISO = (ts) => new Date(ts * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
// Chave Pix fictícia de teste (domínio reservado .invalid): não pertence a ninguém.
const TEST_PIX_KEY = "teste-nao-usar@example.invalid";
const UNAVAILABLE = "Contribuições temporariamente indisponíveis. As demais funcionalidades permanecem operacionais.";
const bytes = (text) => new TextEncoder().encode(text);
const b64 = (u8) => Buffer.from(u8).toString("base64");

/** Chave Ed25519 de teste, descartável (TEST-ONLY). */
class TestKey {
  static async create() {
    const key = new TestKey();
    key.pair = await subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
    key.publicRaw = new Uint8Array(await subtle.exportKey("raw", key.pair.publicKey));
    key.keyId = nodeCrypto.createHash("sha256").update(key.publicRaw).digest("hex").slice(0, 16);
    key.trusted = { [key.keyId]: b64(key.publicRaw) };
    return key;
  }
  async rawSignature(raw) { return new Uint8Array(await subtle.sign({ name: "Ed25519" }, this.pair.privateKey, raw)); }
  async sign(raw, keyId, algorithm = "ed25519") {
    return bytes(JSON.stringify({ schema_version: 1, key_id: keyId || this.keyId, algorithm,
      signature: b64(await this.rawSignature(raw)) }));
  }
}

// Exemplo de estrutura dado na especificação do PT2VHF Support (tudo desabilitado).
const SPEC_EXAMPLE = {
  schema_version: 1, config_version: 1, issued_at: "2026-12-02T00:00:00Z", expires_at: "2027-01-01T00:00:00Z",
  enabled: true,
  pix: { enabled: false, key: "", merchant_name: "", merchant_city: "BRASILIA", currency: "BRL",
    suggested_amounts: [10, 25, 50, 100] },
  buy_me_a_coffee: { enabled: false, url: "" },
  github_sponsors: { enabled: false, url: "https://github.com/sponsors/alexpmr" }
};
function documentOf({ version = 1, issued = NOW - 3600, expires = NOW + 30 * 86400, enabled = true, ...methods } = {}) {
  return Object.assign({
    schema_version: 1, config_version: version, issued_at: ISO(issued), expires_at: ISO(expires), enabled,
    pix: { enabled: true, key: TEST_PIX_KEY, merchant_name: "TESTE NAO USAR", merchant_city: "BRASILIA",
      currency: "BRL", suggested_amounts: [10, 25, 50, 100] },
    buy_me_a_coffee: { enabled: false, url: "" },
    github_sponsors: { enabled: true, url: "https://github.com/sponsors/alexpmr" }
  }, methods);
}
const encode = (doc) => bytes(JSON.stringify(doc, null, 1));
const clone = (value) => JSON.parse(JSON.stringify(value));

async function rejects(promise, code, message) {
  await assert.rejects(promise, (e) => {
    assert.ok(e instanceof SecurityError, (message || "") + " esperava SecurityError, veio " + e);
    if (code) assert.equal(e.code, code, message);
    return true;
  });
}
function throwsSecurity(fn, code, message) {
  assert.throws(fn, (e) => {
    assert.ok(e instanceof SecurityError, (message || "") + " esperava SecurityError, veio " + e);
    if (code) assert.equal(e.code, code, message);
    return true;
  }, message);
}

// ------------------------------------------------------------------------------------------------ âncoras fixas ---

test("âncoras: chaves confiáveis = exatamente a chave pública de produção; revogadas = vazia", async () => {
  assert.deepEqual({ ...trust.TRUSTED_KEYS }, { c166fd0e203c8a4c: "wq5Jb4iLSJ4G1O1eb8aH+rUFa2HTVQFMLYbb8PUE9GQ=" });
  assert.deepEqual([...trust.REVOKED_KEY_IDS], []);
  assert.ok(Object.isFrozen(trust.TRUSTED_KEYS) && Object.isFrozen(trust.REVOKED_KEY_IDS) && Object.isFrozen(trust));
  // O key_id é recalculado: 16 primeiros dígitos hexadecimais do SHA-256 da chave pública (32 bytes).
  for (const [id, encoded] of Object.entries(trust.TRUSTED_KEYS)) {
    const raw = Buffer.from(encoded, "base64");
    assert.equal(raw.length, 32);
    assert.equal(Buffer.from(raw).toString("base64"), encoded);
    assert.equal(nodeCrypto.createHash("sha256").update(raw).digest("hex").slice(0, 16), id);
    assert.equal(await signature.keyId(new Uint8Array(raw)), id);
  }
  assert.equal(trust.ALGORITHM, "ed25519");
  assert.equal(trust.CONFIG_URL, "https://www.pt2vhf.com/api/support.json");
  assert.equal(trust.SIGNATURE_URL, trust.CONFIG_URL + ".sig");
  assert.equal(trust.MAX_CONFIG_BYTES, 16384);
  assert.equal(trust.MAX_SIGNATURE_BYTES, 1024);
  assert.equal(trust.TIMEOUT_MS, 8000);
  assert.equal(trust.CACHE_MAX_AGE_SECONDS, 24 * 3600);
  assert.equal(trust.REFRESH_AFTER_SECONDS, 3600);
  assert.equal(trust.MAX_VALIDITY_SECONDS, 366 * 86400);
  assert.equal(trust.CLOCK_TOLERANCE_SECONDS, 4 * 3600);
  assert.deepEqual([trust.BACKOFF_BASE_SECONDS, trust.BACKOFF_MAX_SECONDS], [60, 3600]);
  assert.deepEqual([trust.SITE_URL, trust.GITHUB_SPONSORS_URL, trust.BUYMEACOFFEE_URL],
    ["https://www.pt2vhf.com", "https://github.com/sponsors/alexpmr", "https://buymeacoffee.com/pt2vhf"]);
});

test("a configuração publicada no repositório é verificada pela chave embutida (bytes reais de api/)", async () => {
  const config = new Uint8Array(fs.readFileSync(path.join(ROOT, "api/support.json")));
  const sig = new Uint8Array(fs.readFileSync(path.join(ROOT, "api/support.json.sig")));
  assert.equal(await signature.verify(config, sig), "c166fd0e203c8a4c");
  const parsed = schema.validateConfig(strictJson.parse(config, trust.MAX_CONFIG_BYTES));
  assert.equal(parsed.config_version, 1);
  const changed = new Uint8Array(config);
  changed[changed.length - 3] ^= 1;
  await rejects(signature.verify(changed, sig), "bad_signature");
});

// ----------------------------------------------------------------------------------------------------- assinatura ---

test("assinatura válida devolve o key_id", async () => {
  const key = await TestKey.create(), raw = encode(documentOf());
  assert.equal(await signature.verify(raw, await key.sign(raw), key.trusted, []), key.keyId);
});

test("um byte alterado é recusado", async () => {
  const key = await TestKey.create(), raw = encode(documentOf()), sig = await key.sign(raw);
  const text = new TextDecoder().decode(raw);
  for (const tampered of [bytes(text + " "), bytes(text.replace("BRASILIA", "GOIANIA ")), raw.slice(0, -1)]) {
    await rejects(signature.verify(tampered, sig, key.trusted, []), "bad_signature");
  }
  for (let i = 0; i < raw.length; i += 97) {
    const flipped = new Uint8Array(raw);
    flipped[i] ^= 0x01;
    await rejects(signature.verify(flipped, sig, key.trusted, []), "bad_signature", "byte " + i);
  }
});

test("chave desconhecida, chave errada sob key_id confiável e chave revogada", async () => {
  const key = await TestKey.create(), other = await TestKey.create(), raw = encode(documentOf());
  await rejects(signature.verify(raw, await other.sign(raw), key.trusted, []), "unknown_key");
  await rejects(signature.verify(raw, await other.sign(raw, key.keyId), key.trusted, []), "bad_signature");
  await rejects(signature.verify(raw, await key.sign(raw), key.trusted, [key.keyId]), "revoked_key");
});

test("só Ed25519 é aceito; o arquivo não escolhe o algoritmo", async () => {
  const key = await TestKey.create(), raw = encode(documentOf());
  for (const algorithm of ["none", "ED25519", "hmac-sha256", "rsa", "", "EdDSA"]) {
    await rejects(signature.verify(raw, await key.sign(raw, null, algorithm), key.trusted, []), "signature_format", algorithm);
  }
});

test("arquivos de assinatura malformados", async () => {
  const key = await TestKey.create(), raw = encode(documentOf());
  const good = JSON.parse(new TextDecoder().decode(await key.sign(raw)));
  const bad = [new Uint8Array(0), bytes("not json"), bytes("[]"), bytes("{}"), bytes(JSON.stringify({ ...good, extra: 1 })),
    bytes(JSON.stringify({ ...good, signature: "AAAA" })), bytes(JSON.stringify({ ...good, signature: good.signature + "\n" })),
    bytes(JSON.stringify({ ...good, signature: " " + good.signature })), bytes(JSON.stringify({ ...good, signature: "*".repeat(88) })),
    bytes(JSON.stringify({ ...good, signature: good.signature.replace(/==$/, "") })),
    bytes(JSON.stringify({ ...good, key_id: "../../etc" })), bytes(JSON.stringify({ ...good, key_id: good.key_id.toUpperCase() })),
    bytes(JSON.stringify({ ...good, schema_version: 2 })), bytes(JSON.stringify({ ...good, schema_version: true })),
    bytes(JSON.stringify({ ...good, signature: null })), bytes(" ".repeat(trust.MAX_SIGNATURE_BYTES + 1))];
  for (const sig of bad) await rejects(signature.verify(raw, sig, key.trusted, []), "signature_format", new TextDecoder().decode(sig.slice(0, 40)));
});

test("sem chave confiável nada é verificado; várias chaves permitem rotação", async () => {
  const key = await TestKey.create(), next = await TestKey.create(), raw = encode(documentOf());
  await rejects(signature.verify(raw, await key.sign(raw), {}, []));
  const both = { ...key.trusted, ...next.trusted };
  assert.equal(await signature.verify(raw, await next.sign(raw), both, []), next.keyId);
  assert.equal(await signature.verify(raw, await key.sign(raw), both, []), key.keyId);
});

test("chave embutida com key_id que não corresponde é recusada", async () => {
  const key = await TestKey.create(), other = await TestKey.create(), raw = encode(documentOf());
  // key_id de uma chave apontando para os bytes públicos de outra.
  await rejects(signature.verify(raw, await key.sign(raw), { [key.keyId]: b64(other.publicRaw) }, []), "trust");
  await rejects(signature.verify(raw, await key.sign(raw), { [key.keyId]: "AAAA" }, []), "trust");
});

// --------------------------------------------------------------------------------------------------- JSON estrito ---

const reject = (raw, message) => throwsSecurity(() => strictJson.parse(typeof raw === "string" ? bytes(raw) : raw, trust.MAX_CONFIG_BYTES), "json", message || String(raw).slice(0, 60));

test("JSON estrito: aceita objeto simples", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(strictJson.parse(bytes('{"a": 1, "b": ["x"]}'), 100))), { a: 1, b: ["x"] });
  assert.deepEqual(JSON.parse(JSON.stringify(strictJson.parse(bytes(' {"a":-0,"t":true,"f":false,"u":"\\u00e7\\ud83d\\ude00"} \n'), 100))),
    { a: 0, t: true, f: false, u: "ç😀" });
});

test("JSON estrito: chaves duplicadas", () => {
  reject('{"a": 1, "a": 2}');
  reject('{"m": {"enabled": false, "enabled": true}}');
  reject('{"a": 1, "\\u0061": 2}');
});

test("JSON estrito: tamanho, profundidade e forma", () => {
  reject("[1]");
  reject('"x"');
  reject("1");
  reject(" ".repeat(trust.MAX_CONFIG_BYTES + 1));
  reject("{}".slice(0, 1));
  reject('{"a":'.repeat(12) + "1" + "}".repeat(12));
  reject("[".repeat(50000) + "]".repeat(50000));
  reject('{"a": 1} {"b": 2}');
  reject('{"a": 1}x');
  reject('{"a": 1,}');
  reject("{'a': 1}");
  reject('{"a" 1}');
  reject('{"a": [1,]}');
  // Seis níveis ainda passam; o sétimo não.
  strictJson.parse(bytes('{"a":'.repeat(5) + "[1]" + "}".repeat(5)), 1000);
  reject('{"a":'.repeat(6) + "[1]" + "}".repeat(6));
});

test("JSON estrito: codificação e números", () => {
  reject(new Uint8Array([0xef, 0xbb, 0xbf, ...bytes('{"a": 1}')]), "BOM");
  reject(new Uint8Array([...bytes('{"a": "'), 0xff, ...bytes('"}')]), "UTF-8 inválido");
  reject(new Uint8Array([...bytes('{"a": "'), 0xc3, ...bytes('"}')]), "UTF-8 incompleto");
  for (const value of ["1.5", "1e3", "1E3", "-1.0", "NaN", "Infinity", "-Infinity", "99999999999999999999", "2147483648",
    "-2147483648", "01", "-", "+1", "0x10", "null", "undefined", "True"]) {
    reject('{"a": ' + value + "}", value);
  }
  assert.equal(strictJson.parse(bytes('{"a": 2147483647, "b": -2147483647}'), 100).b, -2147483647);
});

test("JSON estrito: caracteres de controle e invisíveis, em textos e em chaves", () => {
  for (const bad of ["\\u0000", "\\u001b", "\\u007f", "\\u0085", "\\u00ad", "\\u061c", "\\u200b", "\\u200e", "\\u202e",
    "\\u2028", "\\u2066", "\\ufeff", "\\ufff9", "\\ud800", "\\udc00"]) {
    reject('{"a": "x' + bad + 'y"}', bad);
    reject('{"k' + bad + '": 1}', bad);
  }
  reject('{"a": "x\ty"}', "TAB cru");
  reject('{"a": "x\u001by"}', "ESC cru");
  reject('{"a": "\\x41"}', "escape inválido");
});

test("JSON estrito: textos longos e itens demais", () => {
  reject(JSON.stringify({ a: "x".repeat(513) }));
  strictJson.parse(bytes(JSON.stringify({ a: "x".repeat(512) })), 2000);
  strictJson.parse(bytes(JSON.stringify({ a: "😀".repeat(512) })), 4000); // 512 caracteres, não 512 unidades UTF-16
  reject(JSON.stringify({ a: "😀".repeat(513) }));
  reject(JSON.stringify({ ["k".repeat(65)]: 1 }));
  reject(JSON.stringify({ a: Array.from({ length: 65 }, (_, i) => i) }));
  reject(JSON.stringify(Object.fromEntries(Array.from({ length: 65 }, (_, i) => ["k" + i, i]))));
});

test("JSON estrito: __proto__ e afins são só chaves comuns (sem poluir protótipos)", () => {
  const doc = strictJson.parse(bytes('{"__proto__": {"polluted": true}, "constructor": 1}'), 200);
  assert.equal(Object.getPrototypeOf(doc), null);
  assert.equal({}.polluted, undefined);
  assert.deepEqual(Object.keys(doc).sort(), ["__proto__", "constructor"]);
  // E o esquema recusa por serem campos desconhecidos.
  throwsSecurity(() => schema.validateConfig(strictJson.parse(bytes(JSON.stringify({ ...documentOf() }).replace("{", '{"__proto__":{},')), 20000)), "schema");
});

// --------------------------------------------------------------------------------------------------------- esquema ---

const parseDoc = (doc) => strictJson.parse(encode(doc), trust.MAX_CONFIG_BYTES);
const ok = (doc) => schema.validateConfig(parseDoc(doc));
const bad = (doc, code = "schema", message) => throwsSecurity(() => schema.validateConfig(parseDoc(doc)), code, message);

test("esquema: documento válido", () => {
  const config = ok(documentOf({ version: 7 }));
  assert.equal(config.config_version, 7);
  assert.equal(config.issued_at, NOW - 3600);
  assert.equal(config.methods.pix.key_type, "email");
  assert.deepEqual(config.methods.pix.amounts.map(S.pix.formatAmount), ["10.00", "25.00", "50.00", "100.00"]);
  assert.equal(config.methods.github_sponsors.url, "https://github.com/sponsors/alexpmr");
});

test("esquema: exemplo da especificação é válido e tudo desabilitado", () => {
  assert.deepEqual(clone(ok(clone(SPEC_EXAMPLE)).methods),
    { pix: { enabled: false }, buy_me_a_coffee: { enabled: false }, github_sponsors: { enabled: false } });
  const example = fs.readFileSync(path.join(ROOT, "docs/support/support.example.json"));
  const config = schema.validateConfig(strictJson.parse(new Uint8Array(example), trust.MAX_CONFIG_BYTES));
  assert.ok(Object.values(config.methods).every((m) => !m.enabled), "o exemplo não habilita nenhum meio");
});

test("esquema: chave geral desliga todos os meios", () => {
  const config = ok(documentOf({ enabled: false }));
  assert.equal(config.enabled, false);
  assert.ok(Object.values(config.methods).every((m) => !m.enabled));
});

test("esquema: campos desconhecidos, ausentes e de tipo errado", () => {
  const mutations = [(d) => { d.extra = 1; }, (d) => { delete d.pix; }, (d) => { d.schema_version = 2; },
    (d) => { d.schema_version = "1"; }, (d) => { d.enabled = "yes"; }, (d) => { delete d.enabled; }, (d) => { d.enabled = 1; },
    (d) => { d.config_version = 0; }, (d) => { d.config_version = true; }, (d) => { d.config_version = "3"; },
    (d) => { d.config_version = -1; }, (d) => { d.paypal = { enabled: false }; }, (d) => { d.pix = []; },
    (d) => { d.pix.enabled = "true"; }, (d) => { d.pix.html = "<b>"; }, (d) => { delete d.pix.currency; },
    (d) => { d.github_sponsors.enabled = 1; }, (d) => { d.github_sponsors = "https://github.com/sponsors/alexpmr"; }];
  for (const mutate of mutations) {
    const doc = documentOf();
    mutate(doc);
    bad(doc, "schema", mutate.toString());
  }
  throwsSecurity(() => schema.validateConfig(strictJson.parse(bytes('{"config_version": 2147483648}'), 100)), "json");
});

test("esquema: datas em UTC", () => {
  for (const [field, value] of [["issued_at", "2027-01-15"], ["issued_at", "2027-01-15T08:00:00+00:00"],
    ["expires_at", "2027-13-01T00:00:00Z"], ["expires_at", 1800000000], ["issued_at", "2027-01-15T08:00:00.000Z"],
    ["issued_at", "2027-02-30T00:00:00Z"], ["issued_at", "2027-01-15T24:00:00Z"], ["issued_at", "2027-01-15T08:60:00Z"],
    ["issued_at", "2027-01-15T08:00:60Z"], ["issued_at", "0000-01-15T08:00:00Z"], ["issued_at", "2027-01-15t08:00:00z"],
    ["issued_at", " 2027-01-15T08:00:00Z"]]) {
    const doc = documentOf();
    doc[field] = value;
    bad(doc, "schema", field + "=" + value);
  }
  bad(documentOf({ issued: NOW, expires: NOW }));                    // validade vazia
  bad(documentOf({ issued: NOW, expires: NOW - 1 }));                // vence antes de emitir
  bad(documentOf({ issued: NOW, expires: NOW + 400 * 86400 }));      // validade longa demais
  ok(documentOf({ issued: NOW, expires: NOW + 366 * 86400 }));       // exatamente 366 dias
  assert.equal(ok(documentOf({ issued: NOW - 3600 })).issued_at, NOW - 3600);
  const leap = documentOf();
  leap.issued_at = "2028-02-29T00:00:00Z";
  leap.expires_at = "2028-03-01T00:00:00Z";
  assert.equal(ok(leap).expires_at - ok(leap).issued_at, 86400);
});

test("esquema: meio desabilitado pode vir vazio", () => {
  const config = ok(documentOf({
    pix: { enabled: false, key: "", merchant_name: "", merchant_city: "", currency: "", suggested_amounts: [] },
    github_sponsors: { enabled: false, url: "" }
  }));
  assert.equal(config.methods.pix.enabled, false);
  assert.equal(config.methods.github_sponsors.enabled, false);
});

test("esquema: Pix habilitado precisa estar completo e correto", () => {
  for (const change of [{ key: "" }, { key: "123" }, { key: 123 }, { key: "52998224724" }, { merchant_name: "" },
    { merchant_name: "X".repeat(26) }, { merchant_name: "JOÃO" }, { merchant_name: "<script>" }, { merchant_city: "C".repeat(16) },
    { suggested_amounts: [] }, { suggested_amounts: Array.from({ length: 9 }, (_, i) => i + 1) }, { suggested_amounts: ["10"] },
    { suggested_amounts: [0] }, { suggested_amounts: [-10] }, { suggested_amounts: [10, 10] }, { suggested_amounts: [10001] },
    { suggested_amounts: [true] }, { suggested_amounts: "10" }, { currency: "USD" }, { currency: "brl" }, { currency: 986 }]) {
    const doc = documentOf();
    Object.assign(doc.pix, change);
    bad(doc, "pix", JSON.stringify(change));
  }
  // Ponto flutuante e null nem chegam ao esquema: o JSON estrito recusa antes.
  for (const raw of ['"suggested_amounts": [10.5', '"key": null']) {
    const text = JSON.stringify(documentOf(), null, 1).replace(/"suggested_amounts": \[\n?\s*10/, '"suggested_amounts": [10.5').replace('"key": "' + TEST_PIX_KEY + '"', raw.startsWith('"key"') ? '"key": null' : '"key": "' + TEST_PIX_KEY + '"');
    throwsSecurity(() => strictJson.parse(bytes(text), trust.MAX_CONFIG_BYTES), "json", raw);
  }
});

test("esquema: links habilitados só para os endereços permitidos", () => {
  bad(documentOf({ github_sponsors: { enabled: true, url: "https://github.com/sponsors/outro" } }), "url");
  bad(documentOf({ buy_me_a_coffee: { enabled: true, url: "https://buymeacoffee.com.evil.example/x" } }), "url");
  bad(documentOf({ buy_me_a_coffee: { enabled: true, url: "" } }), "url");
  const config = ok(documentOf({ buy_me_a_coffee: { enabled: true, url: "https://buymeacoffee.com/pt2vhf" } }));
  assert.deepEqual(clone(config.methods.buy_me_a_coffee), { enabled: true, url: "https://buymeacoffee.com/pt2vhf" });
  for (const other of ["https://buymeacoffee.com/exemplo", "https://www.buymeacoffee.com/pt2vhf", "https://buymeacoffee.com/pt2vhf/",
    "https://buymeacoffee.com/PT2VHF", "https://buymeacoffee.com/pt2vhf?ref=1", "http://buymeacoffee.com/pt2vhf"]) {
    bad(documentOf({ buy_me_a_coffee: { enabled: true, url: other } }), "url", other);
  }
});

test("validade: vencida, emitida no futuro e tolerância de relógio", () => {
  const config = ok(documentOf({ issued: NOW - 3600, expires: NOW + 3600 }));
  schema.checkValidity(config, NOW);
  throwsSecurity(() => schema.checkValidity(config, NOW + 3600), "expired");
  const future = ok(documentOf({ issued: NOW + trust.CLOCK_TOLERANCE_SECONDS + 60, expires: NOW + 86400 * 20 }));
  throwsSecurity(() => schema.checkValidity(future, NOW), "not_yet_valid");
  schema.checkValidity(ok(documentOf({ issued: NOW + 60, expires: NOW + 86400 })), NOW);
});

// ------------------------------------------------------------------------------------------------------ endereços ---

const KINDS = ["github_sponsors", "buy_me_a_coffee", "site"];
const refused = (kind, url) => assert.throws(() => urls.validate(kind, url), S.ValueError, kind + " " + String(url));

test("endereços: GitHub Sponsors exato", () => {
  assert.equal(urls.validate("github_sponsors", "https://github.com/sponsors/alexpmr"), "https://github.com/sponsors/alexpmr");
  for (const url of ["https://github.com/sponsors/alexpmr/", "https://github.com/sponsors/alexpmr?x=1", "https://github.com/sponsors/Alexpmr",
    "https://github.com/alexpmr", "https://www.github.com/sponsors/alexpmr", "http://github.com/sponsors/alexpmr",
    "https://github.com/sponsors/alexpmr#x", "https://github.com/sponsors/alexpmrx"]) refused("github_sponsors", url);
});

test("endereços: Buy Me a Coffee só o endereço confirmado", () => {
  assert.equal(urls.validate("buy_me_a_coffee", "https://buymeacoffee.com/pt2vhf"), "https://buymeacoffee.com/pt2vhf");
  for (const url of ["https://buymeacoffee.com/exemplo", "https://www.buymeacoffee.com/exemplo-1", "https://buymeacoffee.com/",
    "https://buymeacoffee.com", "https://buymeacoffee.com/a/b", "https://buymeacoffee.com/pt2vhf/x", "https://buymeacoffee.com/pt2vhfx",
    "https://buymeacoffee.com/exemplo?ref=1", "https://buymeacoffee.com/pt2vhf#x", "https://github.com/exemplo",
    "https://www.pt2vhf.com/exemplo"]) refused("buy_me_a_coffee", url);
});

test("endereços: hostis são recusados para qualquer meio (sem comparação por trecho)", () => {
  const hostile = [
    "http://buymeacoffee.com/pt2vhf", "HTTPS://buymeacoffee.com/pt2vhf", "https://user:pass@buymeacoffee.com/pt2vhf",
    "https://buymeacoffee.com@evil.example/pt2vhf", "https://buymeacoffee.com:8443/pt2vhf", "https://buymeacoffee.com:443/pt2vhf",
    "https://buymeacoffee.com.evil.example/pt2vhf", "https://evilbuymeacoffee.com/pt2vhf", "https://buymeacoffee.co/pt2vhf",
    "https://buymeacoffee.com./pt2vhf", "https://BUYMEACOFFEE.com/pt2vhf", "https://buymeacoffeе.com/pt2vhf",
    "https://xn--buymeacoffe-9fh.com/pt2vhf", "https://127.0.0.1/pt2vhf", "https://[::1]/pt2vhf", "https://localhost/pt2vhf",
    "https://2130706433/pt2vhf", "javascript:alert(1)", "file:///C:/Windows/system.ini", "data:text/html,<script>1</script>",
    "//buymeacoffee.com/pt2vhf", "buymeacoffee.com/pt2vhf", "https:/buymeacoffee.com/pt2vhf", "https://buymeacoffee.com/../pt2vhf",
    "https://buymeacoffee.com/%2e%2e/pt2vhf", "https://buymeacoffee.com\\@evil.example/pt2vhf", "https://buymeacoffee.com/pt2 vhf",
    "https://buymeacoffee.com/pt2vhf\n", " https://buymeacoffee.com/pt2vhf", "https://buymeacoffee.com/pt2vhf\u202e",
    "https://buymeacoffee.com/" + "a".repeat(300), "https://github.com/sponsors/alexpmr\u0000", "https://github.com//sponsors/alexpmr",
    "https://github.com/sponsors/./alexpmr", "https://www.pt2vhf.com.evil.example", "https://www.pt2vhf.com/", "https://pt2vhf.com",
    "", null, undefined, 5, ["https://buymeacoffee.com/pt2vhf"], { toString: () => "https://buymeacoffee.com/pt2vhf" }
  ];
  for (const url of hostile) for (const kind of KINDS) refused(kind, url);
});

test("endereços: site e meio desconhecido", () => {
  assert.equal(urls.validate("site", "https://www.pt2vhf.com"), "https://www.pt2vhf.com");
  refused("site", "https://pt2vhf.com.evil.example");
  for (const kind of ["paypal", "pix", "", null, "__proto__", "constructor", "toString"]) refused(kind, "https://www.pt2vhf.com");
});

// ------------------------------------------------------------------------------------------------------- serviço ---

class FakeServer {
  constructor() { this.files = {}; this.error = null; this.calls = []; }
  async publish(key, docOrRaw, signWith) {
    const raw = docOrRaw instanceof Uint8Array ? docOrRaw : encode(docOrRaw);
    this.files = { [trust.CONFIG_URL]: raw, [trust.SIGNATURE_URL]: await (signWith || key).sign(raw) };
    return raw;
  }
  get fetch() {
    return async (url, maxBytes) => {
      this.calls.push(url);
      if (this.error) throw this.error;
      if (!(url in this.files)) throw new TransportError("http", "404");
      return this.files[url];
    };
  }
}
class MemoryStorage {
  constructor() { this.items = new Map(); }
  getItem(k) { return this.items.has(k) ? this.items.get(k) : null; }
  setItem(k, v) { this.items.set(k, String(v)); }
  removeItem(k) { this.items.delete(k); }
}

async function context() {
  const ctx = { key: await TestKey.create(), server: new FakeServer(), storage: new MemoryStorage(), clock: [NOW], logs: [] };
  ctx.service = (options = {}) => new SupportService(Object.assign({
    fetch: ctx.server.fetch, now: () => ctx.clock[0], storage: ctx.storage, trusted: ctx.key.trusted, revoked: [],
    log: (level, message) => ctx.logs.push(level + " " + message)
  }, options));
  return ctx;
}
/** Abre a "tela": status, espera a busca em segundo plano terminar e devolve a situação final. */
async function settled(service) {
  await service.status();
  await service.idle();
  return service.status();
}
const anyEnabled = (status) => Object.values(status.methods).some((m) => m.enabled);

test("serviço: configuração válida habilita os meios", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const status = await settled(c.service());
  assert.ok(status.success && status.available);
  assert.equal(status.state, "ok");
  assert.deepEqual(status.methods.pix, { enabled: true, merchant_name: "TESTE NAO USAR", merchant_city: "BRASILIA",
    currency: "BRL", amounts: ["10.00", "25.00", "50.00", "100.00"], min_amount: "1.00", max_amount: "10000.00" });
  assert.deepEqual(status.methods.github_sponsors, { enabled: true, url: "https://github.com/sponsors/alexpmr" });
  assert.deepEqual(status.methods.buy_me_a_coffee, { enabled: false });
  assert.equal(status.site, "https://www.pt2vhf.com");
  assert.equal(status.message, undefined);
  assert.ok(!JSON.stringify(status).includes(TEST_PIX_KEY), "a situação nunca leva a chave Pix");
});

test("serviço: sem chave confiável embutida nada é buscado", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const status = await settled(c.service({ trusted: {} }));
  assert.equal(status.available, false);
  assert.equal(status.reason, "unconfigured");
  assert.deepEqual(c.server.calls, []);
  assert.ok(!anyEnabled(status));
});

test("serviço: navegador sem Ed25519 na Web Crypto não busca nada e fica indisponível", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const fakeSubtle = { importKey: async () => { throw Object.assign(new Error("x"), { name: "NotSupportedError" }); },
    digest: (...a) => subtle.digest(...a), verify: async () => true };
  const status = await settled(c.service({ subtle: fakeSubtle }));
  assert.deepEqual([status.available, status.reason, status.message], [false, "unsupported", UNAVAILABLE]);
  assert.deepEqual(c.server.calls, []);
  const none = await settled(c.service({ subtle: null }));
  assert.deepEqual([none.available, none.reason], [false, "unsupported"]);
  assert.deepEqual(c.server.calls, []);
});

test("serviço: com a chave de produção embutida, configuração assinada por outra chave é bloqueada", async () => {
  const c = await context();
  assert.ok(!(c.key.keyId in trust.TRUSTED_KEYS));
  await c.server.publish(c.key, documentOf());
  const status = await settled(new SupportService({ fetch: c.server.fetch, now: () => NOW, storage: c.storage }));
  assert.ok(c.server.calls.includes(trust.CONFIG_URL));
  assert.deepEqual([status.available, status.reason], [false, "blocked"]);
  assert.ok(!anyEnabled(status));
});

test("serviço: assinatura ausente ou inválida nunca habilita", async () => {
  const c = await context();
  const raw = await c.server.publish(c.key, documentOf());
  delete c.server.files[trust.SIGNATURE_URL];
  let status = await settled(c.service());
  assert.deepEqual([status.available, status.reason], [false, "offline"]);
  c.server.files[trust.SIGNATURE_URL] = bytes("{}");
  c.clock[0] += 4000;
  status = await settled(c.service());
  assert.deepEqual([status.available, status.reason], [false, "blocked"]);
  assert.ok(!anyEnabled(status));
  assert.ok(Object.values(c.server.files).includes(raw));
});

test("serviço: conteúdo adulterado bloqueia e apaga o cache", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const service = c.service();
  assert.ok((await settled(service)).available);
  const evil = documentOf({ version: 2 });
  evil.pix.key = "golpe@example.invalid";
  c.server.files[trust.CONFIG_URL] = encode(evil);   // atacante troca a chave Pix sem conseguir assinar
  c.clock[0] += trust.REFRESH_AFTER_SECONDS + 1;
  const status = await settled(service);
  assert.deepEqual([status.available, status.reason], [false, "blocked"]);
  assert.throws(() => service.pix("10.00"), S.ValueError);
  assert.equal(c.storage.getItem("pt2vhf-support-cache"), null);
  // Página recarregada sem rede: o cache antigo não volta a valer.
  c.clock[0] += 10;
  const offline = new FakeServer();
  offline.error = new TransportError("timeout");
  assert.equal((await settled(c.service({ fetch: offline.fetch }))).available, false);
  // Só uma nova validação bem-sucedida reabilita.
  await c.server.publish(c.key, documentOf({ version: 2 }));
  c.clock[0] += 7200;
  assert.equal((await settled(c.service())).available, true);
});

test("serviço: chave não confiável e chave revogada", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf(), await TestKey.create());
  assert.equal((await settled(c.service())).reason, "blocked");
  await c.server.publish(c.key, documentOf());
  c.clock[0] += 7200;
  assert.equal((await settled(c.service({ revoked: [c.key.keyId] }))).reason, "blocked");
});

test("serviço: rollback recusado", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf({ version: 5 }));
  assert.ok((await settled(c.service())).available);
  await c.server.publish(c.key, documentOf({ version: 4 }));   // assinatura válida, versão antiga
  c.clock[0] += trust.REFRESH_AFTER_SECONDS + 1;
  const status = await settled(c.service());
  assert.deepEqual([status.available, status.reason], [false, "blocked"]);
  await c.server.publish(c.key, documentOf({ version: 6 }));
  c.clock[0] += 7200;
  assert.ok((await settled(c.service())).available);
});

test("serviço: replay com a mesma versão e outro conteúdo é recusado; mesmo conteúdo segue valendo", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf({ version: 5 }));
  assert.ok((await settled(c.service())).available);
  c.clock[0] += trust.REFRESH_AFTER_SECONDS + 1;
  assert.ok((await settled(c.service())).available, "mesma versão, mesmo conteúdo");
  const other = documentOf({ version: 5 });
  other.pix.merchant_city = "GOIANIA";
  await c.server.publish(c.key, other);
  c.clock[0] += trust.REFRESH_AFTER_SECONDS + 1;
  assert.equal((await settled(c.service())).reason, "blocked");
});

test("serviço: configuração vencida ou emitida no futuro", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf({ issued: NOW - 86400 * 10, expires: NOW - 60 }));
  assert.equal((await settled(c.service())).reason, "blocked");
  await c.server.publish(c.key, documentOf({ version: 2, issued: NOW + 86400, expires: NOW + 86400 * 30 }));
  c.clock[0] += 7200;
  assert.equal((await settled(c.service())).reason, "blocked");
});

test("serviço: falha de rede usa o cache válido por até 24 h", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  assert.ok((await settled(c.service())).available);
  c.server.error = new TransportError("timeout");
  c.clock[0] += 23 * 3600;
  let status = await settled(c.service());
  assert.deepEqual([status.available, status.state], [true, "ok"]);
  c.clock[0] += 2 * 3600;                                       // 25 h: o cache venceu
  status = await settled(c.service());
  assert.deepEqual([status.available, status.reason], [false, "offline"]);
  assert.equal(c.storage.getItem("pt2vhf-support-cache"), null, "cache vencido é apagado ao carregar");
  assert.ok(c.logs.some((l) => l.includes("cache local ignorado (cache_age)")));
});

test("serviço: o cache nunca vale além de expires_at", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf({ expires: NOW + 2 * 3600 }));
  assert.ok((await settled(c.service())).available);
  c.server.error = new TransportError("timeout");
  c.clock[0] += 2 * 3600 + 1;
  const status = await settled(c.service());
  assert.equal(status.available, false);
});

test("serviço: falha de rede sem cache", async () => {
  const c = await context();
  c.server.error = new TransportError("dns");
  const status = await settled(c.service());
  assert.deepEqual([status.available, status.reason, status.message], [false, "offline", UNAVAILABLE]);
});

test("serviço: cache revalidado ao carregar (adulterado no navegador não vale)", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  assert.ok((await settled(c.service())).available);
  const offline = new FakeServer();
  offline.error = new TransportError("timeout");
  const stored = JSON.parse(c.storage.getItem("pt2vhf-support-cache"));
  const config = Buffer.from(stored.config, "base64").toString("utf8").replace("TESTE NAO USAR", "GOLPISTA LTDA ");
  c.storage.setItem("pt2vhf-support-cache", JSON.stringify({ ...stored, config: Buffer.from(config).toString("base64") }));
  c.clock[0] += 60;
  assert.equal((await settled(c.service({ fetch: offline.fetch }))).available, false);
  assert.equal(c.storage.getItem("pt2vhf-support-cache"), null, "cache adulterado é apagado");
  assert.ok(c.logs.some((l) => l.includes("cache local ignorado (bad_signature)")));
});

test("serviço: cache não vale depois de a chave ser revogada", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  assert.ok((await settled(c.service())).available);
  const offline = new FakeServer();
  offline.error = new TransportError("timeout");
  c.clock[0] += 60;
  assert.equal((await settled(c.service({ fetch: offline.fetch, revoked: [c.key.keyId] }))).available, false);
});

test("serviço: relógio voltando para trás invalida o cache", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  assert.ok((await settled(c.service())).available);
  const offline = new FakeServer();
  offline.error = new TransportError("timeout");
  c.clock[0] -= 3 * 86400;
  assert.equal((await settled(c.service({ fetch: offline.fetch }))).available, false);
});

test("serviço: estado corrompido é tratado como zerado (falha segura)", async () => {
  for (const garbage of ["\u0000garbage", "[]", "{}", '{"max_version": "1"}', "null"]) {
    const c = await context();
    await c.server.publish(c.key, documentOf());
    assert.ok((await settled(c.service())).available);
    c.storage.setItem("pt2vhf-support-state", garbage);
    const offline = new FakeServer();
    offline.error = new TransportError("timeout");
    c.clock[0] += 60;
    assert.equal((await settled(c.service({ fetch: offline.fetch }))).available, false, garbage);
  }
});

test("serviço: recuo entre tentativas limita as consultas", async () => {
  const c = await context();
  c.server.error = new TransportError("timeout");
  const service = c.service();
  await settled(service);
  const first = c.server.calls.length;
  assert.equal(first, 1);                                       // falhou já no primeiro arquivo
  for (let i = 0; i < 20; i++) await settled(service);
  assert.equal(c.server.calls.length, first);                   // dentro do recuo: nada novo
  c.clock[0] += trust.BACKOFF_BASE_SECONDS + 1;
  await settled(service);
  assert.equal(c.server.calls.length, first + 1);
  c.clock[0] += trust.BACKOFF_BASE_SECONDS + 1;                 // 2ª falha: recuo dobrou
  await settled(service);
  assert.equal(c.server.calls.length, first + 1);
  assert.deepEqual([0, 1, 2, 3, 7, 50].map(SupportService.backoff), [0, 60, 120, 240, 3600, 3600]);
  // O recuo vale também para uma nova página (estado gravado).
  await settled(c.service());
  assert.equal(c.server.calls.length, first + 1);
});

test("serviço: com cache válido, nada de rede antes de 1 h", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const service = c.service();
  await settled(service);
  const calls = c.server.calls.length;
  c.clock[0] += 600;
  await settled(service);
  await settled(c.service());
  assert.equal(c.server.calls.length, calls);
  c.clock[0] += 3600;
  await settled(c.service());
  assert.equal(c.server.calls.length, calls + 2);
});

test("serviço: erro inesperado nunca escapa", async () => {
  const c = await context();
  let status = await settled(c.service({ fetch: async () => { throw new RangeError("boom"); } }));
  assert.deepEqual([status.success, status.available], [true, false]);
  await c.server.publish(c.key, documentOf());
  const brokenSubtle = { importKey: (...a) => subtle.importKey(...a), digest: (...a) => subtle.digest(...a),
    verify: async () => { throw new TypeError("boom"); } };
  c.clock[0] += 7200;
  status = await settled(c.service({ subtle: brokenSubtle }));
  assert.deepEqual([status.success, status.available, status.reason], [true, false, "blocked"]);
});

test("serviço: 'verificando' enquanto a busca roda, uma busca por vez", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const fetch = async (url, max) => { await gate; return c.server.fetch(url, max); };
  const service = c.service({ fetch });
  const status = await service.status();
  assert.deepEqual([status.state, status.available], ["loading", false]);
  await service.status();
  await service.status();
  release();
  await service.idle();
  assert.equal(c.server.calls.length, 2, "uma busca: os dois arquivos, uma vez");
  assert.equal((await service.status()).state, "ok");
});

test("serviço: Pix a partir da configuração validada", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const service = c.service();
  await settled(service);
  const out = service.pix("25,00");
  assert.equal(out.amount, "25.00");
  assert.ok(out.payload.includes("540525.00"));
  assert.ok(out.payload.includes(TEST_PIX_KEY));
  assert.equal(out.payload, S.pix.buildPayload(TEST_PIX_KEY, "TESTE NAO USAR", "BRASILIA", 2500n));
  assert.equal(out.merchant_name, "TESTE NAO USAR");
  assert.ok(out.qr.length >= 21 && out.qr.every((row) => row.length === out.qr.length));
  assert.equal(service.pix("33,33").amount, "33.33");
  assert.equal(service.pix("100.00").amount, "100.00");
  for (const value of ["0", "0.99", "10000.01", "abc", "1e3", "-5", "10.001", "", 10.0, 10, "  ", ["10"], 25n]) {
    assert.throws(() => service.pix(value), S.ValueError, String(value));
  }
});

test("serviço: Pix com valor livre", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const service = c.service();
  await settled(service);
  const out = service.pix(null);
  assert.equal(out.amount, null);
  assert.ok(out.payload.includes("53039865802BR"));             // sem o campo 54 (valor)
  assert.ok(out.qr.length > 0);
});

test("serviço: endereço conferido de novo na hora de abrir", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const service = c.service();
  assert.throws(() => service.url("github_sponsors"), S.ValueError, "antes de abrir a tela nada está disponível");
  await settled(service);
  assert.equal(service.url("github_sponsors"), "https://github.com/sponsors/alexpmr");
  for (const method of ["buy_me_a_coffee", "pix", "site", "", null, "__proto__", "constructor"]) {
    assert.throws(() => service.url(method), S.ValueError, String(method));
  }
});

test("serviço: Buy Me a Coffee habilitado pela configuração assinada; outra página bloqueia tudo", async () => {
  const c = await context();
  const confirmed = "https://buymeacoffee.com/pt2vhf";
  await c.server.publish(c.key, documentOf({ buy_me_a_coffee: { enabled: true, url: confirmed } }));
  const service = c.service();
  assert.deepEqual((await settled(service)).methods.buy_me_a_coffee, { enabled: true, url: confirmed });
  assert.equal(service.url("buy_me_a_coffee"), confirmed);
  await c.server.publish(c.key, documentOf({ version: 2, buy_me_a_coffee: { enabled: true, url: "https://buymeacoffee.com/outra-pessoa" } }));
  c.clock[0] += trust.REFRESH_AFTER_SECONDS;
  const status = await settled(service);
  assert.deepEqual([status.available, status.reason], [false, "blocked"]);
  assert.throws(() => service.url("buy_me_a_coffee"), S.ValueError);
});

test("serviço: chave geral desligada e Pix desligado", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf({ enabled: false }));
  const service = c.service();
  const status = await settled(service);
  assert.deepEqual([status.available, status.state, status.reason, status.message], [false, "unavailable", "disabled", UNAVAILABLE]);
  assert.ok(!anyEnabled(status));
  assert.throws(() => service.pix("10.00"), S.ValueError);
  assert.throws(() => service.url("github_sponsors"), S.ValueError);
  const d = await context();
  const doc = documentOf();
  doc.pix.enabled = false;
  await d.server.publish(d.key, doc);
  const other = d.service();
  assert.equal((await settled(other)).methods.pix.enabled, false);
  assert.throws(() => other.pix("10.00"), S.ValueError);
});

test("serviço: logs sem dados sensíveis", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const service = c.service();
  await settled(service);
  service.pix("77.31");
  c.server.files[trust.CONFIG_URL] = bytes(new TextDecoder().decode(c.server.files[trust.CONFIG_URL]) + " ");
  c.clock[0] += trust.REFRESH_AFTER_SECONDS + 1;
  await settled(service);
  const text = c.logs.join("\n");
  assert.ok(text.includes("configuração recusada (bad_signature)"), text);
  assert.ok(text.includes("versão 1 validada"), text);
  for (const secret of [TEST_PIX_KEY, "77.31", "7731", "br.gov.bcb.pix", "TESTE NAO USAR", "BRASILIA", "github.com/sponsors"]) {
    assert.ok(!text.includes(secret), secret);
  }
  // O log padrão também só recebe códigos (o mesmo texto), nunca o conteúdo.
  const source = fs.readFileSync(path.join(ROOT, "assets/js/support.js"), "utf8");
  for (const line of source.split("\n").filter((l) => /this\._log\(/.test(l))) {
    assert.doesNotMatch(line, /payload|\.key\b|merchant|amount|url\b/i, line.trim());
  }
});

test("serviço: o que fica guardado no navegador", async () => {
  const c = await context();
  const raw = await c.server.publish(c.key, documentOf({ version: 9 }));
  await settled(c.service());
  const cache = JSON.parse(c.storage.getItem("pt2vhf-support-cache"));
  assert.deepEqual(Object.keys(cache).sort(), ["config", "signature"]);
  assert.deepEqual(new Uint8Array(Buffer.from(cache.config, "base64")), raw);
  const state = JSON.parse(c.storage.getItem("pt2vhf-support-state"));
  assert.equal(state.max_version, 9);
  assert.equal(state.max_sha256, nodeCrypto.createHash("sha256").update(raw).digest("hex"));
  assert.deepEqual([...c.storage.items.keys()].sort(), ["pt2vhf-support-cache", "pt2vhf-support-state"]);
  // Nada do que a pessoa escolhe (valor, Pix gerado) é gravado.
  const service = c.service();
  await settled(service);
  service.pix("42,42");
  assert.ok(![...c.storage.items.values()].join("").includes("42.42"));
});

test("serviço: navegador sem armazenamento (modo privado) funciona só em memória", async () => {
  const c = await context();
  await c.server.publish(c.key, documentOf());
  const broken = { getItem() { throw new Error("SecurityError"); }, setItem() { throw new Error("QuotaExceededError"); },
    removeItem() { throw new Error("SecurityError"); } };
  const status = await settled(c.service({ storage: broken }));
  assert.equal(status.available, true);
  const none = await settled(c.service({ storage: null }));
  assert.equal(none.available, true);
});

test("Store: gravação de cache num único registro (atômica) e limites de tamanho na leitura", () => {
  const storage = new MemoryStorage();
  const store = new Store(storage);
  store.saveCache(bytes("{}"), bytes('{"x":1}'));
  assert.deepEqual(store.loadCache(), [bytes("{}"), bytes('{"x":1}')]);
  storage.setItem("pt2vhf-support-cache", JSON.stringify({ config: Buffer.alloc(trust.MAX_CONFIG_BYTES + 1).toString("base64"), signature: "e30=" }));
  assert.equal(store.loadCache(), null);
  storage.setItem("pt2vhf-support-cache", JSON.stringify({ config: "e30=\n", signature: "e30=" }));
  assert.equal(store.loadCache(), null);
  storage.setItem("pt2vhf-support-cache", "x".repeat(70000));
  assert.equal(store.loadCache(), null);
  store.clearCache();
  assert.equal(storage.getItem("pt2vhf-support-cache"), null);
  assert.deepEqual(store.loadState(), Store.defaultState());
});

// -------------------------------------------------------------------------------------------------------- download ---

function response({ body = bytes("{}"), status = 200, url = trust.CONFIG_URL, headers = {}, redirected = false, chunks } = {}) {
  const parts = chunks || [body];
  return {
    ok: status >= 200 && status < 300, status, url, redirected,
    headers: { get: (name) => (headers[name.toLowerCase()] === undefined ? null : headers[name.toLowerCase()]) },
    body: { getReader() { let i = 0; return { read: async () => (i < parts.length ? { done: false, value: parts[i++] } : { done: true }), cancel: async () => {} }; } }
  };
}

test("download: GET simples, sem cookies, sem referência e sem identificadores", async () => {
  const seen = [];
  const fetchImpl = async (url, init) => { seen.push([url, init]); return response({ body: bytes('{"a":1}') }); };
  assert.deepEqual(await client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl }), bytes('{"a":1}'));
  const [url, init] = seen[0];
  assert.equal(url, trust.CONFIG_URL);
  assert.equal(init.method, "GET");
  assert.equal(init.redirect, "error");
  assert.equal(init.credentials, "omit");
  assert.equal(init.referrerPolicy, "no-referrer");
  assert.equal(init.cache, "no-store");
  assert.equal(init.body, undefined);
  assert.deepEqual(init.headers, { Accept: "application/json" });
  assert.ok(init.signal, "com sinal para o tempo limite");
});

test("download: só os dois endereços oficiais", async () => {
  const fetchImpl = async () => response();
  for (const url of ["http://www.pt2vhf.com/api/support.json", "https://evil.example/api/support.json",
    "https://www.pt2vhf.com/api/other.json", "file:///etc/passwd", "https://www.pt2vhf.com/api/support.json?x=1"]) {
    await assert.rejects(client.fetchLimited(url, 100, { fetchImpl }), (e) => e instanceof TransportError && e.code === "url", url);
  }
});

test("download: teto de tamanho (declarado e real)", async () => {
  const code = (e) => e instanceof TransportError && e.code === "too_large";
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ body: new Uint8Array(101) }) }), code);
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ headers: { "content-length": "999999" } }) }), code);
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ headers: { "content-length": "1e9" } }) }), code);
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100,
    { fetchImpl: async () => response({ chunks: [new Uint8Array(60), new Uint8Array(60)] }) }), code);
  assert.equal((await client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ body: new Uint8Array(100) }) })).length, 100);
});

test("download: redirecionamento e status diferente de 200 são recusados", async () => {
  const is = (c) => (e) => e instanceof TransportError && e.code === c;
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ url: "https://evil.example/support.json" }) }), is("redirect"));
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ redirected: true }) }), is("redirect"));
  for (const status of [206, 204, 301, 404, 500]) {
    await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => response({ status }) }), is("http"), String(status));
  }
  // Com redirect: "error", o navegador rejeita a promessa com TypeError: vira falha de rede.
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => { throw new TypeError("Failed to fetch"); } }), is("network"));
});

test("download: tempo limite", async () => {
  assert.equal(trust.TIMEOUT_MS, 8000);
  const hang = (url, init) => new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }))));
  const started = Date.now();
  await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: hang, timeoutMs: 50 }), (e) => e instanceof TransportError && e.code === "timeout");
  assert.ok(Date.now() - started < 2000);
});

test("download: erros de rede viram TransportError", async () => {
  for (const error of [new TypeError("NetworkError"), new Error("x"), Object.assign(new Error("tls"), { name: "SecurityError" })]) {
    await assert.rejects(client.fetchLimited(trust.CONFIG_URL, 100, { fetchImpl: async () => { throw error; } }), TransportError, String(error));
  }
});

// ----------------------------------------------------------------------------------- sem segredos, sem atalhos ---

test("nenhuma chave privada versionada no repositório", () => {
  let files;
  try { files = execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean); }
  catch (e) { files = []; }
  assert.ok(files.length > 50, "lista de arquivos do Git");
  const textual = /\.(js|cjs|mjs|json|md|html|php|py|txt|yml|yaml|pem|key|env|sig|htaccess|css|svg|xml|sh)$/i;
  for (const file of files.filter((f) => textual.test(f) || /(^|\/)\.htaccess$/.test(f))) {
    let text;
    try { text = fs.readFileSync(path.join(ROOT, file), "utf8"); } catch (e) { continue; }
    assert.ok(!text.includes(["PRIVATE", "KEY-----"].join(" ")), file);   // montado aqui para não achar a si mesmo
    assert.ok(!/"kty"\s*:\s*"OKP"[^}]*"d"\s*:/.test(text), file + " (JWK privada)");
  }
});

test("sem desvio da verificação: nenhum modo, opção ou variável que aceite configuração sem assinatura", () => {
  const source = fs.readFileSync(path.join(ROOT, "assets/js/support.js"), "utf8");
  for (const forbidden of ["skipVerify", "insecure", "noVerify", "unsigned", "debug", "localStorage.getItem('pt2vhf-support-debug",
    "location.search", "URLSearchParams", "eval(", "new Function", "innerHTML", "document.cookie", "sendBeacon", "XMLHttpRequest"]) {
    assert.ok(!source.includes(forbidden), forbidden);
  }
  // A única chamada de rede do módulo é o download dos dois arquivos oficiais.
  assert.equal((source.match(/fetchImpl\(/g) || []).length, 1);
  const found = new Set(source.match(/https?:\/\/[A-Za-z0-9.-]+[A-Za-z0-9/._-]*/g));
  assert.deepEqual([...found].sort(), ["https://buymeacoffee.com/pt2vhf", "https://github.com/sponsors/alexpmr",
    "https://www.pt2vhf.com", "https://www.pt2vhf.com/api/support.json"]);
});

test("rotas: o site não tem rota de servidor de apoio; /api só publica os dois arquivos assinados", () => {
  const files = fs.readdirSync(path.join(ROOT, "api")).sort();
  assert.deepEqual(files, [".gitattributes", ".htaccess", "support.json", "support.json.sig"]);
  const htaccess = fs.readFileSync(path.join(ROOT, "api/.htaccess"), "utf8").split("\n").filter((l) => !l.trim().startsWith("#")).join("\n");
  assert.doesNotMatch(htaccess, /Rewrite|Redirect|Access-Control-Allow-Origin/);
  const php = fs.readdirSync(ROOT).filter((f) => f.endsWith(".php"));
  for (const file of php) assert.ok(!/support\.json|PT2VHFSupport/.test(fs.readFileSync(path.join(ROOT, file), "utf8")), file);
});
