/* PT2VHF Support no site: validação dos dados do Pix na configuração assinada.
   Desde a v0.7.1 do PT2VHF Mesh Analyzer a tela mostra só a chave Pix (sem valores, QR Code nem Pix Copia e Cola).
   O que continua valendo de tests/test_support_pix.py (referência): tipo e dígitos verificadores da chave, nome e
   cidade do beneficiário e valores sugeridos (o campo continua no arquivo e o esquema é fechado).
   Dados fictícios ou exemplos públicos. Nenhum teste faz pagamento nem acessa a rede.
   Rodar: node --test scripts/test_support_pix.cjs */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = path.resolve(__dirname, "..");
const S = require(path.join(ROOT, "assets/js/support.js"));
const pix = S.pix;

// Chave aleatória do exemplo do Manual de Padrões para Iniciação do Pix (Banco Central).
const BCB_KEY = "123e4567-e12b-12d1-a456-426655440000";
const throwsValue = (fn, msg) => assert.throws(fn, (e) => e instanceof Error && !(e instanceof S.SupportError), msg);

test("chaves Pix válidas", () => {
  for (const [key, kind] of [[BCB_KEY, "evp"], ["52998224725", "cpf"], ["11222333000181", "cnpj"],
    ["+5511999999999", "phone"], ["fulano.de-tal+pix@exemplo.com.br", "email"], ["a".repeat(64) + "@exemplo.com", "email"]]) {
    assert.equal(pix.keyType(key), kind, key);
  }
});

test("chaves Pix inválidas (incluindo dígitos verificadores de CPF e CNPJ)", () => {
  for (const key of ["", "52998224724", "11111111111", "11222333000180", "00000000000000", "5511999999999",
    "+55119", "+0511999999999", "Fulano@Exemplo.com", "fulano@exemplo", "fulano exemplo.com",
    "123E4567-E12B-12D1-A456-426655440000", "123e4567e12b12d1a456426655440000", "a".repeat(78),
    "x@" + "a".repeat(80) + ".com", "fulano@exemplo.com\n", "１１２２２３３３０００１８１", "fulano@exemplo.com‮",
    null, 52998224725]) {
    throwsValue(() => pix.keyType(key), String(key));
  }
});

test("nome (até 25) e cidade (até 15) do beneficiário: ASCII simples", () => {
  assert.equal(pix.merchantText("N".repeat(25), 25), "N".repeat(25));
  assert.equal(pix.merchantText("SAO PAULO", 15), "SAO PAULO");
  for (const [value, limit] of [["", 25], ["N".repeat(26), 25], ["João", 25], ["C".repeat(16), 15], ["A  B", 25],
    [" A", 25], ["A ", 25], ["A\nB", 25], ["X‮", 15], ["<b>A</b>", 25], [null, 25], [5, 15]]) {
    throwsValue(() => pix.merchantText(value, limit), JSON.stringify(value));
  }
});

test("valores sugeridos pela configuração: reais inteiros (validados, mas a tela não os usa)", () => {
  assert.equal(pix.suggestedAmount(25), 2500n);
  assert.equal(pix.formatAmount(pix.suggestedAmount(100)), "100.00");
  for (const value of [0, -5, 10001, 25.5, "25", true, null, 25n]) {
    throwsValue(() => pix.suggestedAmount(value), String(value));
  }
});

// QR Code Pix estático fornecido pelo mantenedor (03/12/2026). O conteúdo abaixo foi lido da imagem com o OpenCV
// (QRCodeDetector e QRCodeDetectorAruco deram o mesmo texto). Se a imagem, a chave da configuração assinada ou a chave
// que a página espera mudarem, este teste falha: é preciso gerar e ler de novo o QR Code.
const QR_FILE = "assets/img/pix-qr.webp";
const QR_SHA256 = "b1efdfc610073f7d434fece541792add1118e5bf58f400fab1499c08912c4fdb";
const QR_PAYLOAD = "00020101021126390014br.gov.bcb.pix0117alexpmr@gmail.com5204000053039865802BR5908ALEX PMR6008BRASILIA62070503***6304141C";
const tlv = (s) => { const out = []; for (let i = 0; i < s.length;) { const n = Number(s.slice(i + 2, i + 4));
  out.push([s.slice(i, i + 2), s.slice(i + 4, i + 4 + n)]); i += 4 + n; } return out; };
const crc16 = (s) => { let c = 0xffff; for (const b of Buffer.from(s)) { c ^= b << 8;
  for (let k = 0; k < 8; k++) c = c & 0x8000 ? ((c << 1) ^ 0x1021) & 0xffff : (c << 1) & 0xffff; }
  return c.toString(16).toUpperCase().padStart(4, "0"); };

test("QR Code Pix estático: imagem fixa, BR Code válido, sem valor, mesma chave da configuração assinada", () => {
  const image = fs.readFileSync(path.join(ROOT, QR_FILE));
  assert.equal(crypto.createHash("sha256").update(image).digest("hex"), QR_SHA256, "imagem do QR Code trocada");
  assert.equal(crc16(QR_PAYLOAD.slice(0, -4)), QR_PAYLOAD.slice(-4), "CRC do BR Code");
  const fields = new Map(tlv(QR_PAYLOAD));
  assert.equal(fields.get("00"), "01");
  assert.equal(fields.get("01"), "11", "QR Code estático");
  assert.equal(fields.has("54"), false, "sem valor fixo");
  assert.equal(fields.get("53"), "986");
  const account = new Map(tlv(fields.get("26")));
  assert.equal(account.get("00"), "br.gov.bcb.pix");
  const signed = JSON.parse(fs.readFileSync(path.join(ROOT, "api/support.json"), "utf8"));
  assert.equal(account.get("01"), signed.pix.key, "chave do QR Code = chave da configuração assinada");
  assert.equal(pix.keyType(account.get("01")), "email");
  const ui = fs.readFileSync(path.join(ROOT, "assets/js/support-ui.js"), "utf8");
  assert.equal(/var QR = \{ src: "\/assets\/img\/pix-qr\.webp\?v=\d+", key: "([^"]+)" \};/.exec(ui)?.[1], account.get("01"),
    "chave que a página espera no QR Code");
});

test("sem gerador de Pix Copia e Cola nem QR Code (retirados na v0.7.1)", () => {
  assert.deepEqual(Object.keys(pix).sort(), ["CURRENCY", "CUSTOM_MAX", "CUSTOM_MIN", "MAX_PRESETS", "formatAmount",
    "keyType", "merchantText", "suggestedAmount"]);
  assert.equal(fs.existsSync(path.join(ROOT, "assets/js/vendor")), false, "biblioteca de QR Code removida");
});
