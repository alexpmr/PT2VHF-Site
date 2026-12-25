(function () {
  "use strict";

  var baseProducts = window.PT2VHF_PRODUCTS || [];
  var products = baseProducts.slice();
  var programId = document.body.getAttribute("data-program") || "";
  // Página única do PT2VHF APRS Client (/aprs): um produto com várias distribuições (data-programs="aprs aprs-android").
  var programIds = (document.body.getAttribute("data-programs") || programId).split(/\s+/).filter(Boolean);
  // Produtos que aparecem como plataforma de outro (não ganham cartão próprio no catálogo).
  var PLATFORM_OF = { "aprs-android": "aprs" };
  // Na página única, capturas, vídeos e changelog de cada plataforma vão para blocos próprios (lado a lado / no fim).
  var HUB = document.body.hasAttribute("data-programs");
  var LANGS = ["pt", "en", "es", "fr", "de", "it", "zh", "pl", "ms", "hu", "tr", "cs", "id", "th"];
  var LOCALES = { pt:"pt-BR", en:"en-US", es:"es-ES", fr:"fr-FR", de:"de-DE", it:"it-IT", zh:"zh-CN", pl:"pl-PL", ms:"ms-MY", hu:"hu-HU", tr:"tr-TR", cs:"cs-CZ", id:"id-ID", th:"th-TH" };
  var LANG_DICT = window.PT2VHF_I18N || {};
  var selectedLang = "pt";
  var manifestData = null;

  function normalizeLanguage(value) {
    var code = String(value || "").toLowerCase().split("-")[0];
    return LANGS.indexOf(code) !== -1 ? code : "pt";
  }
  // Idioma do site = idioma do navegador (que normalmente segue o do sistema): o primeiro da lista de
  // preferências que o site tem; sem nenhum, inglês. O seletor muda o idioma só nesta aba (sessionStorage);
  // ?lang na URL e a escolha antiga salva no navegador não prendem mais o idioma.
  function browserLanguage() {
    var list = [];
    try { list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""]; } catch (e) {}
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || "").toLowerCase().split("-")[0];
      if (LANGS.indexOf(code) !== -1) return code;
    }
    return "en";
  }
  (function () {
    var manual = "";
    try { manual = sessionStorage.getItem("pt2vhf-language") || ""; } catch (e) {}
    try { localStorage.removeItem("pt2vhf-language"); } catch (e) {}
    selectedLang = LANGS.indexOf(manual) !== -1 ? manual : browserLanguage();
    var url = new URL(location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.delete("lang");
      try { history.replaceState(null, "", url.pathname + url.search + url.hash); } catch (e) {}
    }
  })();

  function t(key) {
    var own = LANG_DICT[selectedLang] && LANG_DICT[selectedLang].ui;
    var fallback = LANG_DICT.pt && LANG_DICT.pt.ui;
    return (own && own[key]) || (fallback && fallback[key]) || key;
  }
  window.PT2VHF_I18N_T = t;
  window.PT2VHF_I18N_CAPTION = function (shot) {
    var key = shot.captionId;
    if (programId === "mesh" && window.PT2VHF_MESH_SITE) {
      var meshLanguage = window.PT2VHF_MESH_SITE[selectedLang] || window.PT2VHF_MESH_SITE.pt;
      var found = meshLanguage && meshLanguage.captions && meshLanguage.captions[key];
      if (found) return found;
    }
    if (shot.captions && shot.captions[selectedLang]) return shot.captions[selectedLang];
    var own = LANG_DICT[selectedLang] && LANG_DICT[selectedLang].captions;
    var fallback = LANG_DICT.pt && LANG_DICT.pt.captions;
    return (own && own[key]) || (fallback && fallback[key]) || shot.caption;
  };
  function applyLocaleProducts() {
    var tr = (LANG_DICT[selectedLang] && LANG_DICT[selectedLang].products) || {};
    var order = ["aprs", "aprs-android", "prop", "mesh", "sat", "sdr", "prog", "qsl"];
    products = baseProducts.map(function (p) {
      var product=Object.assign({}, p, tr[p.id] || {});
      if (p.id === "mesh" && window.PT2VHF_MESH_SITE) {
        Object.assign(product, window.PT2VHF_MESH_SITE[selectedLang] || window.PT2VHF_MESH_SITE.pt || {});
      }
      if (p.id === "prop" && window.PT2VHF_PROP_SITE) {
        Object.assign(product, window.PT2VHF_PROP_SITE[selectedLang] || window.PT2VHF_PROP_SITE.pt || {});
      }
      var logs = window.PT2VHF_CHANGELOGS && window.PT2VHF_CHANGELOGS[p.id];
      if (logs) Object.assign(product, logs[selectedLang] || logs.pt || {});
      return product;
    }).sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });
    document.documentElement.lang = LOCALES[selectedLang];
  }

  function textAt(selector, key) {
    var el = document.querySelector(selector);
    if (el) el.textContent = t(key);
  }
  function localizeStatic() {
    // Páginas com uma versão completa por idioma (ex.: /privacidade): mostra a do idioma atual ou, sem ela, a inglesa.
    var blocks = document.querySelectorAll("[data-lang-block]");
    if (blocks.length) {
      var wanted = document.querySelector('[data-lang-block="' + selectedLang + '"]') ? selectedLang : "en";
      Array.prototype.forEach.call(blocks, function (el) { el.hidden = el.getAttribute("data-lang-block") !== wanted; });
    }
    // Faixas de tópicos (eyebrow) escritas em português no HTML: traduzidas por staticText.
    var staticText = (LANG_DICT[selectedLang] && LANG_DICT[selectedLang].staticText) || {};
    Array.prototype.forEach.call(document.querySelectorAll(".eyebrow:not([data-contact])"), function (el) {
      if (!el.hasAttribute("data-pt-text")) el.setAttribute("data-pt-text", el.textContent.trim());
      var original = el.getAttribute("data-pt-text");
      if (selectedLang === "pt") el.textContent = original;
      else if (staticText[original]) el.textContent = staticText[original];
    });
    textAt("a.skip", "skipLink");
    var crumb = document.querySelector("nav.breadcrumb");
    if (crumb) crumb.setAttribute("aria-label", t("breadcrumbLabel"));
    var heroCaption = document.getElementById("prop-hero-caption");
    if (heroCaption) {
      var heroText = window.PT2VHF_I18N_CAPTION({captionId:"propLive",caption:"Mapa de calor e monitoramento de bandas em operação"});
      heroCaption.textContent = heroText;
      var heroImage = document.querySelector(".prop-hero-screenshot img");
      if (heroImage) heroImage.alt = heroText;
      var heroLink = document.querySelector(".prop-hero-screenshot a");
      if (heroLink) heroLink.setAttribute("aria-label", heroText);
    }
    if (document.body.hasAttribute("data-own-title")) {
      // Página com textos próprios (ex.: /speed, traduzida por page-i18n.js): nada da home nem de produto.
    } else if (!programId) {
      var home = {
        ".hero .eyebrow":"homeEyebrow", ".hero h1":"homeTitle",
        ".hero .lead":"homeLead", ".hero-actions a:first-child":"homeExplore",
        ".hero-actions a:nth-child(2)":"homeKnow", "#visao-geral-titulo":"catalogTitle",
        ".catalog-heading > div > p":"catalogIntro", "#instalacao-titulo":"installationTitle",
        ".steps li:nth-child(1) h3":"step1Title", ".steps li:nth-child(1) p":"step1Desc",
        ".steps li:nth-child(2) h3":"step2Title", ".steps li:nth-child(2) p":"step2Desc",
        ".steps li:nth-child(3) h3":"step3Title", ".steps li:nth-child(3) p":"step3Desc",
        "#instalacao .note":"downloadWarning", "#sobre-titulo":"aboutTitle",
        ".about > div:first-child p:nth-of-type(1)":"aboutText1",
        ".about > div:first-child p:nth-of-type(2)":"aboutText2",
        "#contato-titulo":"contactTitle", ".contact p":"contactIntro"
      };
      Object.keys(home).forEach(function (sel) { textAt(sel, home[sel]); });
    } else {
      var selectors = {
        ".breadcrumb a":"detailHome",
        ".hero-actions a:first-child":"downloadsButton",
        ".hero-actions a:nth-child(2)":"featuresButton",
        "#related-title":"relatedTitle", ".related-projects .section-head p":"relatedDesc",
        ".all-projects a":"allProjects", "#project-contact-title":"helpTitle",
        ".project-contact p":"helpDesc", ".project-contact .btn":"helpButton"
      };
      Object.keys(selectors).forEach(function (sel) { textAt(sel, selectors[sel]); });
      var current = products.filter(function (p) { return p.id === programId; })[0];
      if (current && !document.body.hasAttribute("data-programs")) {
        var lead = document.querySelector(".program-hero .lead");
        if (lead) lead.textContent = current.summary || current.tagline;
      }
    }
    textAt('.site-nav a[href^="#instalacao"]', "navInstallation");
    textAt('.site-nav a[href^="#contato"]', "navContact");
    textAt('.site-nav a[href^="/#contato"]', "navContact");
    var footer = document.querySelector(".footer-inner p:first-child");
    if (footer && footer.lastChild && footer.lastChild.nodeType === 3) {
      footer.lastChild.textContent = " PT2VHF. " + t("footerRights");
    }

    var siteLanguage=(window.PT2VHF_SITE_PAGE_I18N||{})[selectedLang]||(window.PT2VHF_SITE_PAGE_I18N||{}).pt;
    if (siteLanguage) {
      [
        [".site-nav-home","navHome"],
        [".site-nav-projects-label","navProjects"],
        [".site-nav-about","navAbout"],
        [".site-nav-contact","navContact"],
        [".site-nav-support","navSupport"]
      ].forEach(function(pair){
        var element=document.querySelector(pair[0]);
        if(!element)return;
        if(pair[1]==="navProjects"){
          element.textContent=siteLanguage.navProjects+" ";
          var chevron=document.createElement("span");
          chevron.className="site-nav-caret";
          chevron.setAttribute("aria-hidden","true");
          chevron.textContent="▾";
          element.appendChild(chevron);
          element.setAttribute("aria-label",siteLanguage.navProjects);
        } else {
          if(siteLanguage[pair[1]])element.textContent=siteLanguage[pair[1]];
        }
      });
      if (!programId) {
        var aboutLink=document.querySelector(".hero-banner-bottom .hero-actions a:nth-child(2)");
        if (aboutLink) aboutLink.textContent=siteLanguage.aboutButton;
      }
      if(document.body.classList.contains("contact-page")){
        Array.prototype.forEach.call(document.querySelectorAll("[data-contact]"),function(el){
          var key=el.getAttribute("data-contact");
          if(!siteLanguage[key])return;
          // Textos marcados com data-contact-rich aceitam **negrito** (o resto é escapado)
          if(el.hasAttribute("data-contact-rich"))el.innerHTML=esc(siteLanguage[key]).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
          else el.textContent=siteLanguage[key];
        });
      }
    }
    syncQuickLanguageButtons();
    var meta = document.querySelector('meta[name="description"]');
    var currentProduct = products.filter(function (p) { return p.id === programId; })[0];
    if (document.body.hasAttribute("data-programs")) {
      // Página única do APRS Client: título e descrição traduzidos por aprs-hub.js.
    } else if (currentProduct) {
      var suffixes = { pt:"Recursos e downloads", en:"Features and downloads", es:"Funciones y descargas", fr:"Fonctions et téléchargements", de:"Funktionen und Downloads", it:"Funzioni e download", zh:"功能与下载", pl:"Funkcje i pobieranie", ms:"Ciri dan muat turun", hu:"Funkciók és letöltések", tr:"Özellikler ve indirmeler", cs:"Funkce a stažení", id:"Fitur dan unduhan", th:"คุณสมบัติและดาวน์โหลด" };
      document.title = currentProduct.name + " — " + suffixes[selectedLang];
      if (meta) meta.setAttribute("content", currentProduct.summary || currentProduct.tagline);
    } else if (document.body.hasAttribute("data-own-title")) {
      // Título e descrição traduzidos pela própria página (page-i18n.js).
    } else if (document.querySelector("[data-lang-block]:not([hidden])")) {
      var shown = document.querySelector("[data-lang-block]:not([hidden])");
      document.title = shown.getAttribute("data-title") + " — PT2VHF";
      if (meta) meta.setAttribute("content", shown.getAttribute("data-description"));
    } else if(document.body.classList.contains("contact-page") && siteLanguage) {
      var isAbout=document.body.classList.contains("about-page");
      document.title=siteLanguage[isAbout?"aboutPageTitle":"pageTitle"];
      if(meta)meta.setAttribute("content",siteLanguage[isAbout?"aboutPageDescription":"pageDescription"]);
    } else {
      document.title = "PT2VHF — " + t("catalogTitle");
      if (meta) meta.setAttribute("content", t("homeLead"));
    }
  }
  function setLanguage(lang) {
    selectedLang = normalizeLanguage(lang);
    try { sessionStorage.setItem("pt2vhf-language", selectedLang); } catch (e) {}
    applyLocaleProducts();
    merge(manifestData);
    render();
  }
  applyLocaleProducts();
  var galleryData = window.PT2VHF_GALLERIES || {};

  var ICONS = {
    android:
      '<rect x="9" y="3" width="14" height="26" rx="3"/><path d="M14 25h4"/><path d="M12.5 10.5a5 5 0 0 1 7 0M10.5 8a8 8 0 0 1 11 0"/>',
    qsl:
      '<rect x="4" y="7" width="24" height="18" rx="2"/><path d="M8 13h8M8 17h5"/><path d="M19 17l2.5 2.5L26 13"/>',
    prog:
      '<rect x="7" y="9" width="18" height="20" rx="3"/><path d="M11 9V3"/><path d="M11 14h10M11 18h10M11 22h6"/>',
    prop:
      '<path d="M3 27l7-9 5 5 6-11 8 15"/><path d="M6 10a14 14 0 0 1 20 0"/><path d="M10 14a8 8 0 0 1 12 0"/>',
    mesh:
      '<circle cx="16" cy="6" r="3"/><circle cx="6" cy="24" r="3"/><circle cx="26" cy="24" r="3"/><circle cx="16" cy="17" r="2.5"/><path d="M16 9v5.5M14 18.5l-6 4M18 18.5l6 4M9 24h14"/>',
    aprs:
      '<path d="M16 29s-9-8.5-9-15a9 9 0 0 1 18 0c0 6.5-9 15-9 15z"/><circle cx="16" cy="14" r="3"/>',
    sdr:
      '<rect x="3" y="8" width="26" height="18" rx="2"/><path d="M7 21l3-6 3 4 3-9 3 7 2-3 4 7"/><path d="M10 8l9-5"/>',
    sat:
      '<circle cx="16" cy="16" r="4"/><ellipse cx="16" cy="16" rx="14" ry="7" transform="rotate(-28 16 16)"/><path d="M24 3l5 5M24 8l5-5"/>'
  };

  function icon(name) {
    return (
      '<svg class="icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || "") +
      "</svg>"
    );
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function formatDate(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    var date = new Date(iso + "T12:00:00Z");
    return new Intl.DateTimeFormat(LOCALES[selectedLang], { day:"2-digit", month:"short", year:"numeric", timeZone:"UTC" }).format(date);
  }

  function versionLabel(p, f) {
    // Arquivo de versão anterior mantido no manifesto (ex.: Linux quando a release nova é só Windows).
    if (f && f.version) return "v" + esc(f.version);
    if (p.version) return "v" + esc(p.version);
    return p.loadError ? "—" : t("unreleased");
  }

  function shortName(p) {
    return p.name.replace(/^PT2VHF\s+/, "");
  }

  // Categorias de updates.json, na ordem em que aparecem na tabela
  // O catálogo público mostra apenas pacotes instaláveis ou portáteis.
  // Metadados do manifest (SHA-256 e demais arquivos) permanecem intactos
  // para compatibilidade com verificadores e atualizadores existentes.
  var CATEGORIES = [
    { id: "windows-installer", label: "Windows — Instalador" },
    { id: "windows-portable", label: "Windows — Portátil" },
    { id: "linux-deb", label: "Linux — .deb (Debian/Ubuntu)" },
    { id: "linux-targz", label: "Linux — .tar.gz" },
    { id: "linux-appimage", label: "Linux — AppImage" },
    { id: "macos", label: "macOS" },
    { id: "android-apk", label: "Android — APK" }
  ];
  var CATEGORY_IDS = CATEGORIES.map(function (c) { return c.id; });

  // Links do próprio site viram relativos, para funcionar também em testes locais
  var SITE = "https://www.pt2vhf.com/";

  function localUrl(url) {
    url = String(url || "");
    return url.indexOf(SITE) === 0 ? "/" + url.slice(SITE.length) : url;
  }

  function fileName(url) {
    return decodeURIComponent(String(url).split("/").pop());
  }

  function publicDownloadUrl(p, f) {
    return (p.id === "aprs" || p.id === "mesh" || p.id === "prop" || p.id === "sat" || p.id === "sdr" || p.id === "prog" || p.id === "qsl" || p.id === "aprs-android") && f.name
      ? "/download.php?product=" + p.id + "&file=" + encodeURIComponent(f.name)
      : localUrl(f.url);
  }

  function humanSize(bytes) {
    if (typeof bytes !== "number" || !isFinite(bytes)) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
    var mb = bytes / (1024 * 1024);
    return (mb < 100 ? mb.toFixed(1).replace(".", ",") : Math.round(mb)) + " MB";
  }

  function sortedFiles(p) {
    function rank(f) {
      var i = CATEGORY_IDS.indexOf(f.category);
      return i < 0 ? CATEGORIES.length : i;
    }
    return (p.files || [])
      .filter(function (f) { return f.url && CATEGORY_IDS.indexOf(f.category) !== -1; })
      .map(function (f, i) { return { f: f, i: i }; })
      .sort(function (a, b) { return rank(a.f) - rank(b.f) || a.i - b.i; })
      .map(function (x) { return x.f; });
  }

  // Observações e rótulos dos arquivos vêm do updates.json em português; o idioma traduz pelo texto
  // (fileText nos arquivos de idioma), com {v} no lugar da versão. Sem tradução, mostra o original.
  function fileText(text, version) {
    if (!text || selectedLang === "pt") return text;
    var map = (LANG_DICT[selectedLang] && LANG_DICT[selectedLang].fileText) || {};
    if (map[text]) return map[text];
    if (version && text.indexOf(version) !== -1) {
      var key = text.split(version).join("{v}");
      if (map[key]) return map[key].split("{v}").join(version);
    }
    return text;
  }

  function categoryLabel(f) {
    var i = CATEGORY_IDS.indexOf(f.category);
    var keys = { "windows-installer":"winInstaller", "windows-portable":"winPortable", "linux-deb":"linuxDeb", "linux-targz":"linuxTar", "linux-appimage":"linuxAppImage", "macos":"macOS" };
    return (keys[f.category] ? t(keys[f.category]) : (fileText(f.label, f.version) || f.category)) + (f.architecture ? " · " + f.architecture : "");
  }

  function downloadTable(p) {
    if (p.loadError) {
      return '<p class="soon load-error">' + esc(t("loadError")) + '</p>';
    }
    var files = sortedFiles(p);
    if (!files.length && (p.id === "aprs" || p.id === "mesh" || p.id === "prop") && Array.isArray(p.plannedFiles) && p.plannedFiles.length) {
      var rows = p.plannedFiles.map(function (f) {
        var key = esc(f.counterKey || f.category);
        return '<tr><th scope="row">' + esc(categoryLabel(f)) + '</th>' +
          '<td><span class="file-name">' + esc(f.name) + '</span></td>' +
          '<td class="mono">' + (p.developmentVersion ? 'v' + esc(p.developmentVersion) : '—') +
          '</td><td>—</td><td>—</td><td class="count-cell"><span class="download-count" data-count-product="' + esc(p.id) + '" data-count-category="' + key +
          '" aria-live="polite">—</span></td><td class="action"><span class="badge">' + esc(t("releasePending")) + '</span></td></tr>';
      }).join("");
      return '<div class="unreleased"><p class="status-detail">' + esc(p.id === "prop" ? (p.releaseStatus || t("statProp")) : t(p.id === "mesh" ? "statMesh" : "statAprs")) + '</p>' +
        '<div class="table-wrap"><table class="downloads"><thead><tr><th>' + esc(t("catCategory")) +
        '</th><th>' + esc(t("catFile")) + '</th><th>' + esc(t("catVersion")) +
        '</th><th>' + esc(t("catDate")) + '</th><th>' + esc(t("catSize")) + '</th><th class="count-cell">' + esc(t("catDownloads")) +
        '</th><th><span class="sr-only">' + esc(t("catStatus")) + '</span></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
    }
    if (!files.length) {
      var statusKey = "stat" + p.id.charAt(0).toUpperCase() + p.id.slice(1);
      return '<div class="unreleased"><span class="badge">' + esc(t("releasePending")) + '</span>' +
        '<p class="status-detail">' + esc(t(statusKey)) + '</p>' +
        (p.developmentVersion ? '<p class="build-version">' + esc(t("versionCode")) + ' <strong>v' + esc(p.developmentVersion) + '</strong> · ' + esc(t("notReleased")) + '</p>' : '') +
        (p.ciUrl ? '<a class="build-reference" href="' + esc(p.ciUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t("ciLink")) + '</a>' : '') +
        '</div>';
    }
    var detailKeys = { "windows-installer":"detailsProgInstaller", "windows-portable":"detailsProgPortable", "linux-deb":"detailsProgDeb", "linux-targz":"detailsProgTar" };
    var rows = files
      .map(function (f, i) {
        var detail = p.id === "prog" && detailKeys[f.category] ? t(detailKeys[f.category]) : fileText(f.detail, f.version || p.version);
        return (
          "<tr>" +
          '<th scope="row" data-label="' + esc(t("catCategory")) + '">' + esc(categoryLabel(f)) + "</th>" +
          '<td data-label="' + esc(t("catFile")) + '"><span class="file-cell"><span class="file-name">' + esc(f.name || fileName(f.url)) + "</span>" +
          (detail ? '<span class="file-label">' + esc(detail) + "</span>" : "") +
          "</span></td>" +
          '<td data-label="' + esc(t("catVersion")) + '" class="mono">' + versionLabel(p, f) + "</td>" +
          '<td data-label="' + esc(t("catDate")) + '" class="nowrap">' + (formatDate(f.date || p.date) || "—") + "</td>" +
          '<td data-label="' + esc(t("catSize")) + '" class="nowrap">' + (humanSize(f.size) || "—") + "</td>" +
          '<td data-label="' + esc(t("catDownloads")) + '" class="count-cell"><span class="download-count" data-count-product="' + esc(p.id) + '" data-count-category="' + esc(f.counterKey || f.category) + '" aria-live="polite">—</span></td>' +
          '<td class="action"><a class="btn btn-sm btn-primary" href="' + esc(publicDownloadUrl(p, f)) + '"' +
          ' data-counter-product="' + esc(p.id) + '" data-counter-category="' + esc(f.counterKey || f.category) + '"' +
          ((p.id === "aprs" || p.id === "mesh" || p.id === "prop" || p.id === "sat" || p.id === "sdr" || p.id === "prog" || p.id === "qsl" || p.id === "aprs-android") ? "" : " download") + '>' + esc(t("download")) +
          '<span class="sr-only"> ' + esc(f.name || fileName(f.url)) + "</span></a></td>" +
          "</tr>"
        );
      })
      .join("");
    return (
      '<div class="table-wrap">' +
      '<table class="downloads">' +
      "<caption class=\"sr-only\">" + esc(t("downloadsTitle")) + " — " + esc(p.name) + "</caption>" +
      "<thead><tr>" +
      '<th scope="col">' + esc(t("catCategory")) + '</th><th scope="col">' + esc(t("catFile")) + '</th><th scope="col">' + esc(t("catVersion")) + '</th>' +
      '<th scope="col">' + esc(t("catDate")) + '</th><th scope="col">' + esc(t("catSize")) + '</th><th scope="col" class="count-cell">' + esc(t("catDownloads")) + '</th><th scope="col"><span class="sr-only">' + esc(t("download")) + '</span></th>' +
      "</tr></thead>" +
      "<tbody>" + rows + "</tbody>" +
      "</table>" +
      "</div>"
    );
  }


  // Aviso de assinatura SignPath Foundation (exigência do programa OSS). Só aparece com p.signing.
  function signingNotice(p) {
    var s = p.signing;
    if (!s) return "";
    return '<p class="signing-notice"><strong>' + esc(s.label) + "</strong> " +
      'Free code signing provided by <a href="https://signpath.io" rel="noopener">SignPath.io</a>, ' +
      'certificate by <a href="https://signpath.org" rel="noopener">SignPath Foundation</a>. ' +
      esc(s.status) + ' <a href="https://github.com/alexpmr/PT2VHF-Mesh-Analyzer/blob/main/CODE_SIGNING_POLICY.md" rel="noopener">' +
      esc(s.policy) + "</a>.</p>";
  }

  // Vídeo de apresentação: só um botão local; o iframe do YouTube (sem cookies) é criado após o clique.
  var VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
  function videoEmbed(p) {
    var tx = p.videoText || {};
    var list = (Array.isArray(p.videos) ? p.videos : []).filter(function (v) { return v && VIDEO_ID.test(v.id || ""); });
    if (!list.length) return "";
    return '<div class="video-gallery' + (list.length > 1 ? " video-gallery-multi" : "") + '">' +
      list.map(function (v) {
        var title = v.title || p.name;
        return '<figure class="video-item">' +
          '<button type="button" class="video-facade" data-video-id="' + esc(v.id) + '" data-video-start="' + (Math.max(0, parseInt(v.start, 10) || 0)) + '" data-video-title="' + esc(title) + '">' +
          '<span class="video-play" aria-hidden="true"></span><span class="video-title">' + esc(title) + '</span>' +
          '<span class="video-label">' + esc(tx.play || "") + "</span></button>" +
          '<figcaption><a href="https://www.youtube.com/watch?v=' + esc(v.id) + '" rel="noopener">' + esc(tx.open || "YouTube") + "</a></figcaption>" +
          "</figure>";
      }).join("") +
      '<p class="video-note">' + esc(tx.note || "") + "</p>" +
      "</div>";
  }
  document.addEventListener("click", function (event) {
    var b = event.target.closest ? event.target.closest("button.video-facade") : null;
    if (!b) return;
    var id = b.getAttribute("data-video-id") || "";
    if (!VIDEO_ID.test(id)) return;
    var start = Math.max(0, parseInt(b.getAttribute("data-video-start"), 10) || 0);
    var frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0" + (start ? "&start=" + start : "");
    frame.title = b.getAttribute("data-video-title") || "";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    b.replaceWith(frame);
    frame.focus();
  });

  // Na página única o histórico sai só no bloco "Novidades" (inBlock), nunca dentro da seção da plataforma.
  function meshChangelog(p, inBlock) {
    if (HUB && !inBlock) return "";
    if (!Array.isArray(p.changelog) || !p.changelog.length) return "";
    var rows=p.changelog.slice(0,5).map(function (entry) {
      if (!entry || !/^\d+\.\d+(?:\.\d+)?$/.test(String(entry.version || ""))) return "";
      var changes=Array.isArray(entry.changes) ? entry.changes : [];
      return '<article class="mesh-history-entry">' +
        '<h4><span class="mesh-history-version">v' + esc(entry.version) +
        (entry.date ? ' <small class="mesh-history-date">(' + esc(formatDate(entry.date)) + ')</small>' : '') + '</span>' +
        '<span>' + esc(entry.title || "") + '</span></h4>' +
        '<ul>' + changes.slice(0,4).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") +
        '</ul></article>';
    }).join("");
    var title=p.historyTitle || window.PT2VHF_MESH_SITE?.[selectedLang]?.historyTitle || "Histórico de versões — últimas 5";
    var intro=p.historyIntro || window.PT2VHF_MESH_SITE?.[selectedLang]?.historyIntro || "Atualizações e correções confirmadas no changelog oficial.";
    return '<section class="mesh-changelog" id="changelog" aria-labelledby="mesh-history-title">' +
      '<h3 id="mesh-history-title">' + esc(title) + '</h3>' +
      '<p class="mesh-history-intro">' + esc(intro) + '</p>' +
      '<div class="mesh-history-list">' + rows + '</div></section>';
  }

  function screenshotGallery(p) {
    var images = galleryData[p.id] || [];
    var heading = window.PT2VHF_I18N_T ? window.PT2VHF_I18N_T("screenshots") : "Capturas de tela";
    if (!images.length) {
      return '<section class="screenshots" id="capturas"><h3>' + esc(heading) + '</h3>' +
        '<p class="screenshots-empty">' + esc(window.PT2VHF_I18N_T ? window.PT2VHF_I18N_T("screenshotsPending") : "Capturas reais deste projeto ainda não foram publicadas.") + '</p></section>';
    }
    var real = images.some(function (shot) { return shot.type === "screenshot"; });
    var intro = real
      ? (p.id === "mesh" && window.PT2VHF_MESH_SITE && window.PT2VHF_MESH_SITE[selectedLang] && window.PT2VHF_MESH_SITE[selectedLang].galleryIntro
         ? window.PT2VHF_MESH_SITE[selectedLang].galleryIntro
         : (window.PT2VHF_I18N_T ? window.PT2VHF_I18N_T("screenshotsIntro") : "Imagens reais da aplicação."))
      : (window.PT2VHF_I18N_T ? window.PT2VHF_I18N_T("visualIdentityOnly") : "Identidade visual do projeto; capturas de tela ainda não publicadas.");
    return '<section class="screenshots" id="capturas"><h3>' + esc(heading) + '</h3><p class="screenshots-intro">' + esc(intro) + '</p>' +
      '<div class="screenshot-grid">' + images.map(function (shot) {
        var caption = (window.PT2VHF_I18N_CAPTION ? window.PT2VHF_I18N_CAPTION(shot) : shot.caption) || p.name;
        return '<figure class="screenshot-card"><button type="button" class="screenshot-open" data-gallery-product="' + esc(p.id) +
          '" data-gallery-index="' + images.indexOf(shot) + '" aria-label="' + esc(caption) + '">' +
          '<img src="' + esc(shot.src) + '" alt="' + esc(caption) + '" loading="lazy"></button>' +
          '<figcaption>' + esc(caption) + '</figcaption></figure>';
      }).join("") + "</div></section>";
  }


  // Vídeo de demonstração do produto (YouTube sem cookies, responsivo 16:9).
  // Só carrega o iframe do YouTube quando a seção chega perto da tela (loading="lazy").
  var productVideos = { aprs: "v14kYRk6rEs", "aprs-android": "dPuZt7jmOLU" };
  var videoLabels = {
    pt:{title:"Vídeo",intro:"Veja o PT2VHF APRS Client em funcionamento.",open:"Assistir no YouTube"},
    en:{title:"Video",intro:"See PT2VHF APRS Client in action.",open:"Watch on YouTube"},
    es:{title:"Vídeo",intro:"Vea PT2VHF APRS Client en funcionamiento.",open:"Ver en YouTube"},
    fr:{title:"Vidéo",intro:"Découvrez PT2VHF APRS Client en action.",open:"Regarder sur YouTube"},
    de:{title:"Video",intro:"Sehen Sie PT2VHF APRS Client in Aktion.",open:"Auf YouTube ansehen"},
    it:{title:"Video",intro:"Guarda PT2VHF APRS Client in azione.",open:"Guarda su YouTube"},
    zh:{title:"视频",intro:"观看 PT2VHF APRS Client 的实际运行。",open:"在 YouTube 上观看"},
    pl:{title:"Wideo",intro:"Zobacz PT2VHF APRS Client w działaniu.",open:"Obejrzyj w YouTube"},
    ms:{title:"Video",intro:"Lihat PT2VHF APRS Client beraksi.",open:"Tonton di YouTube"},
    hu:{title:"Videó",intro:"Nézze meg működés közben a PT2VHF APRS Clientet.",open:"Megtekintés a YouTube-on"},
    tr:{title:"Video",intro:"PT2VHF APRS Client'ı çalışırken izleyin.",open:"YouTube'da izle"},
    cs:{title:"Video",intro:"Podívejte se na PT2VHF APRS Client v akci.",open:"Přehrát na YouTube"},
    id:{title:"Video",intro:"Lihat PT2VHF APRS Client beraksi.",open:"Tonton di YouTube"},
    th:{title:"วิดีโอ",intro:"ชม PT2VHF APRS Client ขณะใช้งานจริง",open:"ดูบน YouTube"}
  };
  function productVideo(p) {
    var id = productVideos[p.id];
    if (!id) return "";
    var l = videoLabels[selectedLang] || videoLabels.en;
    return '<section class="product-video" id="video" aria-labelledby="video-title"><h3 id="video-title">' + esc(l.title) + '</h3>' +
      '<p class="product-video-intro">' + esc(l.intro) + '</p>' +
      '<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(id) + '?rel=0" title="' + esc(p.name + " — " + l.title) +
      '" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>' +
      '<p class="product-video-link"><a href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener">' + esc(l.open) + '</a></p></section>';
  }

  // Lightbox acessível: sem nova aba, com imagem ampliada e navegação entre fotos.
  // Campos src (miniatura) e full (original) ficam separados. Até que um
  // original maior exista, a miniatura é ampliada dentro do modal.
  var meshGalleryDialog=null;
  var meshGalleryIndex=0;
  var meshGalleryEntries=[];
  var meshGalleryOpener=null;
  var galleryDialogLabels={
    pt:{close:"Fechar imagem",previous:"Imagem anterior",next:"Próxima imagem",count:"Imagem"},
    en:{close:"Close image",previous:"Previous image",next:"Next image",count:"Image"},
    es:{close:"Cerrar imagen",previous:"Imagen anterior",next:"Imagen siguiente",count:"Imagen"},
    fr:{close:"Fermer l'image",previous:"Image précédente",next:"Image suivante",count:"Image"},
    de:{close:"Bild schließen",previous:"Vorheriges Bild",next:"Nächstes Bild",count:"Bild"},
    it:{close:"Chiudi immagine",previous:"Immagine precedente",next:"Immagine successiva",count:"Immagine"},
    zh:{close:"关闭图片",previous:"上一张图片",next:"下一张图片",count:"图片"},
    pl:{close:"Zamknij obraz",previous:"Poprzedni obraz",next:"Następny obraz",count:"Obraz"},
    ms:{close:"Tutup imej",previous:"Imej sebelumnya",next:"Imej seterusnya",count:"Imej"},
    hu:{close:"Kép bezárása",previous:"Előző kép",next:"Következő kép",count:"Kép"},
    tr:{close:"Görseli kapat",previous:"Önceki görsel",next:"Sonraki görsel",count:"Görsel"},
    cs:{close:"Zavřít obrázek",previous:"Předchozí obrázek",next:"Další obrázek",count:"Obrázek"},
    id:{close:"Tutup gambar",previous:"Gambar sebelumnya",next:"Gambar berikutnya",count:"Gambar"},
    th:{close:"ปิดภาพ",previous:"ภาพก่อนหน้า",next:"ภาพถัดไป",count:"ภาพ"}
  };
  function getGalleryDialogLabels(){
    return galleryDialogLabels[selectedLang]||galleryDialogLabels.pt;
  }
  function ensureGalleryDialog(){
    if(meshGalleryDialog)return meshGalleryDialog;
    meshGalleryDialog=document.createElement("dialog");
    meshGalleryDialog.className="pt2vhf-gallery-dialog";
    meshGalleryDialog.setAttribute("aria-label", "Galeria de capturas de tela");
    meshGalleryDialog.innerHTML=
      '<div class="pt2vhf-gallery-frame">'+
      '<header class="pt2vhf-gallery-toolbar"><span class="pt2vhf-gallery-count"></span>'+
      '<button type="button" class="pt2vhf-gallery-close" data-gallery-action="close" aria-label="Fechar">×</button></header>'+
      '<div class="pt2vhf-gallery-viewer">'+
      '<button type="button" class="pt2vhf-gallery-prev" data-gallery-action="prev" aria-label="Anterior">‹</button>'+
      '<img class="pt2vhf-gallery-large" alt="" />'+
      '<button type="button" class="pt2vhf-gallery-next" data-gallery-action="next" aria-label="Próxima">›</button>'+
      '</div><p class="pt2vhf-gallery-caption"></p></div>';
    document.body.appendChild(meshGalleryDialog);
    meshGalleryDialog.addEventListener("click",function(e){
      var b=e.target.closest?e.target.closest("[data-gallery-action]"):null;
      if(b){
        var action=b.getAttribute("data-gallery-action");
        if(action==="close")meshGalleryDialog.close();
        else if(action==="prev")setGalleryIndex(meshGalleryIndex-1);
        else if(action==="next")setGalleryIndex(meshGalleryIndex+1);
        return;
      }
      if(e.target===meshGalleryDialog)meshGalleryDialog.close();
    });
    meshGalleryDialog.addEventListener("keydown",function(e){
      if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
        e.preventDefault();
        setGalleryIndex(meshGalleryIndex+(e.key==="ArrowLeft"?-1:1));
      }
    });
    meshGalleryDialog.addEventListener("close",function(){
      if(meshGalleryOpener&&meshGalleryOpener.isConnected)meshGalleryOpener.focus();
      meshGalleryOpener=null;
    });
    return meshGalleryDialog;
  }
  function setGalleryIndex(i){
    if(!meshGalleryEntries.length||!meshGalleryDialog)return;
    meshGalleryIndex=(i+meshGalleryEntries.length)%meshGalleryEntries.length;
    var shot=meshGalleryEntries[meshGalleryIndex];
    var caption=(window.PT2VHF_I18N_CAPTION?window.PT2VHF_I18N_CAPTION(shot):shot.caption)||"";
    var labels=getGalleryDialogLabels();
    var large=meshGalleryDialog.querySelector(".pt2vhf-gallery-large");
    // Arquivos originais são PNGs em resolução nativa (~1260px).
    // Em ausência do arquivo oficial, avisar explicitamente em vez de
    // apresentar a miniatura de 340px como se fosse a captura original.
    large.onerror=function(){
      large.onerror=null;
      large.src=shot.src;
      meshGalleryDialog.querySelector(".pt2vhf-gallery-caption").textContent=
        caption+" — "+(selectedLang==="pt"?"Original ainda não publicado":
        selectedLang==="es"?"Original aún no publicado":
        selectedLang==="en"?"Original not published yet":
        "Original unavailable");
    };
    large.src=shot.full||shot.src;
    large.alt=caption;
    meshGalleryDialog.querySelector(".pt2vhf-gallery-caption").textContent=caption;
    meshGalleryDialog.querySelector(".pt2vhf-gallery-count").textContent=
      labels.count+" "+(meshGalleryIndex+1)+" / "+meshGalleryEntries.length;
    [["close",labels.close],["prev",labels.previous],["next",labels.next]].forEach(function(pair){
      var el=meshGalleryDialog.querySelector('[data-gallery-action="'+pair[0]+'"]');
      if(el)el.setAttribute("aria-label",pair[1]);
    });
  }
  document.addEventListener("click",function(event){
    var opener=event.target.closest?event.target.closest("button.screenshot-open"):null;
    if(!opener)return;
    var product=opener.getAttribute("data-gallery-product");
    var ix=Number(opener.getAttribute("data-gallery-index"));
    var entries=galleryData[product]||[];
    if(!entries.length||!Number.isInteger(ix)||ix<0||ix>=entries.length)return;
    event.preventDefault();
    meshGalleryEntries=entries;
    meshGalleryOpener=opener;
    ensureGalleryDialog();
    setGalleryIndex(ix);
    if(!meshGalleryDialog.open)meshGalleryDialog.showModal();
    meshGalleryDialog.querySelector(".pt2vhf-gallery-close").focus();
  });

  function listBlock(title, items, render) {
    if (!items || !items.length) return "";
    return (
      '<div class="info-block">' +
      "<h3>" + title + "</h3>" +
      '<ul class="info-list">' + items.map(render).join("") + "</ul>" +
      "</div>"
    );
  }

  function renderOverview(el) {
    var otherOnly = el.getAttribute("data-overview-other") === "true";
    el.innerHTML = products
      .filter(function (p) { return !PLATFORM_OF[p.id] && (!otherOnly || programIds.indexOf(p.id) === -1); })
      .map(function (p) {
        return (
          '<a class="ov-card" href="/' + esc(p.id) + '">' +
          '<span class="product-icon">' + icon(p.icon) + "</span>" +
          '<span class="ov-text"><strong>' + esc(shortName(p)) + "</strong>" +
          '<span class="ov-tagline">' + esc(p.cardSummary || p.summary || p.tagline || "") + "</span>" +
          (p.id === "aprs" ? '<span class="ov-platforms mono">Android · Windows · Linux · macOS · iOS</span>' : "") +
          '<span class="ov-version' + (p.version ? "" : " is-soon") + '">' + versionLabel(p) + "</span>" +
          (!p.version && p.developmentVersion ? '<span class="ov-dev">Código v' + esc(p.developmentVersion) + '</span>' : '') +
          '<span class="ov-cta">' + esc(t("cardOpen")) + '</span></span>' +
          "</a>"
        );
      })
      .join("");
  }

  function renderPropIntro() {
    var root = document.getElementById("prop-intro-highlights");
    if (!root) return;
    var p = products.filter(function (item) { return item.id === "prop"; })[0];
    if (!p) return;
    var description = Array.isArray(p.description) ? p.description[0] : p.description;
    var features = p.features || [];
    root.innerHTML =
      '<div class="prop-intro-copy"><p class="prop-intro-kicker">' + esc(t("featuresTitle")) + '</p>' +
      '<p>' + esc(description || p.summary || "") + '</p></div>' +
      '<div class="prop-intro-feature-grid">' +
      features.map(function (feature) {
        return '<div class="prop-intro-feature"><span class="prop-intro-feature-dot" aria-hidden="true"></span>' +
          '<span>' + esc(feature) + '</span></div>';
      }).join("") +
      '</div>';
  }

  // Política de assinatura de código (SignPath Foundation), exigida na página de download dos programas assinados
  var SIGNPATH_PRODUCTS = { sat: true };
  function codeSigningPolicy(p) {
    if (!SIGNPATH_PRODUCTS[p.id]) return "";
    function link(href, text) {
      return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
    }
    var free = esc(t("signFree"))
      .replace("%1", link("https://about.signpath.io/", "SignPath.io"))
      .replace("%2", link("https://signpath.org/", "SignPath Foundation"));
    var roles = esc(t("signRoles"))
      .replace("%3", link("https://github.com/alexpmr", "Alex Rodrigues (PT2VHF)"));
    return '<div class="code-signing" id="code-signing-policy">' +
      '<h4>' + esc(t("signTitle")) + "</h4>" +
      "<p>" + free + "</p>" +
      "<p>" + roles + "</p>" +
      "<p>" + esc(t("signPrivacy")) + ' <a href="/privacidade-sat">' + esc(t("signPrivacyLink")) + "</a>.</p>" +
      '<p class="code-signing-terms">' + link("https://signpath.org/terms", esc(t("signTerms"))) + "</p>" +
      "</div>";
  }

  // Na página única, a seção de cada plataforma tem o próprio contêiner (data-program-id); as âncoras
  // internas (#recursos, #downloads, #video, #changelog) ficam com o produto principal e as das outras
  // plataformas ganham prefixo (ex.: #aprs-android-recursos), para não haver ids repetidos.
  var INNER_IDS = ["recursos", "downloads", "video", "video-title", "changelog", "mesh-history-title", "capturas"];
  function renderSections(el) {
    var sectionId = el.getAttribute("data-program-id") || programId;
    el.innerHTML = products
      .filter(function (p) { return p.id === sectionId; })
      .map(function (p, i) {
        if (sectionId !== programId) {
          return sectionHtml(p, i).replace(/ (id|aria-labelledby)="([^"]+)"/g, function (m, attr, value) {
            if (INNER_IDS.indexOf(value) === -1) return m;
            // "#aprs-android-downloads" já é o bloco de downloads; o título ganha outro nome.
            return " " + attr + '="' + p.id + "-" + (value === "downloads" ? "downloads-title" : value) + '"';
          });
        }
        return sectionHtml(p, i);
      })
      .join("");
  }
  function sectionHtml(p, i) {
        var paragraphs = [].concat(p.description || []);
        var aside =
          listBlock(esc(t("supportedTitle")), p.supported, function (s) {
            return typeof s === "string"
              ? "<li>" + esc(s) + "</li>"
              : "<li><strong>" + esc(s.name) + "</strong>" + (s.detail ? "<span>" + esc(s.detail) + "</span>" : "") + "</li>";
          }) +
          listBlock(esc(t("requirementsTitle")), p.requirements, function (r) { return "<li>" + esc(r) + "</li>"; });
        return (
          '<section class="section program' + (i % 2 ? " section-alt" : "") + '" id="' + esc(p.id) + '" aria-labelledby="' + esc(p.id) + '-titulo">' +
          '<div class="container">' +
          '<div class="program-head">' +
          '<div class="product-icon">' + icon(p.icon) + "</div>" +
          "<div>" +
          '<h2 id="' + esc(p.id) + '-titulo">' + esc(p.name) + "</h2>" +
          '<p class="program-meta"><span class="badge">' + versionLabel(p) + "</span>" +
          (p.date ? " <span>" + esc(t("launchDate")) + " " + formatDate(p.date) + "</span>" : "") +
          (!p.version && p.developmentVersion ? ' <span>' + esc(t("versionCode")) + ' v' + esc(p.developmentVersion) + '</span>' : '') +
          "</p>" +
          "</div>" +
          "</div>" +
          '<p class="tagline">' + esc(p.tagline) + "</p>" +
          '<div class="program-body' + (aside ? "" : " no-aside") + '">' +
          '<div class="program-main">' +
          '<div class="description">' + paragraphs.map(function (t) { return "<p>" + esc(t) + "</p>"; }).join("") + "</div>" +
          videoEmbed(p) +
          (p.id === "prop" ? "" :
            '<h3 id="recursos">' + esc(t("featuresTitle")) + '</h3>' +
            '<ul class="features">' +
            p.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") +
            "</ul>") +
          "</div>" +
          (aside ? '<aside class="program-aside">' + aside + "</aside>" : "") +
          "</div>" +
          (p.id === "qsl" || HUB ? "" : screenshotGallery(p)) +
          (HUB ? "" : productVideo(p)) +
          '<div class="program-downloads" id="' + esc(p.id) + '-downloads">' +
          '<h3 id="downloads">' + esc(t("downloadsTitle")) + '</h3>' +
          downloadTable(p) +
          signingNotice(p) +
          codeSigningPolicy(p) +
          "</div>" +
          (p.id === "qsl" ? screenshotGallery(p) : "") +
          meshChangelog(p) +
          "</div>" +
          "</section>"
        );
  }

  // Página única: cada bloco [data-hub-gallery|video|changelog="produto"] recebe o conteúdo daquela plataforma,
  // sem o título e sem os ids internos (o bloco já tem o próprio título, e não pode haver ids repetidos).
  function renderHubBlocks() {
    var kinds = { gallery: screenshotGallery, video: productVideo, changelog: meshChangelog };
    Object.keys(kinds).forEach(function (kind) {
      Array.prototype.forEach.call(document.querySelectorAll("[data-hub-" + kind + "]"), function (el) {
        var id = el.getAttribute("data-hub-" + kind);
        var p = products.filter(function (item) { return item.id === id; })[0];
        el.innerHTML = p ? kinds[kind](p, true)
          .replace(/<h3[^>]*>[\s\S]*?<\/h3>/, "")
          .replace(/ (id|aria-labelledby)="[^"]*"/g, "") : "";
      });
    });
  }

  // Junta os textos de products.js com versões e arquivos de updates.json
  var catalogUpdated = "";
  function merge(data) {
    manifestData = data;
    catalogUpdated = (data && data.updated) || "";
    var list = (data && data.products) || null;
    products.forEach(function (p) {
      var u = list && list[p.id];
      p.loadError = !list;
      p.version = (u && u.version) || "";
      p.date = (u && u.version && u.date) || "";
      p.files = (u && u.version && Array.isArray(u.files)) ? u.files : [];
      p.developmentVersion = (u && u.developmentVersion) || "";
      p.releaseStatus = (u && u.releaseStatus) || "";
      p.ciUrl = (u && u.ciUrl) || "";
      p.ciLabel = (u && u.ciLabel) || "";
      // Android só pelo Google Play: a versão exibida é a da loja (campo play), não a do APK antigo do site.
      if (PLATFORM_OF[p.id] && u && u.play && u.play.version) { p.version = u.play.version; p.date = ""; }
    });
  }

  function render() {
    localizeStatic();
    var updatedEl = document.getElementById("catalog-updated");
    if (updatedEl && catalogUpdated) updatedEl.textContent = t("catalogUpdated") + " " + formatDate(catalogUpdated);
    var overviewEl = document.getElementById("overview-list");
    if (overviewEl) renderOverview(overviewEl);

    Array.prototype.forEach.call(document.querySelectorAll("#program-sections, [data-program-id]"), renderSections);
    if (HUB) renderHubBlocks();
    renderPropIntro();
    renderDownloadCounters();
    renderStations();
    if (window.PT2VHF_RENDER_COMPARE) window.PT2VHF_RENDER_COMPARE(selectedLang);

    // Âncora na URL (ex.: /#prop): rola depois que as seções existem
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  }

  function load() {
    if (!window.fetch) return Promise.reject(new Error("fetch indisponível"));
    return fetch("/updates.json", { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
  }

  // Estatísticas por tipo de instalador, acumuladas independentemente da versão.
  // A API PHP usa armazenamento fora da raiz pública. Em hospedagem puramente
  // estática, os contadores permanecem indisponíveis (nunca inventar números).
  var cachedCounters = null;
  function renderDownloadCounters() {
    if (!cachedCounters) return;
    var elements = document.querySelectorAll("[data-count-product][data-count-category]");
    Array.prototype.forEach.call(elements, function (el) {
      var p = el.getAttribute("data-count-product");
      var c = el.getAttribute("data-count-category");
      if (!cachedCounters.counts || !cachedCounters.counts[p]) return;
      var n = cachedCounters.counts[p][c] || 0;
      el.textContent = new Intl.NumberFormat(document.documentElement.lang || "pt-BR").format(n);
      el.setAttribute("title", n + " " + (window.PT2VHF_I18N_T ? window.PT2VHF_I18N_T("downloadsCount") : "downloads acumulados"));
    });
  }
  function loadDownloadCounters() {
    return fetch("/download.php?mode=stats", { cache: "no-store" }).then(function (response) {
      if (!response.ok) throw new Error("Counter unavailable");
      return response.json();
    }).then(function (data) {
      if (!data || data.schema !== 1 || !data.counts) throw new Error("Invalid counters");
      cachedCounters = data;
      renderDownloadCounters();
    }).catch(function () {
      Array.prototype.forEach.call(document.querySelectorAll(".download-count"), function (el) {
        el.textContent = window.PT2VHF_I18N_T ? window.PT2VHF_I18N_T("counterUnavailable") : "Contador indisponível";
      });
    });
  }

  // Estações que usam o aplicativo (indicativos enviados na consulta de versão).
  // Ranking de países e, abaixo, os indicativos de cada país.
  var stationsData = null;
  function countryName(c) {
    if (c.cc && window.Intl && Intl.DisplayNames) {
      try {
        var name = new Intl.DisplayNames([LOCALES[selectedLang]], { type: "region" }).of(c.cc);
        if (name && name !== c.cc) return name;
      } catch (e) {}
    }
    return c.name || c.cc || "?";
  }
  // Imagem SVG (flag-icons, MIT): o Windows não desenha emojis de bandeira e mostraria só a sigla.
  function countryFlag(cc) {
    if (!/^[A-Z]{2}$/.test(cc || "") || cc === "ZZ") return "";
    return '<img src="/assets/img/flags/country/' + cc.toLowerCase() + '.svg" alt="" width="20" height="15" loading="lazy">';
  }
  // Instalações ativas (aproximado): visitantes únicos por dia no update.php, inclusive versões antigas.
  var installsData = null;
  function installsLine(fmt) {
    if (!installsData || !(installsData.average7 > 0)) return "";
    return '<p class="stations-installs">' + esc(t("installsActive").replace("{n}", fmt.format(installsData.average7))) + "</p>";
  }
  function renderStations() {
    var section = document.querySelector("[data-stations-product]");
    var body = document.getElementById("stations-body");
    if (!section || !body) return;
    var current = products.filter(function (p) { return p.id === programId; })[0];
    var app = (current && current.name) || "";
    var title = document.getElementById("stations-title");
    if (title && app) title.textContent = t("stationsTitle").replace("{app}", app);
    var intro = document.getElementById("stations-intro");
    if (intro) intro.textContent = t("stationsIntro");
    if (!stationsData) return;
    var list = stationsData.countries || [];
    var fmt = new Intl.NumberFormat(LOCALES[selectedLang]);
    if (!list.length) {
      body.innerHTML = installsLine(fmt) + '<p class="soon">' + esc(t("stationsEmpty")) + "</p>";
    } else {
      body.innerHTML =
        '<p class="stations-total">' + esc(t("stationsTotal").replace("{n}", fmt.format(stationsData.total)).replace("{c}", fmt.format(list.length))) + "</p>" +
        installsLine(fmt) +
        (typeof stationsData.activeTotal === "number"
          ? '<p class="stations-active-note"><span class="stations-active-dot" aria-hidden="true"></span>' +
            esc(t("stationsActive").replace("{n}", fmt.format(stationsData.activeTotal))) + "</p>"
          : "") +
        '<div class="table-wrap"><table class="stations-rank"><thead><tr><th>#</th><th>' + esc(t("stationsCountry")) +
        "</th><th>" + esc(t("stationsCount")) + "</th></tr></thead><tbody>" +
        list.map(function (c, i) {
          return "<tr><td>" + (i + 1) + '</td><td><a href="#estacoes-' + esc(c.cc || i) + '">' +
            '<span class="stations-flag" aria-hidden="true">' + countryFlag(c.cc) + "</span>" + esc(countryName(c)) +
            "</a></td><td>" + fmt.format(c.count) + "</td></tr>";
        }).join("") +
        "</tbody></table></div>" +
        list.map(function (c, i) {
          return '<div class="stations-country" id="estacoes-' + esc(c.cc || i) + '"><h3>' +
            '<span class="stations-flag" aria-hidden="true">' + countryFlag(c.cc) + "</span>" + esc(countryName(c)) +
            ' <span class="badge">' + fmt.format(c.count) + "</span></h3>" +
            '<ul class="stations-calls">' + c.calls.map(function (call) {
              var on = Array.isArray(c.active) && c.active.indexOf(call) !== -1;
              return on
                ? '<li class="mono is-active" title="' + esc(t("stationsActiveTitle")) + '">' + esc(call) + "</li>"
                : '<li class="mono">' + esc(call) + "</li>";
            }).join("") + "</ul></div>";
        }).join("");
    }
    section.hidden = false;
  }
  function loadStations() {
    var section = document.querySelector("[data-stations-product]");
    if (!section || !window.fetch) return;
    var product = section.getAttribute("data-stations-product");
    fetch("/installs.php?product=" + encodeURIComponent(product), { cache: "no-cache" }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (data) {
      if (data && data.schema === 1) { installsData = data; renderStations(); }
    }).catch(function () {});
    fetch("/stations.php?product=" + encodeURIComponent(product), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    }).then(function (data) {
      if (!data || data.schema !== 1 || !Array.isArray(data.countries)) throw new Error("Invalid stations");
      stationsData = data;
      renderStations();
    }).catch(function () { section.hidden = true; });
  }

  // APRS: o servidor registra a solicitação antes de servir o arquivo.
  // Jamais emitir um segundo POST no mesmo clique.
  document.addEventListener("click", function (event) {
    var a = event.target.closest ? event.target.closest("a[data-counter-product][data-counter-category]") : null;
    if (!a) return;
    if (["aprs", "prop", "mesh", "sat", "sdr", "prog", "qsl", "aprs-android"].indexOf(a.getAttribute("data-counter-product")) !== -1) {
      setTimeout(loadDownloadCounters, 900);
      setTimeout(loadDownloadCounters, 2800);
    } else if (window.navigator) {
      var form = new FormData();
      form.append("action", "count");
      form.append("product", a.getAttribute("data-counter-product"));
      form.append("category", a.getAttribute("data-counter-category"));
      if (navigator.sendBeacon) navigator.sendBeacon("/download.php", form);
      else if (window.fetch) fetch("/download.php", { method:"POST", body:form, keepalive:true, cache:"no-store" }).catch(function () {});
      setTimeout(loadDownloadCounters, 900);
    }
  }, true);
  window.addEventListener("focus", function () { if (programId) loadDownloadCounters(); });
  document.addEventListener("visibilitychange", function () {
    if (programId && !document.hidden) loadDownloadCounters();
  });

  // Preserva os favoritos antigos com âncoras no catálogo anterior.
  if (!programId) {
    var oldLink = /^#(aprs|prop|mesh|sat|sdr|prog|qsl)(-downloads)?$/.exec(location.hash);
    if (oldLink) window.location.replace("/" + oldLink[1] + (oldLink[2] ? "#downloads" : ""));
  }

  load()
    .then(merge, function (err) {
      if (window.console) console.warn("updates.json:", err);
      merge(null);
    })
    .then(function () {
      render();
      if (programId) loadDownloadCounters();
      loadStations();
    });

  // Fiel ao seletor do APRS Client: botão de idioma atual + menu vertical.
  var languageMeta = {
    pt: {name:"Português (Brasil)",file:"br.svg",alt:"Brasil"},
    en: {name:"English",file:"gb.svg",alt:"Reino Unido"},
    es: {name:"Español",file:"es.svg",alt:"Espanha"},
    fr: {name:"Français",file:"fr.svg",alt:"França"},
    de: {name:"Deutsch",file:"de.svg",alt:"Alemanha"},
    it: {name:"Italiano",file:"it.svg",alt:"Itália"},
    zh: {name:"简体中文",file:"cn.svg",alt:"China"},
    pl: {name:"Polski",file:"pl.svg",alt:"Polônia"},
    ms: {name:"Bahasa Melayu",file:"my.svg",alt:"Malásia"},
    hu: {name:"Magyar",file:"hu.svg",alt:"Hungria"},
    tr: {name:"Türkçe",file:"tr.svg",alt:"Turquia"},
    cs: {name:"Čeština",file:"cz.svg",alt:"Tchéquia"},
    id: {name:"Bahasa Indonesia",file:"id.svg",alt:"Indonésia"},
    th: {name:"ไทย",file:"th.svg",alt:"Tailândia"}
  };
  var languageSwitch = document.getElementById("languageQuickSwitch");
  var languageCurrent = document.getElementById("languageQuickCurrent");
  var languageMenu = document.getElementById("languageQuickMenu");
  var languageOptions = Array.prototype.slice.call(document.querySelectorAll(".language-quick-option"));
  function syncQuickLanguageButtons() {
    var meta = languageMeta[selectedLang] || languageMeta.pt;
    var label = document.getElementById("languageQuickCurrentLabel");
    var flag = document.getElementById("languageQuickCurrentFlag");
    if (label) label.textContent = meta.name;
    if (flag) {
      flag.src = "/assets/img/flags/" + meta.file;
      flag.alt = meta.alt;
    }
    if (languageSwitch) languageSwitch.setAttribute("aria-label", t("language"));
    if (languageCurrent) {
      languageCurrent.setAttribute("title", t("language"));
      languageCurrent.setAttribute("aria-label", t("language") + ": " + meta.name);
    }
    languageOptions.forEach(function (option) {
      var isActive = option.getAttribute("data-language") === selectedLang;
      option.classList.toggle("active", isActive);
      option.setAttribute("aria-checked", isActive ? "true" : "false");
    });
  }
  function setLanguageMenuOpen(open, focusChoice) {
    if (!languageMenu || !languageCurrent) return;
    languageMenu.hidden = !open;
    languageCurrent.setAttribute("aria-expanded", open ? "true" : "false");
    if (open && focusChoice) {
      var active = languageOptions.filter(function (option) {
        return option.getAttribute("aria-checked") === "true";
      })[0] || languageOptions[0];
      if (active) active.focus();
    }
  }
  if (languageSwitch && languageCurrent && languageMenu) {
    languageCurrent.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      setLanguageMenuOpen(languageMenu.hidden);
    });
    languageCurrent.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "Enter" && !languageMenu.hidden) {
        event.preventDefault();
        setLanguageMenuOpen(true, true);
      }
    });
    languageOptions.forEach(function (option) {
      option.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        var targetLang = option.getAttribute("data-language");
        if (targetLang && targetLang !== selectedLang) setLanguage(targetLang);
        setLanguageMenuOpen(false);
        languageCurrent.focus();
      });
    });
    languageMenu.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setLanguageMenuOpen(false);
        languageCurrent.focus();
        return;
      }
      if (["ArrowDown","ArrowUp","Home","End"].indexOf(event.key) === -1) return;
      event.preventDefault();
      var index = languageOptions.indexOf(document.activeElement);
      var nextIndex = index;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = languageOptions.length - 1;
      if (event.key === "ArrowDown") nextIndex = (index + 1) % languageOptions.length;
      if (event.key === "ArrowUp") nextIndex = (index < 0 ? 0 : (index - 1 + languageOptions.length) % languageOptions.length);
      if (languageOptions[nextIndex]) languageOptions[nextIndex].focus();
    });
    document.addEventListener("click", function (event) {
      if (!languageSwitch.contains(event.target)) setLanguageMenuOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !languageMenu.hidden) {
        setLanguageMenuOpen(false);
        languageCurrent.focus();
      }
    });
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Menu móvel
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }
})();
