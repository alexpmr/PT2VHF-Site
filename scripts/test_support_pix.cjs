/* PT2VHF Support no site: Pix estático (BR Code, CRC16/CCITT-FALSE e QR Code local).
   Porte de tests/test_support_pix.py (PT2VHF Mesh Analyzer v0.7.0) e conferência contra os vetores gerados pela
   implementação de referência (scripts/fixtures/support-pix-vectors.json, scripts/support_reference_vectors.py).
   Dados de beneficiário fictícios ou exemplos públicos. Nenhum teste faz pagamento nem acessa a rede.
   Rodar: node --test scripts/test_support_pix.cjs */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const S = require(path.join(ROOT, "assets/js/support.js"));
const pix = S.pix;
const VECTORS = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/support-pix-vectors.json"), "utf8"));

// Exemplo do Manual de Padrões para Iniciação do Pix (Banco Central), sem valor.
const BCB_KEY = "123e4567-e12b-12d1-a456-426655440000";
const BCB_PAYLOAD = "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000" +
  "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***63041D3D";

/** Valor exato em centavos a partir de um texto decimal ("25.00", "1234.5"), sem ponto flutuante. */
function cents(text) {
  const m = /^([0-9]+)(?:\.([0-9]{1,2}))?$/.exec(text);
  return BigInt(m[1]) * 100n + BigInt((m[2] || "").padEnd(2, "0"));
}
/** Decodifica o TLV de primeiro nível do BR Code (Map: mantém a ordem dos campos). */
function tlvList(payload) {
  const out = new Map();
  let i = 0;
  while (i < payload.length) {
    const tag = payload.slice(i, i + 2), size = Number(payload.slice(i + 2, i + 4));
    out.set(tag, payload.slice(i + 4, i + 4 + size));
    i += 4 + size;
  }
  assert.equal(i, payload.length);
  return out;
}
const fields = (payload) => Object.fromEntries(tlvList(payload));
const throwsValue = (fn, msg) => assert.throws(fn, (e) => e instanceof Error && !(e instanceof S.SupportError), msg);

test("CRC16: vetores de referência", () => {
  assert.equal(pix.crc16(new TextEncoder().encode("123456789")), 0x29b1); // CRC16/CCITT-FALSE clássico
  assert.equal(pix.crc16(new Uint8Array(0)), 0xffff);
  assert.equal(pix.crc16(BCB_PAYLOAD.slice(0, -4)).toString(16).toUpperCase(), "1D3D");
});

test("BR Code igual ao exemplo do Banco Central", () => {
  assert.equal(pix.buildPayload(BCB_KEY, "Fulano de Tal", "BRASILIA"), BCB_PAYLOAD);
});

test("BR Code idêntico, caractere por caractere, à implementação de referência", () => {
  assert.ok(VECTORS.payloads.length >= 70);
  for (const v of VECTORS.payloads) {
    const amount = v.amount === null ? null : cents(v.amount);
    assert.equal(pix.buildPayload(v.key, v.name, v.city, amount, v.txid), v.payload, JSON.stringify(v));
    assert.equal(pix.keyType(v.key), v.key_type, v.key);
  }
});

test("campos do BR Code com valor", () => {
  const payload = pix.buildPayload(BCB_KEY, "Fulano de Tal", "BRASILIA", 2500n);
  const got = fields(payload);
  assert.equal(got["00"], "01");
  assert.deepEqual(fields(got["26"]), { "00": "br.gov.bcb.pix", "01": BCB_KEY });
  assert.deepEqual([got["52"], got["53"], got["54"], got["58"]], ["0000", "986", "25.00", "BR"]);
  assert.deepEqual([got["59"], got["60"]], ["Fulano de Tal", "BRASILIA"]);
  assert.deepEqual(fields(got["62"]), { "05": "***" });
  assert.deepEqual([...tlvList(payload).keys()], ["00", "26", "52", "53", "54", "58", "59", "60", "62", "63"]);
  assert.equal(got["63"], pix.crc16(payload.slice(0, -4)).toString(16).toUpperCase().padStart(4, "0"));
});

