/* Motor de tradução das páginas com textos próprios (/sonde, /speed, /cw, /privacidade-sonde, /404).
 * Os textos ficam em arquivos de dados (page-i18n.js, page-i18n-cw.js...), carregados antes deste, que
 * preenchem window.PT2VHF_PAGE_I18N[idioma]. Cada bloco (título, parágrafo, item, célula...) é reconhecido
 * pelo seu HTML em português, com os espaços normalizados; sem tradução, fica como está. Ao mudar um texto
 * dessas páginas, atualize a chave em português e as traduções. "@title:", "@desc:" e "@cta" tratam o título,
 * a descrição e o botão de download. Elementos com data-ota (versão, tamanho...) entram vazios na chave e
 * mantêm o valor atual ao trocar de idioma.
 * Idioma: o escolhido pelo main.js; sem ele, a escolha manual da aba (sessionStorage) ou o do navegador. */
(function () {
  var LANGS = ["pt", "en", "es", "fr", "de", "it", "zh", "ja", "pl", "ms", "hu", "tr", "cs", "id", "th"];
  var LOC = { pt: "pt-BR", en: "en", es: "es", fr: "fr", de: "de", it: "it", zh: "zh-CN", ja: "ja", pl: "pl", ms: "ms", hu: "hu", tr: "tr", cs: "cs", id: "id", th: "th" };
  var ALL = window.PT2VHF_PAGE_I18N || {};
  var OTA = /(<(\w+)[^>]*\sdata-ota="[^"]*"[^>]*>)[^<]*(<\/\2>)/g;
  function norm(s) { return s.replace(/\s+/g, " ").trim(); }
  function keyOf(html) { return norm(html.replace(OTA, "$1$3")); }
  function detect() {
    // Com o main.js na página, o idioma já foi escolhido por ele (mesma regra); senão, escolhe aqui.
    if (window.PT2VHF_I18N_T) return String(document.documentElement.lang || "pt").toLowerCase().split("-")[0];
    var lang = "";
    try { lang = sessionStorage.getItem("pt2vhf-language") || ""; } catch (e) {}
    if (LANGS.indexOf(lang) !== -1) return lang;
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || "").toLowerCase().split("-")[0];
      if (LANGS.indexOf(code) !== -1) return code;
    }
    return "en";
  }
  // Guarda o texto original (português) dos blocos que têm tradução, para trocar de idioma sem recarregar.
  var keys = {};
  LANGS.forEach(function (l) { if (ALL[l]) Object.keys(ALL[l]).forEach(function (k) { keys[k] = true; }); });
  var sel = "main h1,main h2,main h3,main p,main li,main th,main td,main .eyebrow,main .tag,main .sub,main .road,main .status > strong,main nav a,main a.btn,main a.cta,main label > span,main button,main figcaption";
  var blocks = [];
  Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) {
    var key = keyOf(el.innerHTML);
    if (keys[key]) blocks.push({ el: el, key: key, html: el.innerHTML });
  });
  function setHtml(el, html) {
    // Os valores atuais dos data-ota (preenchidos depois pelo site) sobrevivem à troca do texto.
    var keep = {};
    Array.prototype.forEach.call(el.querySelectorAll("[data-ota]"), function (x) { keep[x.getAttribute("data-ota")] = x.textContent; });
    el.innerHTML = html;
    Array.prototype.forEach.call(el.querySelectorAll("[data-ota]"), function (x) {
      var k = x.getAttribute("data-ota");
      if (Object.prototype.hasOwnProperty.call(keep, k)) x.textContent = keep[k];
    });
  }
  var meta = document.querySelector('meta[name="description"]');
  var original = { title: document.title, desc: meta ? meta.content : "" };
  var current = "";
  function apply(lang) {
    if (LANGS.indexOf(lang) === -1) lang = "en";
    if (lang === current) return;
    current = lang;
    var D = lang === "pt" ? {} : (ALL[lang] || {});
    window.PT2VHF_PAGE_LANG = lang;
    window.PT2VHF_PAGE_T = function (pt) { return D[pt] || pt; };
    document.title = D["@title:" + original.title] || original.title;
    if (meta) meta.content = D["@desc:" + original.desc] || original.desc;
    blocks.forEach(function (b) { if (b.el.isConnected) setHtml(b.el, D[b.key] || b.html); });
    // Botão de download do Speed (se existir): a versão vem do link.
    var cta = document.getElementById("release-link");
    var m = cta && /-v?(\d[\w.\-]*?)\.apk$/i.exec(cta.getAttribute("href") || "");
    if (cta && D["@cta"]) cta.textContent = D["@cta"] + (m ? " v" + m[1] : "");
  }
  var first = detect();
  if (!window.PT2VHF_I18N_T) document.documentElement.lang = LOC[first];
  apply(first);
  // Troca de idioma pelo seletor do site (o main.js muda <html lang>).
  if (window.MutationObserver) {
    new MutationObserver(function () { apply(String(document.documentElement.lang || "pt").toLowerCase().split("-")[0]); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
})();
