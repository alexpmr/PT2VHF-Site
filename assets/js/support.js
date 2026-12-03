/* PT2VHF Support: contribuições voluntárias (Pix, Buy Me a Coffee, GitHub Sponsors) na página /apoie do site.
 *
 * Porte para JavaScript (navegador) do módulo mesh_analyzer/support do PT2VHF Mesh Analyzer v0.7.0, com o mesmo
 * contrato: a mesma configuração assinada (https://www.pt2vhf.com/api/support.json e .sig), a mesma chave pública
 * Ed25519, o mesmo formato e as mesmas regras. Documentação: docs/support/README.md.
 *
 * O site continua 100% gratuito: nenhuma outra página ou função consulta este módulo, e uma falha dele só deixa as
 * contribuições indisponíveis. O módulo não coleta dados, não acompanha pagamentos e não confirma nada.
 *
 * Seções: trust (âncoras fixas), erros, pix, JSON estrito e esquema, endereços, assinatura (Web Crypto),
 * download, armazenamento (cache e estado) e serviço (orquestração e falha segura).
 */
(function (root, factory) {
  "use strict";
  var api = factory(root);
  if (typeof module === "object" && module && module.exports) module.exports = api;
  else root.PT2VHFSupport = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  // ---- trust: tudo aqui é fixo no site; nada é lido da rede, do cache ou de preferências --------------------------
  // Onde a configuração assinada é publicada (arquivos estáticos na Hostinger).
  var CONFIG_URL = "https://www.pt2vhf.com/api/support.json";
  var SIGNATURE_URL = CONFIG_URL + ".sig";
  // Único algoritmo aceito. Não há negociação nem escolha pelo arquivo recebido.
  var ALGORITHM = "ed25519";
  // key_id -> chave pública Ed25519 crua (32 bytes) em Base64. key_id = 16 primeiros dígitos hexadecimais do SHA-256
  // da chave pública. Chave de produção do mantenedor (a mesma de todos os programas PT2VHF); só a parte pública.
  // Se ficar vazio, o módulo não acessa a rede e mostra as contribuições como indisponíveis.
  // Nunca coloque aqui uma chave de teste.
  var TRUSTED_KEYS = Object.freeze({
    c166fd0e203c8a4c: "wq5Jb4iLSJ4G1O1eb8aH+rUFa2HTVQFMLYbb8PUE9GQ="
  });
  // key_id de chaves que deixaram de valer, mesmo que ainda constem acima ou em caches antigos.
  var REVOKED_KEY_IDS = Object.freeze([]);
  // Destinos que podem ser abertos. Comparação exata do endereço inteiro.
  var SITE_URL = "https://www.pt2vhf.com";
  var GITHUB_SPONSORS_URL = "https://github.com/sponsors/alexpmr";
  var BUYMEACOFFEE_URL = "https://buymeacoffee.com/pt2vhf";
  var BUYMEACOFFEE_HOSTS = Object.freeze(["buymeacoffee.com", "www.buymeacoffee.com"]);
  var ALLOWED_HOSTS = Object.freeze(["www.pt2vhf.com", "github.com"].concat(BUYMEACOFFEE_HOSTS));
  // Limites.
  var MAX_CONFIG_BYTES = 16 * 1024;
  var MAX_SIGNATURE_BYTES = 1024;
  var TIMEOUT_MS = 8000;
  var CACHE_MAX_AGE_SECONDS = 24 * 3600;     // depois disso o cache não vale mais
  var REFRESH_AFTER_SECONDS = 3600;          // com cache mais velho que isso, tenta atualizar
  var MAX_VALIDITY_SECONDS = 366 * 86400;    // uma configuração não pode valer mais que isso
  var CLOCK_TOLERANCE_SECONDS = 4 * 3600;    // emissão até 4 h à frente do relógio local
  var BACKOFF_BASE_SECONDS = 60;             // recuo após falha: 60 s, 120 s, 240 s ...
  var BACKOFF_MAX_SECONDS = 3600;            // ... até no máximo 1 h

  // ---- erros -------------------------------------------------------------------------------------------------------
  // TransportError: a rede falhou (um cache válido ainda pode ser usado). SecurityError: o conteúdo não passou em
  // assinatura, esquema, validade ou versão (contribuições desabilitadas até nova validação). ``code`` é curto e
  // estável, próprio para log; nenhuma mensagem leva conteúdo recebido, chave, código Pix ou valor escolhido.
  class SupportError extends Error {
    constructor(code, detail) {
      super(detail ? code + ": " + detail : code);
      this.name = "SupportError";
      this.code = code;
    }
  }
  class TransportError extends SupportError {}
  class SecurityError extends SupportError {}
  // Dado inválido em uma chamada (valor digitado, chave Pix etc.), como o ValueError da referência.
  class ValueError extends Error {}

  function isAscii(text) { return /^[\x00-\x7f]*$/.test(text); }

  // ---- pix: BR Code (Pix Copia e Cola) estático e QR Code, gerados no navegador ------------------------------------
  // Manual de Padrões para Iniciação do Pix (BR Code, EMV MPM): campos TLV e CRC16/CCITT-FALSE (polinômio 0x1021,
  // valor inicial 0xFFFF) sobre o texto inteiro, incluindo "6304". Valores são centavos em BigInt: aritmética
  // exata, sem ponto flutuante. Nada desta seção acessa a rede ou registra em log.
  var GUI = "br.gov.bcb.pix";
  var MIN_AMOUNT = 1n;            // R$ 0,01
  var MAX_AMOUNT = 10000000n;     // R$ 100.000,00
  var CUSTOM_MIN = 100n;          // R$ 1,00: faixa do "outro valor" e dos valores sugeridos
  var CUSTOM_MAX = 1000000n;      // R$ 10.000,00
  var MAX_PRESETS = 8;
  var CURRENCY = "BRL";
  var EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
  var PHONE = /^\+[1-9][0-9]{9,13}$/;
  var EMAIL = /^[a-z0-9._+-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/;
  var TEXT = /^[A-Za-z0-9](?:[A-Za-z0-9.-]| (?! ))*$/;
  var TXID = /^(?:\*\*\*|[A-Za-z0-9]{1,25})$/;
  var TYPED = /^([0-9]{1,7})(?:[.,]([0-9]{1,2}))?$/;
  var ASCII_DIGITS = /^[0-9]+$/;

  /** CRC16/CCITT-FALSE de um texto ASCII ou de bytes. */
  function crc16(data) {
    var bytes = data;
    if (typeof data === "string") {
      if (!isAscii(data)) throw new ValueError("CRC16 só de texto ASCII");
      bytes = new TextEncoder().encode(data);
    }
    var crc = 0xffff;
    for (var i = 0; i < bytes.length; i++) {
      crc ^= bytes[i] << 8;
      for (var bit = 0; bit < 8; bit++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
    return crc;
  }
  function digit(text, index) { return text.charCodeAt(index) - 48; }
  function allSame(text) { return text.split("").every(function (c) { return c === text[0]; }); }
  function validCpf(d) {
    if (allSame(d)) return false;
    for (var size = 9; size <= 10; size++) {
      var sum = 0;
      for (var i = 0; i < size; i++) sum += digit(d, i) * (size + 1 - i);
      if (sum * 10 % 11 % 10 !== digit(d, size)) return false;
    }
    return true;
  }
  function validCnpj(d) {
    if (allSame(d)) return false;
    for (var size = 12; size <= 13; size++) {
      var sum = 0;
      for (var i = 0; i < size; i++) sum += digit(d, i) * (i < size - 8 ? size - 7 - i : size + 1 - i);
      var rest = sum % 11;
      if ((rest < 2 ? 0 : 11 - rest) !== digit(d, size)) return false;
    }
    return true;
  }
  /** Tipo da chave Pix: cpf, cnpj, phone, email ou evp. ValueError se não for uma chave válida. */
  function keyType(key) {
    if (typeof key !== "string" || key.length < 1 || key.length > 77) throw new ValueError("Chave Pix inválida");
    if (EVP.test(key)) return "evp";
    if (PHONE.test(key)) return "phone";
    if (ASCII_DIGITS.test(key)) {
      if (key.length === 11 && validCpf(key)) return "cpf";
      if (key.length === 14 && validCnpj(key)) return "cnpj";
      throw new ValueError("Chave Pix inválida");
    }
    if (EMAIL.test(key)) return "email";
    throw new ValueError("Chave Pix inválida");
  }
  /** Nome ou cidade do beneficiário: ASCII simples, sem acentos, até ``limit`` caracteres. */
  function merchantText(value, limit) {
    if (typeof value !== "string" || value.length < 1 || value.length > limit || !TEXT.test(value) || / $/.test(value)) {
      throw new ValueError("Texto do beneficiário inválido");
    }
    return value;
  }
  function txid(value) {
    if (typeof value !== "string" || !TXID.test(value)) throw new ValueError("Identificador da transação inválido");
    return value;
  }
  /** Valor sugerido da configuração assinada: reais inteiros (10, 25, 50...). Devolve centavos (BigInt). */
  function suggestedAmount(value) {
    if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 10000) {
      throw new ValueError("Valor sugerido inválido");
    }
    return BigInt(value) * 100n;
  }
  /** Valor digitado ("25", "25,5" ou "25.50"), dentro da faixa. Devolve centavos (BigInt), sem ponto flutuante. */
  function parseAmount(text, minimum, maximum) {
    minimum = minimum === undefined ? CUSTOM_MIN : minimum;
    maximum = maximum === undefined ? CUSTOM_MAX : maximum;
    var match = typeof text === "string" ? TYPED.exec(text) : null;
    if (!match) throw new ValueError("Valor inválido.");
    var value = BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0"));
    if (value < minimum || value > maximum) throw new ValueError("Valor fora da faixa permitida.");
    return value;
  }
  /** Centavos (BigInt) em texto com ponto e duas casas: 2500n -> "25.00". */
  function formatAmount(value) {
    if (typeof value !== "bigint" || value < 0n) throw new ValueError("Valor inválido.");
    return (value / 100n).toString() + "." + (value % 100n).toString().padStart(2, "0");
  }
  function tlv(tag, value) {
    if (!isAscii(value) || value.length < 1 || value.length > 99) {
      throw new ValueError("Campo do BR Code fora do tamanho permitido");
    }
    return tag + String(value.length).padStart(2, "0") + value;
  }
  /** Texto do Pix Copia e Cola (BR Code estático). ``amount`` (centavos, BigInt) null deixa o valor em aberto. */
  function buildPayload(key, merchantName, merchantCity, amount, transactionId) {
    if (transactionId === undefined) transactionId = "***";
    keyType(key);
    var parts = [
      tlv("00", "01"),                                // versão do payload
      tlv("26", tlv("00", GUI) + tlv("01", key)),     // conta: arranjo Pix + chave
      tlv("52", "0000"),                              // categoria do recebedor (não informada)
      tlv("53", "986")                                // moeda: real
    ];
    if (amount !== null && amount !== undefined) {
      if (typeof amount !== "bigint" || amount < MIN_AMOUNT || amount > MAX_AMOUNT) throw new ValueError("Valor inválido.");
      parts.push(tlv("54", formatAmount(amount)));
    }
    parts.push(tlv("58", "BR"), tlv("59", merchantText(merchantName, 25)), tlv("60", merchantText(merchantCity, 15)),
      tlv("62", tlv("05", txid(transactionId))));
    var body = parts.join("") + "6304";
    return body + crc16(body).toString(16).toUpperCase().padStart(4, "0");
  }
  var qrcodeLibrary = null;
  function qrLibrary() {
    if (!qrcodeLibrary) {
      if (typeof root.qrcode === "function") qrcodeLibrary = root.qrcode;
      else if (typeof require === "function") qrcodeLibrary = require("./vendor/qrcode-generator-2.0.4.js");
    }
    if (typeof qrcodeLibrary !== "function") throw new ValueError("Gerador de QR Code indisponível");
    return qrcodeLibrary;
  }
  /** Matriz do QR Code (correção M): uma string de "0"/"1" por linha (1 = módulo escuro), sem margem. */
  function qrRows(payload) {
    if (typeof payload !== "string" || !isAscii(payload) || payload.length < 1 || payload.length > 512) {
      throw new ValueError("Conteúdo inválido para o QR Code");
    }
    var code = qrLibrary()(0, "M");
    code.addData(payload, "Byte");
    code.make();
    var size = code.getModuleCount(), rows = [];
    for (var r = 0; r < size; r++) {
      var row = "";
      for (var c = 0; c < size; c++) row += code.isDark(r, c) ? "1" : "0";
      rows.push(row);
    }
    return rows;
  }
  // ---- fim do pix --------------------------------------------------------------------------------------------------

  var pix = Object.freeze({
    GUI: GUI, CURRENCY: CURRENCY, MAX_PRESETS: MAX_PRESETS, CUSTOM_MIN: CUSTOM_MIN, CUSTOM_MAX: CUSTOM_MAX,
    crc16: crc16, keyType: keyType, merchantText: merchantText, txid: txid, suggestedAmount: suggestedAmount,
    parseAmount: parseAmount, formatAmount: formatAmount, buildPayload: buildPayload, qrRows: qrRows
  });

  function hasOwn(object, key) { return Object.prototype.hasOwnProperty.call(object, key); }
  function isObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }
  /** O objeto tem exatamente estes campos (nem a mais, nem a menos)? */
  function hasExactly(value, keys) {
    return isObject(value) && Object.keys(value).length === keys.length && keys.every(function (k) { return hasOwn(value, k); });
  }
  /** Código curto e seguro para log: o código do erro do módulo ou o nome da classe do erro. */
  function errorCode(error) {
    if (error instanceof SupportError) return error.code;
    var name = error && typeof error.name === "string" ? error.name : "";
    return /^[A-Za-z]{1,40}$/.test(name) ? name : "erro";
  }

  // ---- JSON estrito e esquema (versão 1) ---------------------------------------------------------------------------
  // Nenhum valor recebido é interpretado como código, HTML, caminho ou comando: tudo é conferido contra tipos,
  // tamanhos e formatos fechados, e campos desconhecidos são recusados. O JSON.parse do navegador não serve aqui
  // (aceita chaves duplicadas, ponto flutuante e null); por isso a leitura é feita por este analisador mínimo.
  var SCHEMA_VERSION = 1;
  var MAX_DEPTH = 6;
  var MAX_STRING = 512;
  var MAX_KEY = 64;
  var MAX_ITEMS = 64;
  var MAX_INT = 2147483647;
  // Controles, separadores de linha, marcas de direção/invisíveis e substitutos soltos (o mesmo conjunto da referência).
  var FORBIDDEN = /[\u0000-\u001f\u007f-\u009f\u00ad\u061c\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff9-\ufffb\ud800-\udfff]/u;
  var INTEGER = /-?(?:0|[1-9][0-9]{0,9})(?![0-9.eE])/y;
  var HEX4 = /^[0-9A-Fa-f]{4}$/;
  var TIMESTAMP = /^([0-9]{4})-([0-9]{2})-([0-9]{2})T([0-9]{2}):([0-9]{2}):([0-9]{2})Z$/;
  var METHOD_FIELDS = {
    pix: ["enabled", "key", "merchant_name", "merchant_city", "currency", "suggested_amounts"],
    buy_me_a_coffee: ["enabled", "url"],
    github_sponsors: ["enabled", "url"]
  };
  var METHOD_NAMES = ["pix", "buy_me_a_coffee", "github_sponsors"];
  var ROOT_FIELDS = ["schema_version", "config_version", "issued_at", "expires_at", "enabled"].concat(METHOD_NAMES);

  function jsonError(detail) { return new SecurityError("json", detail); }
  function codePoints(text) { return Array.from(text).length; }
  /** Profundidade máxima de aninhamento, contada no texto antes de interpretar (como a referência). */
  function depthOf(text) {
    var depth = 0, deepest = 0, inString = false, escaped = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (c === "\\") escaped = true;
        else if (c === "\"") inString = false;
      } else if (c === "\"") inString = true;
      else if (c === "{" || c === "[") deepest = Math.max(deepest, ++depth);
      else if (c === "}" || c === "]") depth--;
    }
    return deepest;
  }
  function walk(value) {
    if (Array.isArray(value)) {
      if (value.length > MAX_ITEMS) throw jsonError("itens demais");
      value.forEach(walk);
    } else if (isObject(value)) {
      var keys = Object.keys(value);
      if (keys.length > MAX_ITEMS) throw jsonError("itens demais");
      keys.forEach(function (key) {
        if (codePoints(key) > MAX_KEY || FORBIDDEN.test(key)) throw jsonError("chave inválida");
        walk(value[key]);
      });
    } else if (typeof value === "string") {
      if (codePoints(value) > MAX_STRING || FORBIDDEN.test(value)) throw jsonError("texto inválido");
    } else if (typeof value === "number") {
      if (!Number.isInteger(value) || value < -MAX_INT || value > MAX_INT) throw jsonError("inteiro fora da faixa");
    } else if (typeof value !== "boolean") {
      throw jsonError("tipo não permitido");
    }
  }
  /**
   * Interpreta ``raw`` (Uint8Array) como um objeto JSON, recusando tudo que for ambíguo ou exagerado: tamanho acima do
   * limite, BOM, UTF-8 inválido, chaves duplicadas, aninhamento fundo, ponto flutuante, NaN/Infinity, null, inteiros
   * grandes, textos longos e caracteres de controle ou invisíveis. Objetos saem sem protótipo.
   */
  function parseStrict(raw, maxBytes) {
    if (!(raw instanceof Uint8Array) || raw.length < 2 || raw.length > maxBytes) throw jsonError("tamanho");
    if (raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) throw jsonError("BOM");
    var text;
    try { text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(raw); }
    catch (e) { throw jsonError("codificação"); }
    if (depthOf(text) > MAX_DEPTH) throw jsonError("aninhamento");
    var pos = 0;
    function syntax() { return jsonError("sintaxe"); }
    function space() {
      while (pos < text.length) {
        var c = text.charCodeAt(pos);
        if (c === 0x20 || c === 0x09 || c === 0x0a || c === 0x0d) pos++;
        else break;
      }
    }
    function string() {
      pos++;
      var out = "";
      for (;;) {
        if (pos >= text.length) throw syntax();
        var c = text.charCodeAt(pos);
        if (c === 0x22) { pos++; return out; }
        if (c < 0x20) throw jsonError("controle");
        if (c !== 0x5c) { out += text[pos++]; continue; }
        var e = text[pos + 1];
        if (e === "u") {
          var hex = text.substr(pos + 2, 4);
          if (!HEX4.test(hex)) throw syntax();
          out += String.fromCharCode(parseInt(hex, 16));
          pos += 6;
          continue;
        }
        switch (e) {
          case "\"": out += "\""; break;
          case "\\": out += "\\"; break;
          case "/": out += "/"; break;
          case "b": out += "\b"; break;
          case "f": out += "\f"; break;
          case "n": out += "\n"; break;
          case "r": out += "\r"; break;
          case "t": out += "\t"; break;
          default: throw syntax();
        }
        pos += 2;
      }
    }
    function integer() {
      INTEGER.lastIndex = pos;
      var match = INTEGER.exec(text);
      if (!match) throw syntax();
      pos += match[0].length;
      var number = Number(match[0]);
      if (number < -MAX_INT || number > MAX_INT) throw jsonError("inteiro fora da faixa");
      return number === 0 ? 0 : number;
    }
    function array() {
      pos++;
      var out = [];
      space();
      if (text[pos] === "]") { pos++; return out; }
      for (;;) {
        out.push(value());
        if (out.length > MAX_ITEMS) throw jsonError("itens demais");
        space();
        if (text[pos] === ",") { pos++; continue; }
        if (text[pos] === "]") { pos++; return out; }
        throw syntax();
      }
    }
    function object() {
      pos++;
      var out = Object.create(null), count = 0;
      space();
      if (text[pos] === "}") { pos++; return out; }
      for (;;) {
        space();
        if (text[pos] !== "\"") throw syntax();
        var key = string();
        if (hasOwn(out, key)) throw jsonError("chave duplicada");
        space();
        if (text[pos] !== ":") throw syntax();
        pos++;
        Object.defineProperty(out, key, { value: value(), enumerable: true, writable: true, configurable: true });
        if (++count > MAX_ITEMS) throw jsonError("itens demais");
        space();
        if (text[pos] === ",") { pos++; continue; }
        if (text[pos] === "}") { pos++; return out; }
        throw syntax();
      }
    }
    function value() {
      space();
      var c = text[pos];
      if (c === "{") return object();
      if (c === "[") return array();
      if (c === "\"") return string();
      if (text.startsWith("true", pos)) { pos += 4; return true; }
      if (text.startsWith("false", pos)) { pos += 5; return false; }
      if (c === "-" || (c >= "0" && c <= "9")) return integer();
      throw syntax();
    }
    var document = value();
    space();
    if (pos !== text.length) throw syntax();
    if (!isObject(document)) throw jsonError("a raiz precisa ser um objeto");
    walk(document);
    return document;
  }

  function schemaError(where) { return new SecurityError("schema", where); }
  function isInteger(value) { return typeof value === "number" && Number.isInteger(value); }
  /** Dias desde 1970-01-01 no calendário gregoriano (inteiros; sem Date, que trata anos 0-99 como 1900-1999). */
  function daysFromCivil(year, month, day) {
    year -= month <= 2 ? 1 : 0;
    var era = Math.floor(year / 400), yoe = year - era * 400;
    var doy = Math.floor((153 * (month > 2 ? month - 3 : month + 9) + 2) / 5) + day - 1;
    return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468;
  }
  /** "AAAA-MM-DDTHH:MM:SSZ" (UTC, sem frações nem fuso) em segundos desde 1970. */
  function timestamp(value, where) {
    var m = typeof value === "string" ? TIMESTAMP.exec(value) : null;
    if (!m) throw schemaError(where);
    var y = +m[1], mo = +m[2], d = +m[3], h = +m[4], mi = +m[5], s = +m[6];
    var leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    var monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (y < 1 || mo < 1 || mo > 12 || d < 1 || d > monthDays[mo - 1] || h > 23 || mi > 59 || s > 59) throw schemaError(where);
    return daysFromCivil(y, mo, d) * 86400 + h * 3600 + mi * 60 + s;
  }
  function pixMethod(obj) {
    try {
      if (obj.currency !== CURRENCY) throw new ValueError("moeda");
      var suggested = obj.suggested_amounts;
      if (!Array.isArray(suggested) || suggested.length < 1 || suggested.length > MAX_PRESETS) {
        throw new ValueError("valores sugeridos");
      }
      var amounts = suggested.map(function (item) { return suggestedAmount(item); });
      if (new Set(amounts).size !== amounts.length) throw new ValueError("valores sugeridos");
      var config = { enabled: true, key: obj.key, key_type: keyType(obj.key),
        merchant_name: merchantText(obj.merchant_name, 25), merchant_city: merchantText(obj.merchant_city, 15),
        amounts: amounts };
      // Garante que o BR Code fecha com estes dados antes de aceitar a configuração.
      buildPayload(config.key, config.merchant_name, config.merchant_city, CUSTOM_MAX);
      return config;
    } catch (error) {
      if (error instanceof ValueError || error instanceof TypeError) {
        throw new SecurityError("pix", String(error.message).slice(0, 60));
      }
      throw error;
    }
  }
  function linkMethod(kind, obj) {
    try { return { enabled: true, url: validateUrl(kind, obj.url) }; }
    catch (error) {
      if (error instanceof ValueError) throw new SecurityError("url", kind);
      throw error;
    }
  }
  /**
   * Confere o documento já interpretado e devolve a configuração normalizada: datas em segundos desde 1970 (UTC),
   * valores em centavos (BigInt). Meio desabilitado fica só como {enabled: false}; com o ``enabled`` geral desligado,
   * todos os meios ficam desabilitados.
   */
  function validateConfig(document) {
    if (!hasExactly(document, ROOT_FIELDS)) throw schemaError("campos da raiz");
    var doc = document;
    if (doc.schema_version !== SCHEMA_VERSION) throw schemaError("schema_version");
    if (typeof doc.enabled !== "boolean") throw schemaError("enabled");
    var version = doc.config_version;
    if (!isInteger(version) || version < 1 || version > MAX_INT) throw schemaError("config_version");
    var issued = timestamp(doc.issued_at, "issued_at");
    var expires = timestamp(doc.expires_at, "expires_at");
    if (!(expires - issued > 0 && expires - issued <= MAX_VALIDITY_SECONDS)) throw schemaError("período de validade");
    var methods = {};
    METHOD_NAMES.forEach(function (name) {
      var obj = doc[name];
      if (!hasExactly(obj, METHOD_FIELDS[name])) throw schemaError(name);
      if (typeof obj.enabled !== "boolean") throw schemaError(name + ".enabled");
      if (!obj.enabled) methods[name] = { enabled: false };
      else if (name === "pix") methods[name] = pixMethod(obj);
      else methods[name] = linkMethod(name, obj);
    });
    if (!doc.enabled) METHOD_NAMES.forEach(function (name) { methods[name] = { enabled: false }; });
    return { config_version: version, issued_at: issued, expires_at: expires, enabled: doc.enabled, methods: methods };
  }
  /** A configuração vale agora? Vencida ou emitida no futuro (além da tolerância de relógio) não vale. */
  function checkValidity(config, now) {
    if (now >= config.expires_at) throw new SecurityError("expired");
    if (config.issued_at > now + CLOCK_TOLERANCE_SECONDS) throw new SecurityError("not_yet_valid");
  }

  // ---- endereços: lista fechada de destinos, comparação exata --------------------------------------------------------
  // Nunca por "contém". A forma aceita é tão estreita que usuário/senha, porta, consulta, fragmento, % codificado,
  // barra invertida, espaços e caracteres fora do ASCII (homógrafos) não cabem nela. O analisador de URL do navegador
  // é consultado em seguida só para confirmar que os dois concordam sobre servidor e caminho.
  var MAX_URL = 200;
  var URL_SHAPE = /^https:\/\/([a-z0-9.-]{1,80})(\/[A-Za-z0-9._~\/-]{0,150})?$/;
  var BMC_PATH = /^\/[A-Za-z0-9][A-Za-z0-9._-]{1,59}$/;
  /** Devolve ``url`` se ela for um destino permitido para ``kind``; senão, ValueError. */
  function validateUrl(kind, url) {
    if (typeof url !== "string" || url.length < 8 || url.length > MAX_URL) throw new ValueError("Endereço inválido");
    var match = URL_SHAPE.exec(url);
    if (!match) throw new ValueError("Endereço fora do formato permitido");
    var host = match[1], path = match[2] || "";
    var denied = new ValueError("Destino não autorizado");
    if (ALLOWED_HOSTS.indexOf(host) === -1 || path.indexOf("..") !== -1 || path.indexOf("//") !== -1) throw denied;
    var parts;
    try { parts = new URL(url); } catch (e) { throw denied; }
    if (parts.protocol !== "https:" || parts.host !== host || parts.hostname !== host || parts.port !== "" ||
        parts.username !== "" || parts.password !== "" || parts.search !== "" || parts.hash !== "" ||
        parts.pathname !== (path || "/")) throw denied;
    var allowed = false;
    if (kind === "github_sponsors") allowed = url === GITHUB_SPONSORS_URL;
    else if (kind === "buy_me_a_coffee") {
      // Só o endereço confirmado e embutido no site; a forma do caminho é conferida mesmo assim.
      allowed = BUYMEACOFFEE_URL !== "" && url === BUYMEACOFFEE_URL && BUYMEACOFFEE_HOSTS.indexOf(host) !== -1 &&
        BMC_PATH.test(path);
    } else if (kind === "site") allowed = url === SITE_URL;
    if (!allowed) throw denied;
    return url;
  }

  // ---- assinatura: Ed25519 pela Web Crypto do navegador (crypto.subtle) ---------------------------------------------
  // A assinatura cobre os bytes originais de support.json, exatamente como foram baixados. O arquivo .sig é um JSON
  // pequeno: {"schema_version": 1, "key_id": "<16 hex>", "algorithm": "ed25519", "signature": "<Base64>"}. O key_id só
  // escolhe qual das chaves embutidas usar; nunca traz uma chave. O algoritmo é fixo. A matemática fica toda com a
  // Web Crypto do navegador: aqui não há criptografia própria.
  var SIGNATURE_SCHEMA_VERSION = 1;
  var KEY_ID = /^[0-9a-f]{16}$/;
  var BASE64 = /^(?:[A-Za-z0-9+\/]{4})*(?:[A-Za-z0-9+\/]{2}==|[A-Za-z0-9+\/]{3}=)?$/;
  function base64Encode(bytes) {
    var binary = "";
    for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return root.btoa(binary);
  }
  /** Base64 canônico (sem espaços, quebras ou bits sobrando) em bytes; null se não for. */
  function base64Decode(text) {
    if (typeof text !== "string" || !BASE64.test(text)) return null;
    var binary;
    try { binary = root.atob(text); } catch (e) { return null; }
    var out = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return base64Encode(out) === text ? out : null;
  }
  function toHex(buffer) {
    var bytes = new Uint8Array(buffer), out = "";
    for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
    return out;
  }
  function platformSubtle() { return root.crypto && root.crypto.subtle ? root.crypto.subtle : null; }
  async function sha256Hex(bytes, subtle) { return toHex(await (subtle || platformSubtle()).digest("SHA-256", bytes)); }
  /** Identificador curto da chave: 16 primeiros dígitos hexadecimais do SHA-256 da chave pública. */
  async function keyId(publicRaw, subtle) { return (await sha256Hex(publicRaw, subtle)).slice(0, 16); }
  /** Chave pública Ed25519 crua (32 bytes) a partir do Base64 canônico. */
  function decodePublicKey(encoded) {
    var raw = base64Decode(encoded);
    if (!raw || raw.length !== 32) throw new SecurityError("trust", "chave pública inválida");
    return raw;
  }
  /** Lê support.json.sig e devolve [key_id, assinatura de 64 bytes]. */
  function parseSignatureFile(raw) {
    var doc;
    try { doc = parseStrict(raw, MAX_SIGNATURE_BYTES); }
    catch (error) {
      if (error instanceof SecurityError) throw new SecurityError("signature_format");
      throw error;
    }
    if (!hasExactly(doc, ["schema_version", "key_id", "algorithm", "signature"])) throw new SecurityError("signature_format");
    if (doc.schema_version !== SIGNATURE_SCHEMA_VERSION || doc.algorithm !== ALGORITHM) {
      throw new SecurityError("signature_format");
    }
    if (typeof doc.key_id !== "string" || !KEY_ID.test(doc.key_id) || typeof doc.signature !== "string") {
      throw new SecurityError("signature_format");
    }
    var signature = base64Decode(doc.signature);
    if (!signature || signature.length !== 64) throw new SecurityError("signature_format");
    return [doc.key_id, signature];
  }
  /**
   * Confere a assinatura de ``configRaw``. Devolve o key_id usado ou rejeita com SecurityError.
   * Ordem: formato do arquivo de assinatura, chave revogada, chave desconhecida, assinatura.
   */
  async function verifySignature(configRaw, signatureRaw, trusted, revoked, subtle) {
    trusted = trusted || TRUSTED_KEYS;
    revoked = revoked || REVOKED_KEY_IDS;
    subtle = subtle === undefined ? platformSubtle() : subtle;
    var parsed = parseSignatureFile(signatureRaw), identifier = parsed[0], signature = parsed[1];
    if (revoked.indexOf(identifier) !== -1) throw new SecurityError("revoked_key");
    if (!hasOwn(trusted, identifier)) throw new SecurityError("unknown_key");
    var publicRaw = decodePublicKey(trusted[identifier]);
    if ((await keyId(publicRaw, subtle)) !== identifier) {
      throw new SecurityError("trust", "key_id não corresponde à chave embutida");
    }
    if (!(configRaw instanceof Uint8Array)) throw new SecurityError("bad_signature");
    var key = await subtle.importKey("raw", publicRaw, { name: "Ed25519" }, false, ["verify"]);
    if ((await subtle.verify({ name: "Ed25519" }, key, signature, configRaw)) !== true) {
      throw new SecurityError("bad_signature");
    }
    return identifier;
  }

  // ---- download: só HTTPS, só dos dois endereços oficiais -----------------------------------------------------------
  // GET sem corpo, sem cookies (credentials "omit"), sem referência e sem identificadores; não segue redirecionamento
  // (redirect "error"), não usa cache HTTP, tem tempo limite e teto de tamanho. Cadeia, nome do servidor e versão
  // mínima de TLS são conferidos pelo próprio navegador (o site só é servido em HTTPS). Toda falha vira TransportError.
  async function readLimited(response, maxBytes) {
    if (!response.body || typeof response.body.getReader !== "function") {
      var whole = new Uint8Array(await response.arrayBuffer());
      if (whole.length > maxBytes) throw new TransportError("too_large");
      return whole;
    }
    var reader = response.body.getReader(), chunks = [], total = 0;
    for (;;) {
      var step = await reader.read();
      if (step.done) break;
      if (!(step.value instanceof Uint8Array)) throw new TransportError("network", "corpo");
      total += step.value.length;
      if (total > maxBytes) {
        try { Promise.resolve(reader.cancel()).catch(function () {}); } catch (e) { /* nada a fazer */ }
        throw new TransportError("too_large");
      }
      chunks.push(step.value);
    }
    var out = new Uint8Array(total), offset = 0;
    chunks.forEach(function (chunk) { out.set(chunk, offset); offset += chunk.length; });
    return out;
  }
  /** Baixa ``url`` (um dos dois endereços oficiais) e devolve no máximo ``maxBytes`` bytes. */
  async function fetchLimited(url, maxBytes, options) {
    options = options || {};
    if (url !== CONFIG_URL && url !== SIGNATURE_URL) throw new TransportError("url");
    var fetchImpl = options.fetchImpl || (typeof root.fetch === "function" ? root.fetch.bind(root) : null);
    if (!fetchImpl) throw new TransportError("network", "sem fetch");
    var controller = typeof root.AbortController === "function" ? new root.AbortController() : null;
    var timer;
    var timeout = new Promise(function (resolve, reject) {
      timer = setTimeout(function () {
        if (controller) controller.abort();
        reject(new TransportError("timeout"));
      }, options.timeoutMs || TIMEOUT_MS);
    });
    var work = (async function () {
      var response = await fetchImpl(url, {
        method: "GET", headers: { Accept: "application/json" }, redirect: "error", credentials: "omit",
        cache: "no-store", referrerPolicy: "no-referrer", signal: controller ? controller.signal : undefined
      });
      if (response.redirected || response.url !== url) throw new TransportError("redirect");
      if (response.status !== 200) throw new TransportError("http", String(response.status));
      var declared = response.headers.get("Content-Length");
      if (declared !== null && (!/^[0-9]{1,12}$/.test(declared) || Number(declared) > maxBytes)) {
        throw new TransportError("too_large");
      }
      return readLimited(response, maxBytes);
    })();
    work.catch(function () {});   // quem perder a corrida não pode virar erro não tratado
    try {
      return await Promise.race([work, timeout]);
    } catch (error) {
      if (error instanceof TransportError) throw error;
      if (error && error.name === "AbortError") throw new TransportError("timeout");
      throw new TransportError("network", errorCode(error));
    } finally {
      clearTimeout(timer);
    }
  }

  // ---- armazenamento: cache da configuração assinada e estado contra retrocesso --------------------------------------
  // Duas entradas no localStorage do site (nada mais é gravado; nada do que a pessoa escolhe é guardado):
  //  * pt2vhf-support-cache: os bytes baixados de support.json e .sig, sem alteração, num único registro (a troca é
  //    atômica: os dois arquivos sempre combinam). Só entram aqui depois de validados, e são validados de novo
  //    (assinatura incluída) toda vez que são lidos;
  //  * pt2vhf-support-state: maior versão já aceita com o SHA-256 dela, quando foi obtida, bloqueio por falha de
  //    segurança e contagem de falhas para o recuo entre tentativas.
  // Um estado ilegível vale como zerado, e com isso o cache deixa de ser aceito. Sem armazenamento (modo privado,
  // bloqueio do navegador), tudo funciona só em memória durante a visita.
  var CACHE_KEY = "pt2vhf-support-cache";
  var STATE_KEY = "pt2vhf-support-state";
  var MAX_STORED = 64 * 1024;
  function defaultState() {
    return { max_version: 0, max_sha256: "", fetched_at: 0, blocked: false, blocked_code: "", failures: 0, last_attempt: 0 };
  }
  function defaultStorage() {
    try { return root.localStorage || null; } catch (e) { return null; }
  }
  class Store {
    constructor(storage) { this.storage = storage || null; }
    static defaultState() { return defaultState(); }
    _read(key) {
      if (!this.storage) return null;
      try {
        var value = this.storage.getItem(key);
        return typeof value === "string" && value.length <= MAX_STORED ? value : null;
      } catch (e) { return null; }
    }
    _write(key, value) {
      if (!this.storage) return false;
      try { this.storage.setItem(key, value); return true; } catch (e) { return false; }
    }
    loadState() {
      var state = defaultState(), raw = this._read(STATE_KEY);
      if (raw === null) return state;
      try {
        var saved = JSON.parse(raw);
        if (!isObject(saved)) return defaultState();
        var ok = Object.keys(state).every(function (key) {
          if (!hasOwn(saved, key)) return false;
          var value = saved[key];
          if (key === "max_version" || key === "failures") return isInteger(value) && value >= 0 && value <= MAX_INT;
          if (key === "fetched_at" || key === "last_attempt") return typeof value === "number" && Number.isFinite(value);
          if (key === "blocked") return typeof value === "boolean";
          return typeof value === "string" && value.length <= 64;
        });
        if (!ok) return defaultState();
        Object.keys(state).forEach(function (key) { state[key] = saved[key]; });
      } catch (e) {
        return defaultState();
      }
      return state;
    }
    saveState(state) { return this._write(STATE_KEY, JSON.stringify(state)); }
    loadCache() {
      var raw = this._read(CACHE_KEY), saved;
      if (raw === null) return null;
      try { saved = JSON.parse(raw); } catch (e) { return null; }
      if (!hasExactly(saved, ["config", "signature"])) return null;
      var config = base64Decode(saved.config), signature = base64Decode(saved.signature);
      if (!config || !signature || config.length > MAX_CONFIG_BYTES || signature.length > MAX_SIGNATURE_BYTES) return null;
      return [config, signature];
    }
    saveCache(configRaw, signatureRaw) {
      return this._write(CACHE_KEY, JSON.stringify({ config: base64Encode(configRaw), signature: base64Encode(signatureRaw) }));
    }
    clearCache() {
      if (!this.storage) return;
      try { this.storage.removeItem(CACHE_KEY); } catch (e) { /* nada a fazer */ }
    }
  }

  // ---- serviço: busca, valida, guarda e expõe a configuração; falha segura ------------------------------------------
  // * nada é buscado até alguém abrir a tela de apoio (status); a busca roda em segundo plano e nenhuma falha daqui
  //   interrompe o restante da página ou do site;
  // * só vale configuração com assinatura Ed25519 de uma chave embutida, não revogada, dentro da validade e com versão
  //   que não retrocede. Não existe caminho sem assinatura;
  // * falha de rede: usa o cache, se ele ainda passa em todas as validações e tem até 24 h;
  // * falha de segurança: desabilita as contribuições e descarta o cache, até uma nova validação bem-sucedida;
  // * os logs levam só códigos de motivo: nunca chaves, códigos Pix, valores ou dados pessoais.
  var MESSAGE_UNAVAILABLE = "Contribuições temporariamente indisponíveis. As demais funcionalidades permanecem operacionais.";
  function defaultLog(level, message) {
    var out = root.console;
    if (out) (level === "warning" ? out.warn : out.info).call(out, message);
  }
  class SupportService {
    /**
     * Opções (para os testes; a página usa o padrão): fetch(url, maxBytes) -> Promise<Uint8Array>, now() -> segundos,
     * storage (localStorage), trusted/revoked (âncoras; padrão: as embutidas acima), subtle (Web Crypto), log.
     */
    constructor(options) {
      options = options || {};
      this._fetch = options.fetch || function (url, maxBytes) { return fetchLimited(url, maxBytes); };
      this._now = options.now || function () { return Date.now() / 1000; };
      this._store = new Store(hasOwn(options, "storage") ? options.storage : defaultStorage());
      this._trusted = options.trusted || TRUSTED_KEYS;
      this._revoked = options.revoked || REVOKED_KEY_IDS;
      this._subtle = hasOwn(options, "subtle") ? options.subtle : platformSubtle();
      this._log = options.log || defaultLog;
      this._support = null;       // "ok", "unconfigured" ou "unsupported", decidido na primeira abertura
      this._ready = null;         // inicialização (estado + cache), uma vez
      this._pending = null;       // busca em segundo plano em andamento
      this._state = null;
      this._config = null;        // configuração validada em uso, ou null
      this._fetchedAt = 0;
      this._reason = "offline";
      this._refreshing = false;
    }
    /** Espera mínima antes de tentar de novo: dobra a cada falha, com teto. */
    static backoff(failures) {
      if (!(failures > 0)) return 0;
      return Math.min(BACKOFF_BASE_SECONDS * Math.pow(2, Math.min(failures - 1, 20)), BACKOFF_MAX_SECONDS);
    }

    // --- consulta -----------------------------------------------------------------------------------------------------
    /** Situação atual para a interface. Não espera a rede; dispara a busca em segundo plano se for a hora. */
    async status() {
      try {
        if (!this._ready) this._ready = this._initialize();
        await this._ready;
        if (this._support !== "ok") return this._snapshot(null, this._support, false);
        var now = this._now();
        this._expire(now);
        if (!this._refreshing && this._due(now)) {
          this._refreshing = true;
          this._pending = this._refreshGuarded();
        }
        this._expire(this._now());
        return this._snapshot(this._config, this._reason, this._refreshing);
      } catch (error) {
        this._log("warning", "PT2VHF Support: falha inesperada (" + errorCode(error) + "); contribuições desabilitadas");
        this._config = null;
        return this._snapshot(null, "blocked", false);
      }
    }
    /** Promessa que termina quando não há inicialização nem busca em andamento (para a interface e os testes). */
    async idle() {
      try { await this._ready; } catch (e) { /* status() já tratou */ }
      while (this._pending) {
        var pending = this._pending;
        await pending;
        if (this._pending === pending) this._pending = null;
      }
    }
    /** Endereço validado de um meio de contribuição por link, conferido de novo na hora de abrir. */
    url(method) {
      var config = this._current();
      var entry = config && (method === "buy_me_a_coffee" || method === "github_sponsors") ? config.methods[method] : null;
      if (!entry || !entry.enabled) throw new ValueError(MESSAGE_UNAVAILABLE);
      return validateUrl(method, entry.url);
    }
    /**
     * Pix Copia e Cola e matriz do QR Code, a partir da configuração validada. ``amount``: texto digitado ou valor
     * sugerido ("25.00"); null gera um código de valor livre, em que quem paga informa o valor no aplicativo do banco.
     */
    pix(amount) {
      var config = this._current();
      var method = config ? config.methods.pix : null;
      if (!method || !method.enabled) throw new ValueError(MESSAGE_UNAVAILABLE);
      var value = amount === null || amount === undefined ? null : parseAmount(amount);
      var payload = buildPayload(method.key, method.merchant_name, method.merchant_city, value);
      return { success: true, amount: value === null ? null : formatAmount(value), payload: payload, qr: qrRows(payload),
        merchant_name: method.merchant_name, merchant_city: method.merchant_city };
    }
    _current() {
      if (this._support !== "ok" || this._state === null) return null;
      this._expire(this._now());
      return this._config;
    }
    _snapshot(config, reason, refreshing) {
      var methods = { pix: { enabled: false }, buy_me_a_coffee: { enabled: false }, github_sponsors: { enabled: false } };
      var state;
      if (config) {
        METHOD_NAMES.forEach(function (name) {
          var method = config.methods[name];
          if (!method.enabled) return;
          if (name === "pix") {
            methods.pix = { enabled: true, merchant_name: method.merchant_name, merchant_city: method.merchant_city,
              currency: CURRENCY, amounts: method.amounts.map(function (a) { return formatAmount(a); }),
              min_amount: formatAmount(CUSTOM_MIN), max_amount: formatAmount(CUSTOM_MAX) };
          } else {
            methods[name] = { enabled: true, url: method.url };
          }
        });
        state = "ok";
        reason = "ok";
        if (!METHOD_NAMES.some(function (name) { return methods[name].enabled; })) {
          state = "unavailable";    // configuração válida, mas sem meio habilitado
          reason = "disabled";
        }
      } else if (refreshing) {
        state = "loading";
        reason = "loading";
      } else {
        state = "unavailable";
      }
      var out = { success: true, available: state === "ok", state: state, reason: reason, methods: methods, site: SITE_URL };
      if (state === "unavailable") out.message = MESSAGE_UNAVAILABLE;
      return out;
    }

    // --- inicialização ------------------------------------------------------------------------------------------------
    async _initialize() {
      var ids = Object.keys(this._trusted);
      if (ids.length === 0) { this._support = "unconfigured"; return; }      // sem chave embutida: nada de rede
      if (!(await this._ed25519Available(ids[0]))) { this._support = "unsupported"; return; }
      this._support = "ok";
      this._state = this._store.loadState();
      this._reason = this._state.blocked ? "blocked" : "offline";
      await this._loadCache(this._now());
    }
    /** O navegador verifica Ed25519? Sem isso o módulo fica indisponível e não acessa a rede. */
    async _ed25519Available(firstId) {
      var subtle = this._subtle;
      if (!subtle || typeof subtle.importKey !== "function" || typeof subtle.verify !== "function" ||
          typeof subtle.digest !== "function") {
        this._log("info", "PT2VHF Support: navegador sem Web Crypto");
        return false;
      }
      var raw;
      try { raw = decodePublicKey(this._trusted[firstId]); } catch (e) { return true; }  // a verificação recusará depois
      try {
        await subtle.importKey("raw", raw, { name: "Ed25519" }, false, ["verify"]);
        return true;
      } catch (error) {
        this._log("info", "PT2VHF Support: navegador sem Ed25519 na Web Crypto (" + errorCode(error) + ")");
        return false;
      }
    }

    // --- validação e estado em memória ---------------------------------------------------------------------------------
    /** Assinatura primeiro; só então o JSON é interpretado. Devolve [configuração, sha256]. */
    async _validate(configRaw, signatureRaw, now) {
      var signer = await verifySignature(configRaw, signatureRaw, this._trusted, this._revoked, this._subtle);
      var config = validateConfig(parseStrict(configRaw, MAX_CONFIG_BYTES));
      config.key_id = signer;   // identificador público da chave que assinou, para o log
      checkValidity(config, now);
      var digest = await sha256Hex(configRaw, this._subtle);
      if (config.config_version < this._state.max_version) throw new SecurityError("rollback");
      if (config.config_version === this._state.max_version && digest !== this._state.max_sha256) {
        throw new SecurityError("version_reused");
      }
      return [config, digest];
    }
    async _loadCache(now) {
      var state = this._state, cached = this._store.loadCache();
      if (state.blocked || !cached) return;
      try {
        var age = now - state.fetched_at;
        if (!(age >= -CLOCK_TOLERANCE_SECONDS && age <= CACHE_MAX_AGE_SECONDS)) throw new SecurityError("cache_age");
        var result = await this._validate(cached[0], cached[1], now);
        if (result[0].config_version !== state.max_version) throw new SecurityError("cache_version");
        this._config = result[0];
        this._fetchedAt = state.fetched_at;
        this._reason = "ok";
      } catch (error) {
        this._log("info", "PT2VHF Support: cache local ignorado (" + errorCode(error) + ")");
        this._store.clearCache();
      }
    }
    _expire(now) {
      if (this._config === null) return;
      var age = now - this._fetchedAt;
      try {
        if (!(age >= -CLOCK_TOLERANCE_SECONDS && age <= CACHE_MAX_AGE_SECONDS)) throw new SecurityError("cache_age");
        checkValidity(this._config, now);
      } catch (error) {
        this._config = null;
        this._reason = error.code === "expired" ? "expired" : "offline";
      }
    }
    _due(now) {
      var state = this._state;
      if (state.failures) {
        var elapsed = now - state.last_attempt;
        if (elapsed >= 0 && elapsed < SupportService.backoff(state.failures)) return false;
      }
      if (this._config === null) return true;
      return now - this._fetchedAt >= REFRESH_AFTER_SECONDS;
    }
    _noteFailure(now) {
      this._state.failures = Math.min(this._state.failures + 1, 64);
      this._state.last_attempt = now;
      this._saveState();
    }
    _saveState() {
      if (!this._store.saveState(this._state)) this._log("info", "PT2VHF Support: estado não gravado");
    }
    _block(now, code) {
      this._config = null;
      this._reason = "blocked";
      this._state.blocked = true;
      this._state.blocked_code = code;
      this._noteFailure(now);
      this._store.clearCache();
    }

    // --- busca --------------------------------------------------------------------------------------------------------
    async _refreshGuarded() {
      try {
        await this._refresh();
      } catch (error) {   // falha segura: erro inesperado desabilita, nunca derruba a página
        this._log("warning", "PT2VHF Support: falha inesperada (" + errorCode(error) + "); contribuições desabilitadas");
        this._block(this._now(), "internal");
      } finally {
        this._refreshing = false;
      }
    }
    async _refresh() {
      var now = this._now(), configRaw, signatureRaw;
      try {
        configRaw = await this._fetch(CONFIG_URL, MAX_CONFIG_BYTES);
        signatureRaw = await this._fetch(SIGNATURE_URL, MAX_SIGNATURE_BYTES);
      } catch (error) {
        this._noteFailure(now);
        if (this._config === null) this._reason = this._state.blocked ? "blocked" : "offline";
        this._log("info", "PT2VHF Support: configuração não obtida (" + errorCode(error) + ")");
        return;
      }
      var result;
      try {
        result = await this._validate(configRaw, signatureRaw, now);
      } catch (error) {
        if (!(error instanceof SecurityError)) throw error;
        this._block(now, error.code);
        this._log("warning", "PT2VHF Support: configuração recusada (" + error.code + "); contribuições desabilitadas até uma nova validação");
        return;
      }
      var config = result[0], state = this._state;
      state.max_version = config.config_version;
      state.max_sha256 = result[1];
      state.fetched_at = now;
      state.blocked = false;
      state.blocked_code = "";
      state.failures = 0;
      state.last_attempt = now;
      if (!this._store.saveCache(configRaw, signatureRaw)) this._log("info", "PT2VHF Support: cache não gravado");
      this._saveState();
      this._config = config;
      this._fetchedAt = now;
      this._reason = "ok";
      this._log("info", "PT2VHF Support: configuração versão " + config.config_version + " validada (chave " + config.key_id + ")");
    }
  }

  var trust = Object.freeze({
    CONFIG_URL: CONFIG_URL, SIGNATURE_URL: SIGNATURE_URL, ALGORITHM: ALGORITHM, TRUSTED_KEYS: TRUSTED_KEYS,
    REVOKED_KEY_IDS: REVOKED_KEY_IDS, SITE_URL: SITE_URL, GITHUB_SPONSORS_URL: GITHUB_SPONSORS_URL,
    BUYMEACOFFEE_URL: BUYMEACOFFEE_URL, BUYMEACOFFEE_HOSTS: BUYMEACOFFEE_HOSTS, ALLOWED_HOSTS: ALLOWED_HOSTS,
    MAX_CONFIG_BYTES: MAX_CONFIG_BYTES, MAX_SIGNATURE_BYTES: MAX_SIGNATURE_BYTES, TIMEOUT_MS: TIMEOUT_MS,
    CACHE_MAX_AGE_SECONDS: CACHE_MAX_AGE_SECONDS, REFRESH_AFTER_SECONDS: REFRESH_AFTER_SECONDS,
    MAX_VALIDITY_SECONDS: MAX_VALIDITY_SECONDS, CLOCK_TOLERANCE_SECONDS: CLOCK_TOLERANCE_SECONDS,
    BACKOFF_BASE_SECONDS: BACKOFF_BASE_SECONDS, BACKOFF_MAX_SECONDS: BACKOFF_MAX_SECONDS
  });

  return Object.freeze({
    SupportError: SupportError, TransportError: TransportError, SecurityError: SecurityError, ValueError: ValueError,
    MESSAGE_UNAVAILABLE: MESSAGE_UNAVAILABLE,
    trust: trust,
    pix: pix,
    strictJson: Object.freeze({ parse: parseStrict, MAX_DEPTH: MAX_DEPTH, MAX_STRING: MAX_STRING, MAX_KEY: MAX_KEY,
      MAX_ITEMS: MAX_ITEMS, MAX_INT: MAX_INT }),
    schema: Object.freeze({ SCHEMA_VERSION: SCHEMA_VERSION, validateConfig: validateConfig, checkValidity: checkValidity }),
    urls: Object.freeze({ validate: validateUrl }),
    signature: Object.freeze({ keyId: keyId, decodePublicKey: decodePublicKey, parseSignatureFile: parseSignatureFile,
      verify: verifySignature }),
    client: Object.freeze({ fetchLimited: fetchLimited }),
    Store: Store,
    SupportService: SupportService
  });
});