test("valores nunca passam por ponto flutuante", () => {
  for (const [amount, text] of [[1000n, "10.00"], [1n, "0.01"], [123450n, "1234.50"], [10000000n, "100000.00"]]) {
    assert.equal(fields(pix.buildPayload(BCB_KEY, "A", "B", amount))["54"], text);
  }
  for (const bad of [10.0, 10, "10.00", 0n, -1n, 10000001n, 10.5, NaN]) {
    throwsValue(() => pix.buildPayload(BCB_KEY, "A", "B", bad), String(bad));
  }
  // O código do Pix não converte valor para Number em lugar nenhum.
  const source = fs.readFileSync(path.join(ROOT, "assets/js/support.js"), "utf8");
  const pixSource = source.slice(source.indexOf("// ---- pix"), source.indexOf("// ---- fim do pix"));
  assert.ok(pixSource.length > 500, "seção do Pix encontrada");
  for (const forbidden of ["parseFloat", "Number(", "toFixed", "toPrecision", "Math."]) {
    assert.ok(!pixSource.includes(forbidden), forbidden);
  }
  // Multiplicar ou dividir por 100 só com BigInt (100n), nunca com Number.
  assert.doesNotMatch(pixSource, /[*\/%]\s*100(?![0-9n])/);
});

test("CRC sempre com quatro dígitos hexadecimais maiúsculos", () => {
  for (let c = 1n; c < 400n; c++) {
    assert.match(pix.buildPayload(BCB_KEY, "A", "B", c).slice(-8), /^6304[0-9A-F]{4}$/);
  }
});

test("campos no tamanho máximo cabem", () => {
  const key = "a".repeat(64) + "@exemplo.com"; // 76 caracteres
  const got = fields(pix.buildPayload(key, "N".repeat(25), "C".repeat(15), 9999999n, "A".repeat(25)));
  assert.equal(fields(got["26"])["01"], key);
  assert.equal(fields(got["62"])["05"], "A".repeat(25));
});

test("dados do beneficiário inválidos são recusados", () => {
  for (const [name, city] of [["", "BRASILIA"], ["N".repeat(26), "BRASILIA"], ["João", "BRASILIA"], ["A", ""],
    ["A", "C".repeat(16)], ["A  B", "X"], [" A", "X"], ["A ", "X"], ["A\nB", "X"], ["A6304FFFF", "X\u202e"],
    [null, "X"], ["A", 5]]) {
    throwsValue(() => pix.buildPayload(BCB_KEY, name, city), JSON.stringify([name, city]));
  }
  for (const badTxid of ["", "com espaço", "A".repeat(26), "**", "abc-1", null]) {
    throwsValue(() => pix.buildPayload(BCB_KEY, "A", "B", null, badTxid), String(badTxid));
  }
});

test("chaves Pix válidas", () => {
  for (const [key, kind] of [[BCB_KEY, "evp"], ["52998224725", "cpf"], ["11222333000181", "cnpj"],
    ["+5511999999999", "phone"], ["fulano.de-tal+pix@exemplo.com.br", "email"]]) {
    assert.equal(pix.keyType(key), kind, key);
  }
});

test("chaves Pix inválidas (incluindo dígitos verificadores de CPF e CNPJ)", () => {
  for (const key of ["", "52998224724", "11111111111", "11222333000180", "00000000000000", "5511999999999",
    "+55119", "+0511999999999", "Fulano@Exemplo.com", "fulano@exemplo", "fulano exemplo.com",
    "123E4567-E12B-12D1-A456-426655440000", "123e4567e12b12d1a456426655440000", "a".repeat(78),
    "x@" + "a".repeat(80) + ".com", "fulano@exemplo.com\n", "１１２２２３３３０００１８１", null, 52998224725]) {
    throwsValue(() => pix.keyType(key), String(key));
  }
});

