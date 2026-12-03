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

test("sem gerador de Pix Copia e Cola nem QR Code (retirados na v0.7.1)", () => {
  assert.deepEqual(Object.keys(pix).sort(), ["CURRENCY", "CUSTOM_MAX", "CUSTOM_MIN", "MAX_PRESETS", "formatAmount",
    "keyType", "merchantText", "suggestedAmount"]);
  assert.equal(fs.existsSync(path.join(ROOT, "assets/js/vendor")), false, "biblioteca de QR Code removida");
});
