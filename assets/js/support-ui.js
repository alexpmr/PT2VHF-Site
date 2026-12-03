/* PT2VHF Support: página /support (Pix, Buy Me a Coffee, GitHub Sponsors), com a tela da v0.7.1 do Mesh Analyzer.
 *
 * Só esta página carrega o módulo. Os meios vêm de PT2VHFSupport.SupportService (assets/js/support.js), que só
 * expõe o que passou pela assinatura Ed25519 da configuração publicada. O Pix é só a chave, com um botão de copiar:
 * sem valores, QR Code nem Pix Copia e Cola. Tudo que vem da configuração é escrito como texto (textContent), nunca
 * como HTML. Nada é enviado, gravado ou acompanhado; copiar a chave não é pagamento. Qualquer falha só mostra
 * "Contribuições temporariamente indisponíveis"; o resto do site segue normal.
 */
(function () {
  "use strict";

  var TEXT = {
    pt: {
      pageTitle: "Apoie o projeto — PT2VHF",
      pageDescription: "Os aplicativos PT2VHF são 100% gratuitos, sem publicidade nem funções pagas. Contribuição voluntária por Pix ou Buy Me a Coffee.",
      title: "Apoie o projeto",
      introLead: "Todos os aplicativos PT2VHF são 100% gratuitos, sem publicidade, assinaturas obrigatórias ou limitações de funcionalidades.",
      introMore: "Sua contribuição voluntária ajuda a manter a infraestrutura, os equipamentos de teste e o desenvolvimento de novas funcionalidades.",
      loading: "Verificando os meios de contribuição...",
      unavailable: "Contribuições temporariamente indisponíveis. As demais funcionalidades permanecem operacionais.",
      methodsLabel: "Meios de contribuição",
      pixTitle: "Chave Pix",
      copy: "Copiar chave Pix",
      copied: "Chave Pix copiada. Cole no aplicativo do seu banco, na opção Pix.",
      copyFailed: "Não foi possível copiar. Selecione a chave e copie manualmente.",
      beneficiary: "Beneficiário esperado:",
      pixWarning: "Antes de confirmar o Pix, confira o nome e os dados do beneficiário apresentados pelo seu banco.",
      linksTitle: "Outras formas de contribuir",
      bmcDesc: "contribuição internacional",
      sponsorsDesc: "contribuição avulsa ou recorrente",
      linksNote: "Os links abrem em uma nova aba do navegador. O pagamento é feito no site do serviço, nunca no site PT2VHF.",
      thanks: "Obrigado pelo apoio! 73 de PT2VHF"
    },
    en: {
      pageTitle: "Support the project — PT2VHF",
      pageDescription: "PT2VHF apps are 100% free, with no advertising and no paid features. Voluntary contribution via Pix or Buy Me a Coffee.",
      title: "Support the project",
      introLead: "All PT2VHF applications are 100% free, with no advertising, mandatory subscriptions or feature limitations.",
      introMore: "Your voluntary contribution helps maintain the infrastructure, the test equipment and the development of new features.",
      loading: "Checking the contribution methods...",
      unavailable: "Contributions are temporarily unavailable. All other features remain operational.",
      methodsLabel: "Contribution methods",
      pixTitle: "Pix key",
      copy: "Copy Pix key",
      copied: "Pix key copied. Paste it in your banking app, under Pix.",
      copyFailed: "Could not copy. Select the key and copy it manually.",
      beneficiary: "Expected recipient:",
      pixWarning: "Before confirming the Pix, check the recipient's name and details shown by your bank.",
      linksTitle: "Other ways to contribute",
      bmcDesc: "international contribution",
      sponsorsDesc: "one-time or recurring contribution",
      linksNote: "Links open in a new browser tab. Payment happens on the service's website, never on the PT2VHF website.",
      thanks: "Thank you for your support! 73 de PT2VHF"
    },
    es: {
      pageTitle: "Apoye el proyecto — PT2VHF",
      pageDescription: "Las aplicaciones PT2VHF son 100 % gratuitas, sin publicidad ni funciones de pago. Contribución voluntaria por Pix o Buy Me a Coffee.",
      title: "Apoye el proyecto",
      introLead: "Todas las aplicaciones PT2VHF son 100 % gratuitas, sin publicidad, suscripciones obligatorias ni limitaciones de funciones.",
      introMore: "Su contribución voluntaria ayuda a mantener la infraestructura, los equipos de prueba y el desarrollo de nuevas funciones.",
      loading: "Verificando los medios de contribución...",
      unavailable: "Contribuciones temporalmente no disponibles. Las demás funciones siguen operativas.",
      methodsLabel: "Medios de contribución",
      pixTitle: "Clave Pix",
      copy: "Copiar clave Pix",
      copied: "Clave Pix copiada. Péguela en la aplicación de su banco, en la opción Pix.",
      copyFailed: "No se pudo copiar. Seleccione la clave y cópiela manualmente.",
      beneficiary: "Beneficiario esperado:",
      pixWarning: "Antes de confirmar el Pix, verifique el nombre y los datos del beneficiario que muestra su banco.",
      linksTitle: "Otras formas de contribuir",
      bmcDesc: "contribución internacional",
      sponsorsDesc: "contribución única o recurrente",
      linksNote: "Los enlaces se abren en una nueva pestaña del navegador. El pago se hace en el sitio del servicio, nunca en el sitio PT2VHF.",
      thanks: "¡Gracias por el apoyo! 73 de PT2VHF"
    },
    fr: {
      pageTitle: "Soutenir le projet — PT2VHF",
      pageDescription: "Les applications PT2VHF sont 100 % gratuites, sans publicité ni fonctions payantes. Contribution volontaire par Pix ou Buy Me a Coffee.",
      title: "Soutenir le projet",
      introLead: "Toutes les applications PT2VHF sont 100 % gratuites, sans publicité, abonnement obligatoire ni limitation de fonctionnalités.",
      introMore: "Votre contribution volontaire aide à maintenir l'infrastructure, le matériel de test et le développement de nouvelles fonctionnalités.",
      loading: "Vérification des moyens de contribution...",
      unavailable: "Contributions temporairement indisponibles. Toutes les autres fonctionnalités restent opérationnelles.",
      methodsLabel: "Moyens de contribution",
      pixTitle: "Clé Pix",
      copy: "Copier la clé Pix",
      copied: "Clé Pix copiée. Collez-la dans l'application de votre banque, dans l'option Pix.",
      copyFailed: "Impossible de copier. Sélectionnez la clé et copiez-la manuellement.",
      beneficiary: "Bénéficiaire attendu :",
      pixWarning: "Avant de confirmer le Pix, vérifiez le nom et les données du bénéficiaire affichés par votre banque.",
      linksTitle: "Autres façons de contribuer",
      bmcDesc: "contribution internationale",
      sponsorsDesc: "contribution ponctuelle ou récurrente",
      linksNote: "Les liens s'ouvrent dans un nouvel onglet du navigateur. Le paiement se fait sur le site du service, jamais sur le site PT2VHF.",
      thanks: "Merci pour votre soutien ! 73 de PT2VHF"
    },
    de: {
      pageTitle: "Projekt unterstützen — PT2VHF",
      pageDescription: "Die PT2VHF-Apps sind zu 100 % kostenlos, ohne Werbung und ohne kostenpflichtige Funktionen. Freiwilliger Beitrag per Pix oder Buy Me a Coffee.",
      title: "Projekt unterstützen",
      introLead: "Alle PT2VHF-Anwendungen sind zu 100 % kostenlos, ohne Werbung, Pflichtabonnements oder Funktionseinschränkungen.",
      introMore: "Ihr freiwilliger Beitrag hilft, die Infrastruktur, die Testgeräte und die Entwicklung neuer Funktionen zu erhalten.",
      loading: "Beitragsmöglichkeiten werden geprüft...",
      unavailable: "Beiträge sind vorübergehend nicht verfügbar. Alle anderen Funktionen bleiben in Betrieb.",
      methodsLabel: "Beitragsmöglichkeiten",
      pixTitle: "Pix-Schlüssel",
      copy: "Pix-Schlüssel kopieren",
      copied: "Pix-Schlüssel kopiert. Fügen Sie ihn in Ihrer Banking-App unter Pix ein.",
      copyFailed: "Kopieren nicht möglich. Markieren Sie den Schlüssel und kopieren Sie ihn manuell.",
      beneficiary: "Erwarteter Empfänger:",
      pixWarning: "Prüfen Sie vor dem Bestätigen des Pix den Namen und die Daten des Empfängers, die Ihre Bank anzeigt.",
      linksTitle: "Weitere Möglichkeiten zu unterstützen",
      bmcDesc: "internationaler Beitrag",
      sponsorsDesc: "einmaliger oder regelmäßiger Beitrag",
      linksNote: "Die Links öffnen sich in einem neuen Browser-Tab. Die Zahlung erfolgt auf der Website des Dienstes, nie auf der PT2VHF-Website.",
      thanks: "Vielen Dank für Ihre Unterstützung! 73 de PT2VHF"
    },
    it: {
      pageTitle: "Sostieni il progetto — PT2VHF",
      pageDescription: "Le app PT2VHF sono gratuite al 100%, senza pubblicità né funzioni a pagamento. Contributo volontario tramite Pix o Buy Me a Coffee.",
      title: "Sostieni il progetto",
      introLead: "Tutte le applicazioni PT2VHF sono gratuite al 100%, senza pubblicità, abbonamenti obbligatori o limitazioni delle funzioni.",
      introMore: "Il tuo contributo volontario aiuta a mantenere l'infrastruttura, le apparecchiature di prova e lo sviluppo di nuove funzioni.",
      loading: "Verifica dei metodi di contributo...",
      unavailable: "Contributi temporaneamente non disponibili. Tutte le altre funzioni restano operative.",
      methodsLabel: "Metodi di contributo",
      pixTitle: "Chiave Pix",
      copy: "Copia chiave Pix",
      copied: "Chiave Pix copiata. Incollala nell'app della tua banca, nell'opzione Pix.",
      copyFailed: "Impossibile copiare. Seleziona la chiave e copiala manualmente.",
      beneficiary: "Beneficiario previsto:",
      pixWarning: "Prima di confermare il Pix, controlla il nome e i dati del beneficiario mostrati dalla tua banca.",
      linksTitle: "Altri modi per contribuire",
      bmcDesc: "contributo internazionale",
      sponsorsDesc: "contributo singolo o ricorrente",
      linksNote: "I link si aprono in una nuova scheda del browser. Il pagamento avviene sul sito del servizio, mai sul sito PT2VHF.",
      thanks: "Grazie per il sostegno! 73 de PT2VHF"
    },
    zh: {
      pageTitle: "支持本项目 — PT2VHF",
      pageDescription: "PT2VHF 应用 100% 免费，无广告，无付费功能。可通过 Pix 或 Buy Me a Coffee 自愿支持。",
      title: "支持本项目",
      introLead: "所有 PT2VHF 应用均 100% 免费，没有广告、强制订阅或功能限制。",
      introMore: "您的自愿捐助将用于维护基础设施、测试设备以及开发新功能。",
      loading: "正在检查捐助方式...",
      unavailable: "捐助暂时不可用。其他所有功能照常运行。",
      methodsLabel: "捐助方式",
      pixTitle: "Pix 密钥",
      copy: "复制 Pix 密钥",
      copied: "Pix 密钥已复制。请粘贴到您银行应用的 Pix 选项中。",
      copyFailed: "无法复制。请选中密钥后手动复制。",
      beneficiary: "预期收款人：",
      pixWarning: "确认 Pix 付款前，请核对您的银行显示的收款人姓名和信息。",
      linksTitle: "其他捐助方式",
      bmcDesc: "国际捐助",
      sponsorsDesc: "单次或定期捐助",
      linksNote: "链接将在新的浏览器标签页中打开。付款在该服务的网站上完成，绝不在 PT2VHF 网站上进行。",
      thanks: "感谢您的支持！73 de PT2VHF"
    }
  };

  var LINKS = [["support-bmc", "buy_me_a_coffee"], ["support-sponsors", "github_sponsors"]];

  var lang = "pt";
  var service = null;
  var lastStatus = null;
  var pixKey = "";             // chave Pix recebida da configuração validada (só em memória)
  var statusKey = "";          // mensagem da área de situação, como chave de TEXT
  var copyKey = "";

  function $(id) { return document.getElementById(id); }
  function t(key) { return (TEXT[lang] && TEXT[lang][key]) || TEXT.pt[key] || ""; }
  function pageLanguage() {
    var code = String(document.documentElement.getAttribute("lang") || "pt").toLowerCase().slice(0, 2);
    return Object.prototype.hasOwnProperty.call(TEXT, code) ? code : "pt";
  }
  function setStatus(key) {
    statusKey = key;
    var box = $("support-status");
    box.textContent = key ? t(key) : "";
    box.classList.toggle("support-unavailable", key === "unavailable");
  }
  function setCopyStatus(key) {
    copyKey = key;
    $("support-copy-status").textContent = key ? t(key) : "";
  }

  function applyTexts() {
    lang = pageLanguage();
    document.title = t("pageTitle");
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", t("pageDescription"));
    Array.prototype.forEach.call(document.querySelectorAll("[data-support]"), function (el) {
      el.textContent = t(el.getAttribute("data-support"));
    });
    var body = document.querySelector(".support-body");
    if (body) body.setAttribute("aria-label", t("methodsLabel"));
    setStatus(statusKey);
    setCopyStatus(copyKey);
    if (lastStatus) render(lastStatus);
  }

  function render(status) {
    lastStatus = status;
    var usable = status && status.available === true;
    var pix = usable && status.methods && status.methods.pix;
    if (!usable) {
      setStatus(status && status.state === "loading" ? "loading" : "unavailable");
    } else if (statusKey === "loading" || statusKey === "unavailable") {
      setStatus("");
    }
    // A chave vem da configuração assinada e entra na tela só como texto.
    var key = pix && pix.enabled === true && typeof pix.key === "string" ? pix.key : "";
    if (key !== pixKey) setCopyStatus("");
    pixKey = key;
    $("support-pix").hidden = !pixKey;
    $("support-pix-key").textContent = pixKey;
    $("support-beneficiary").textContent = pixKey ? pix.merchant_name + " — " + pix.merchant_city : "";
    var anyLink = false;
    LINKS.forEach(function (pair) {
      var link = $(pair[0]), url = null;
      if (usable && status.methods[pair[1]] && status.methods[pair[1]].enabled === true) {
        try { url = service.url(pair[1]); } catch (e) { url = null; }
      }
      link.hidden = !url;
      if (url) {
        link.href = url;
        link.setAttribute("data-method", pair[1]);
        link.querySelector(".support-host").textContent = new URL(url).hostname;
        anyLink = true;
      } else {
        link.removeAttribute("href");
        link.removeAttribute("data-method");
        link.querySelector(".support-host").textContent = "";
      }
    });
    $("support-links").hidden = !anyLink;
  }

  function copyKeyToClipboard() {
    if (!pixKey) return;
    // A cópia sai sempre da chave recebida, não do texto que estiver na tela.
    var text = pixKey, shown = $("support-pix-key");
    if (shown.textContent !== text) shown.textContent = text;
    function fallback() {
      var ok = false;
      try {
        var range = document.createRange(), picked = window.getSelection();
        range.selectNodeContents(shown);
        picked.removeAllRanges();
        picked.addRange(range);
        ok = document.execCommand("copy");
      } catch (e) { ok = false; }
      setCopyStatus(ok ? "copied" : "copyFailed");
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(function () { setCopyStatus("copied"); }, fallback);
    } else {
      fallback();
    }
  }
  /** O endereço é conferido de novo na hora do clique e aberto em nova aba, sem janela interna. */
  function openLink(event) {
    event.preventDefault();
    var method = event.currentTarget.getAttribute("data-method"), url;
    try { url = service.url(method); } catch (e) { url = null; }
    if (!url) { setStatus("unavailable"); refresh(); return; }
    var opened = window.open(url, "_blank", "noopener,noreferrer");
    if (opened) { try { opened.opener = null; } catch (e) { /* nada a fazer */ } }
  }

  function refresh() {
    if (!service) { render({ available: false, state: "unavailable", methods: {} }); return; }
    service.status().then(function (status) {
      render(status);
      if (status.state === "loading") return service.idle().then(function () { return service.status(); }).then(render);
    }).catch(function () {
      render({ available: false, state: "unavailable", methods: {} });
    });
  }

  function start() {
    try {
      var api = window.PT2VHFSupport;
      service = api && typeof api.SupportService === "function" ? new api.SupportService() : null;
    } catch (e) {
      service = null;
    }
    applyTexts();
    setStatus("loading");
    $("support-copy").addEventListener("click", copyKeyToClipboard);
    LINKS.forEach(function (pair) { $(pair[0]).addEventListener("click", openLink); });
    // O main.js troca o idioma mudando o atributo lang do <html>: os textos desta página acompanham.
    new MutationObserver(function () { if (pageLanguage() !== lang) applyTexts(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    refresh();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