test("valores digitados", () => {
  const LOW = 100n, HIGH = 500000n;
  for (const [text, value] of [["10", "10.00"], ["25,5", "25.50"], ["25.50", "25.50"], ["5000", "5000.00"],
    ["1", "1.00"], ["0010,00", "10.00"]]) {
    assert.equal(pix.formatAmount(pix.parseAmount(text, LOW, HIGH)), value);
  }
  for (const text of ["", " ", "0", "0,99", "5000,01", "-10", "+10", "1e3", "10.001", "1.000,00", "R$ 10", "10 ",
    "dez", "١٠", "99999999", "0x10", "NaN", "Infinity", null, 10, 10.5, 10n]) {
    throwsValue(() => pix.parseAmount(text, LOW, HIGH), String(text));
  }
});

test("faixa padrão do valor digitado: R$ 1,00 a R$ 10.000,00, igual à referência", () => {
  assert.equal(pix.parseAmount("1"), 100n);
  assert.equal(pix.parseAmount("10000"), 1000000n);
  for (const text of ["0,99", "10000,01"]) throwsValue(() => pix.parseAmount(text), text);
  for (const v of VECTORS.typed) {
    if (typeof v.result === "string") assert.equal(pix.formatAmount(pix.parseAmount(v.text)), v.result, v.text);
    else throwsValue(() => pix.parseAmount(v.text), v.text);
  }
});

test("valores sugeridos pela configuração: reais inteiros", () => {
  assert.equal(pix.suggestedAmount(25), 2500n);
  assert.equal(pix.formatAmount(pix.suggestedAmount(100)), "100.00");
  for (const value of [0, -5, 10001, 25.5, "25", true, null, 25n]) {
    throwsValue(() => pix.suggestedAmount(value), String(value));
  }
});

test("QR Code: matriz, localizadores e determinismo", () => {
  const FINDER = ["1111111", "1000001", "1011101", "1011101", "1011101", "1000001", "1111111"];
  const rows = pix.qrRows(pix.buildPayload(BCB_KEY, "Fulano de Tal", "BRASILIA", 5000n));
  const size = rows.length;
  assert.ok(size >= 21 && size <= 177 && (size - 17) % 4 === 0);
  assert.ok(rows.every((row) => row.length === size && /^[01]+$/.test(row)));
  assert.deepEqual(rows.slice(0, 7).map((r) => r.slice(0, 7)), FINDER);
  assert.deepEqual(rows.slice(0, 7).map((r) => r.slice(-7)), FINDER);
  assert.deepEqual(rows.slice(-7).map((r) => r.slice(0, 7)), FINDER);
  const first = pix.qrRows(pix.buildPayload(BCB_KEY, "A", "B", 1000n));
  const second = pix.qrRows(pix.buildPayload(BCB_KEY, "A", "B", 2500n));
  assert.notDeepEqual(first, second);
  assert.deepEqual(first, pix.qrRows(pix.buildPayload(BCB_KEY, "A", "B", 1000n)));
});

test("QR Code igual ao do codificador da referência (ReportLab) para o exemplo do Banco Central", () => {
  // Matriz gerada por mesh_analyzer.support.pix.qr_rows (ReportLab, porte do mesmo gerador de Kazuhiko Arase).
  const reference = JSON.parse(fs.readFileSync(path.join(__dirname, "fixtures/support-qr-bcb.json"), "utf8"));
  assert.deepEqual(pix.qrRows(BCB_PAYLOAD), reference.rows);
});

test("QR Code recusa conteúdo inesperado", () => {
  for (const payload of ["", "ação", "x".repeat(513), null, new Uint8Array([48])]) {
    throwsValue(() => pix.qrRows(payload), String(payload));
  }
});

test("biblioteca de QR Code copiada sem alteração (origem e SHA-256 conferidos)", () => {
  const crypto = require("node:crypto");
  const file = fs.readFileSync(path.join(ROOT, "assets/js/vendor/qrcode-generator-2.0.4.js"));
  // SHA-256 de package/dist/qrcode.js do pacote npm qrcode-generator@2.0.4 (MIT, Kazuhiko Arase).
  assert.equal(crypto.createHash("sha256").update(file).digest("hex"), VECTORS_QR_SHA256());
});

function VECTORS_QR_SHA256() {
  return fs.readFileSync(path.join(ROOT, "assets/js/vendor/README.md"), "utf8").match(/dist\/qrcode\.js[\s\S]*?`([0-9a-f]{64})`/)[1];
}
