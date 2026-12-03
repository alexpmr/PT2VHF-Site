/* PT2VHF Support: página /apoie (Pix, Buy Me a Coffee, GitHub Sponsors).
 *
 * Só esta página carrega o módulo. Os meios vêm de PT2VHFSupport.SupportService (assets/js/support.js), que só
 * expõe o que passou pela assinatura Ed25519 da configuração publicada. Tudo que vem da configuração é escrito como
 * texto (textContent), nunca como HTML. O valor escolhido e o código Pix ficam no navegador: nada é enviado a
 * ninguém, nada é gravado, nada é acompanhado. Qualquer falha só mostra "Contribuições temporariamente
 * indisponíveis"; o resto do site segue normal.
 */
(function () {
  "use strict";

  var TEXT = {
    pt: {
      pageTitle: "Apoie o projeto — PT2VHF",
      pageDescription: "Os aplicativos PT2VHF são 100% gratuitos, sem publicidade nem funções pagas. Contribuição voluntária por Pix ou Buy Me a Coffee.",
      title: "Apoie o projeto",
      intro: "Todos os aplicativos PT2VHF são 100% gratuitos, sem publicidade, assinaturas obrigatórias ou limitações de funcionalidades. Sua contribuição voluntária ajuda a manter a infraestrutura, os equipamentos de teste e o desenvolvimento de novas funcionalidades.",
      loading: "Verificando os meios de contribuição...",
      unavailable: "Contribuições temporariamente indisponíveis. As demais funcionalidades permanecem operacionais.",
      methodsLabel: "Meios de contribuição",
      pixTitle: "Pix — contribuição em reais",
      pixWarning: "Antes de confirmar o Pix, confira o nome e os dados do beneficiário apresentados pelo seu banco.",
      pixChoose: "Escolha um valor para gerar o QR Code e o Pix Copia e Cola.",
      amountGroup: "Valor da contribuição",
      customLabel: "Outro valor (R$)",
      generate: "Gerar Pix",
      free: "Valor livre",
      freeTitle: "O valor é informado por você no aplicativo do banco",
      freeAmount: "Valor livre (informado por você no aplicativo do banco)",
      min: "Mínimo",
      max: "máximo",
      beneficiary: "Beneficiário esperado:",
      amount: "Valor:",
      copyPaste: "Pix Copia e Cola",
      qrLabel: "QR Code Pix",
      copy: "Copiar código Pix",
      savePng: "Salvar QR Code (PNG)",
      howToPay: "Como pagar: abra o aplicativo do seu banco, escolha Pix e leia o QR Code, ou cole o código em Pix Copia e Cola.",
      noSecrets: "Este site nunca pede senha, token, código de autenticação ou dados de cartão, e não acompanha nem confirma pagamentos. O código Pix é gerado no seu navegador: o valor escolhido não é enviado a ninguém.",
      linksTitle: "Outras formas de contribuir",
      bmcDesc: "contribuição internacional",
      sponsorsDesc: "contribuição avulsa ou recorrente",
      linksNote: "Os links abrem em uma nova aba do navegador. O pagamento é feito no site do serviço, nunca no site PT2VHF.",
      opensAt: "abre em",
      thanks: "Obrigado pelo apoio! 73 de PT2VHF",
      copied: "Código Pix copiado. Copiar não confirma o pagamento: conclua no aplicativo do seu banco.",
      copyFailed: "Não foi possível copiar. Selecione o código e copie manualmente.",
      pngRequested: "Download do QR Code solicitado. Verifique a pasta de downloads.",
      pngFailed: "Não foi possível salvar o QR Code.",
      enterAmount: "Informe um valor.",
      invalidAmount: "Valor inválido.",
      outOfRange: "Valor fora da faixa permitida."
    },
    en: {
      pageTitle: "Support the project — PT2VHF",
      pageDescription: "PT2VHF apps are 100% free, with no advertising and no paid features. Voluntary contribution via Pix or Buy Me a Coffee.",
      title: "Support the project",
      intro: "All PT2VHF applications are 100% free, with no advertising, mandatory subscriptions or feature limitations. Your voluntary contribution helps maintain the infrastructure, the test equipment and the development of new features.",
      loading: "Checking the contribution methods...",
      unavailable: "Contributions are temporarily unavailable. All other features remain operational.",
      methodsLabel: "Contribution methods",
      pixTitle: "Pix — contribution in Brazilian reais",
      pixWarning: "Before confirming the Pix, check the recipient's name and details shown by your bank.",
      pixChoose: "Choose an amount to generate the QR code and the Pix copy-and-paste code.",
      amountGroup: "Contribution amount",
      customLabel: "Other amount (R$)",
      generate: "Generate Pix",
      free: "Open amount",
      freeTitle: "You enter the amount in your banking app",
      freeAmount: "Open amount (you enter it in your banking app)",
      min: "Minimum",
      max: "maximum",
      beneficiary: "Expected recipient:",
      amount: "Amount:",
      copyPaste: "Pix copy and paste",
      qrLabel: "Pix QR code",
      copy: "Copy Pix code",
      savePng: "Save QR code (PNG)",
      howToPay: "How to pay: open your banking app, choose Pix and scan the QR code, or paste the code under Pix copy and paste.",
      noSecrets: "This website never asks for passwords, tokens, authentication codes or card details, and it does not track or confirm payments. The Pix code is generated in your browser: the amount you choose is not sent to anyone.",
      linksTitle: "Other ways to contribute",
      bmcDesc: "international contribution",
      sponsorsDesc: "one-time or recurring contribution",
      linksNote: "Links open in a new browser tab. Payment happens on the service's website, never on the PT2VHF website.",
      opensAt: "opens at",
      thanks: "Thank you for your support! 73 de PT2VHF",
      copied: "Pix code copied. Copying does not confirm the payment: complete it in your banking app.",
      copyFailed: "Could not copy. Select the code and copy it manually.",
      pngRequested: "QR code download requested. Check your downloads folder.",
      pngFailed: "Could not save the QR code.",
      enterAmount: "Enter an amount.",
      invalidAmount: "Invalid amount.",
      outOfRange: "Amount outside the allowed range."
    },
    es: {
      pageTitle: "Apoye el proyecto — PT2VHF",
      pageDescription: "Las aplicaciones PT2VHF son 100 % gratuitas, sin publicidad ni funciones de pago. Contribución voluntaria por Pix o Buy Me a Coffee.",
      title: "Apoye el proyecto",
      intro: "Todas las aplicaciones PT2VHF son 100 % gratuitas, sin publicidad, suscripciones obligatorias ni limitaciones de funciones. Su contribución voluntaria ayuda a mantener la infraestructura, los equipos de prueba y el desarrollo de nuevas funciones.",
      loading: "Verificando los medios de contribución...",
      unavailable: "Contribuciones temporalmente no disponibles. Las demás funciones siguen operativas.",
      methodsLabel: "Medios de contribución",
      pixTitle: "Pix — contribución en reales",
      pixWarning: "Antes de confirmar el Pix, verifique el nombre y los datos del beneficiario que muestra su banco.",
      pixChoose: "Elija un valor para generar el código QR y el Pix Copia y Pega.",
      amountGroup: "Valor de la contribución",
      customLabel: "Otro valor (R$)",
      generate: "Generar Pix",
      free: "Valor libre",
      freeTitle: "Usted indica el valor en la aplicación del banco",
      freeAmount: "Valor libre (lo indica usted en la aplicación del banco)",
      min: "Mínimo",
      max: "máximo",
      beneficiary: "Beneficiario esperado:",
      amount: "Valor:",
      copyPaste: "Pix Copia y Pega",
      qrLabel: "Código QR Pix",
      copy: "Copiar código Pix",
      savePng: "Guardar código QR (PNG)",
      howToPay: "Cómo pagar: abra la aplicación de su banco, elija Pix y escanee el código QR, o pegue el código en Pix Copia y Pega.",
      noSecrets: "Este sitio nunca pide contraseñas, tokens, códigos de autenticación ni datos de tarjeta, y no sigue ni confirma pagos. El código Pix se genera en su navegador: el valor elegido no se envía a nadie.",
      linksTitle: "Otras formas de contribuir",
      bmcDesc: "contribución internacional",
      sponsorsDesc: "contribución única o recurrente",
      linksNote: "Los enlaces se abren en una nueva pestaña del navegador. El pago se hace en el sitio del servicio, nunca en el sitio PT2VHF.",
      opensAt: "abre en",
      thanks: "¡Gracias por el apoyo! 73 de PT2VHF",
      copied: "Código Pix copiado. Copiar no confirma el pago: complételo en la aplicación de su banco.",
      copyFailed: "No se pudo copiar. Seleccione el código y cópielo manualmente.",
      pngRequested: "Descarga del código QR solicitada. Revise la carpeta de descargas.",
      pngFailed: "No se pudo guardar el código QR.",
      enterAmount: "Indique un valor.",
      invalidAmount: "Valor no válido.",
      outOfRange: "Valor fuera del rango permitido."
    },
    fr: {
      pageTitle: "Soutenir le projet — PT2VHF",
      pageDescription: "Les applications PT2VHF sont 100 % gratuites, sans publicité ni fonctions payantes. Contribution volontaire par Pix ou Buy Me a Coffee.",
      title: "Soutenir le projet",
      intro: "Toutes les applications PT2VHF sont 100 % gratuites, sans publicité, abonnement obligatoire ni limitation de fonctionnalités. Votre contribution volontaire aide à maintenir l'infrastructure, le matériel de test et le développement de nouvelles fonctionnalités.",
      loading: "Vérification des moyens de contribution...",
      unavailable: "Contributions temporairement indisponibles. Toutes les autres fonctionnalités restent opérationnelles.",
      methodsLabel: "Moyens de contribution",
      pixTitle: "Pix — contribution en réais brésiliens",
      pixWarning: "Avant de confirmer le Pix, vérifiez le nom et les données du bénéficiaire affichés par votre banque.",
      pixChoose: "Choisissez un montant pour générer le QR code et le code Pix copier-coller.",
      amountGroup: "Montant de la contribution",
      customLabel: "Autre montant (R$)",
      generate: "Générer le Pix",
      free: "Montant libre",
      freeTitle: "Vous saisissez le montant dans l'application de votre banque",
      freeAmount: "Montant libre (saisi par vous dans l'application de votre banque)",
      min: "Minimum",
      max: "maximum",
      beneficiary: "Bénéficiaire attendu :",
      amount: "Montant :",
      copyPaste: "Pix copier-coller",
      qrLabel: "QR code Pix",
      copy: "Copier le code Pix",
      savePng: "Enregistrer le QR code (PNG)",
      howToPay: "Comment payer : ouvrez l'application de votre banque, choisissez Pix et scannez le QR code, ou collez le code dans Pix copier-coller.",
      noSecrets: "Ce site ne demande jamais de mot de passe, de jeton, de code d'authentification ni de données de carte, et ne suit ni ne confirme les paiements. Le code Pix est généré dans votre navigateur : le montant choisi n'est envoyé à personne.",
      linksTitle: "Autres façons de contribuer",
      bmcDesc: "contribution internationale",
      sponsorsDesc: "contribution ponctuelle ou récurrente",
      linksNote: "Les liens s'ouvrent dans un nouvel onglet du navigateur. Le paiement se fait sur le site du service, jamais sur le site PT2VHF.",
      opensAt: "ouvre",
      thanks: "Merci pour votre soutien ! 73 de PT2VHF",
      copied: "Code Pix copié. Copier ne confirme pas le paiement : terminez-le dans l'application de votre banque.",
      copyFailed: "Impossible de copier. Sélectionnez le code et copiez-le manuellement.",
      pngRequested: "Téléchargement du QR code demandé. Vérifiez votre dossier de téléchargements.",
      pngFailed: "Impossible d'enregistrer le QR code.",
      enterAmount: "Indiquez un montant.",
      invalidAmount: "Montant invalide.",
      outOfRange: "Montant hors de la plage autorisée."
    },
    de: {
      pageTitle: "Projekt unterstützen — PT2VHF",
      pageDescription: "Die PT2VHF-Apps sind zu 100 % kostenlos, ohne Werbung und ohne kostenpflichtige Funktionen. Freiwilliger Beitrag per Pix oder Buy Me a Coffee.",
      title: "Projekt unterstützen",
      intro: "Alle PT2VHF-Anwendungen sind zu 100 % kostenlos, ohne Werbung, Pflichtabonnements oder Funktionseinschränkungen. Ihr freiwilliger Beitrag hilft, die Infrastruktur, die Testgeräte und die Entwicklung neuer Funktionen zu erhalten.",
      loading: "Beitragsmöglichkeiten werden geprüft...",
      unavailable: "Beiträge sind vorübergehend nicht verfügbar. Alle anderen Funktionen bleiben in Betrieb.",
      methodsLabel: "Beitragsmöglichkeiten",
      pixTitle: "Pix — Beitrag in brasilianischen Real",
      pixWarning: "Prüfen Sie vor dem Bestätigen des Pix den Namen und die Daten des Empfängers, die Ihre Bank anzeigt.",
      pixChoose: "Wählen Sie einen Betrag, um den QR-Code und den Pix-Code zum Kopieren zu erzeugen.",
      amountGroup: "Beitragsbetrag",
      customLabel: "Anderer Betrag (R$)",
      generate: "Pix erzeugen",
      free: "Freier Betrag",
      freeTitle: "Sie geben den Betrag in Ihrer Banking-App ein",
      freeAmount: "Freier Betrag (Sie geben ihn in Ihrer Banking-App ein)",
      min: "Minimum",
      max: "Maximum",
      beneficiary: "Erwarteter Empfänger:",
      amount: "Betrag:",
      copyPaste: "Pix-Code zum Kopieren",
      qrLabel: "Pix-QR-Code",
      copy: "Pix-Code kopieren",
      savePng: "QR-Code speichern (PNG)",
      howToPay: "So zahlen Sie: Öffnen Sie Ihre Banking-App, wählen Sie Pix und scannen Sie den QR-Code oder fügen Sie den Code bei Pix Copia e Cola ein.",
      noSecrets: "Diese Website fragt nie nach Passwörtern, Token, Authentifizierungscodes oder Kartendaten und verfolgt oder bestätigt keine Zahlungen. Der Pix-Code wird in Ihrem Browser erzeugt: Der gewählte Betrag wird an niemanden gesendet.",
      linksTitle: "Weitere Möglichkeiten zu unterstützen",
      bmcDesc: "internationaler Beitrag",
      sponsorsDesc: "einmaliger oder regelmäßiger Beitrag",
      linksNote: "Die Links öffnen sich in einem neuen Browser-Tab. Die Zahlung erfolgt auf der Website des Dienstes, nie auf der PT2VHF-Website.",
      opensAt: "öffnet",
      thanks: "Vielen Dank für Ihre Unterstützung! 73 de PT2VHF",
      copied: "Pix-Code kopiert. Das Kopieren bestätigt die Zahlung nicht: Schließen Sie sie in Ihrer Banking-App ab.",
      copyFailed: "Kopieren nicht möglich. Markieren Sie den Code und kopieren Sie ihn manuell.",
      pngRequested: "Download des QR-Codes angefordert. Prüfen Sie Ihren Download-Ordner.",
      pngFailed: "Der QR-Code konnte nicht gespeichert werden.",
      enterAmount: "Geben Sie einen Betrag ein.",
      invalidAmount: "Ungültiger Betrag.",
      outOfRange: "Betrag außerhalb des erlaubten Bereichs."
    },
    it: {
      pageTitle: "Sostieni il progetto — PT2VHF",
      pageDescription: "Le app PT2VHF sono gratuite al 100%, senza pubblicità né funzioni a pagamento. Contributo volontario tramite Pix o Buy Me a Coffee.",
      title: "Sostieni il progetto",
      intro: "Tutte le applicazioni PT2VHF sono gratuite al 100%, senza pubblicità, abbonamenti obbligatori o limitazioni delle funzioni. Il tuo contributo volontario aiuta a mantenere l'infrastruttura, le apparecchiature di prova e lo sviluppo di nuove funzioni.",
      loading: "Verifica dei metodi di contributo...",
      unavailable: "Contributi temporaneamente non disponibili. Tutte le altre funzioni restano operative.",
      methodsLabel: "Metodi di contributo",
      pixTitle: "Pix — contributo in real brasiliani",
      pixWarning: "Prima di confermare il Pix, controlla il nome e i dati del beneficiario mostrati dalla tua banca.",
      pixChoose: "Scegli un importo per generare il codice QR e il codice Pix copia e incolla.",
      amountGroup: "Importo del contributo",
      customLabel: "Altro importo (R$)",
      generate: "Genera Pix",
      free: "Importo libero",
      freeTitle: "Inserisci tu l'importo nell'app della banca",
      freeAmount: "Importo libero (lo inserisci tu nell'app della banca)",
      min: "Minimo",
      max: "massimo",
      beneficiary: "Beneficiario previsto:",
      amount: "Importo:",
      copyPaste: "Pix copia e incolla",
      qrLabel: "Codice QR Pix",
      copy: "Copia codice Pix",
      savePng: "Salva codice QR (PNG)",
      howToPay: "Come pagare: apri l'app della tua banca, scegli Pix e inquadra il codice QR, oppure incolla il codice in Pix copia e incolla.",
      noSecrets: "Questo sito non chiede mai password, token, codici di autenticazione o dati della carta, e non segue né conferma i pagamenti. Il codice Pix è generato nel tuo browser: l'importo scelto non viene inviato a nessuno.",
      linksTitle: "Altri modi per contribuire",
      bmcDesc: "contributo internazionale",
      sponsorsDesc: "contributo singolo o ricorrente",
      linksNote: "I link si aprono in una nuova scheda del browser. Il pagamento avviene sul sito del servizio, mai sul sito PT2VHF.",
      opensAt: "apre",
      thanks: "Grazie per il sostegno! 73 de PT2VHF",
      copied: "Codice Pix copiato. Copiare non conferma il pagamento: completalo nell'app della tua banca.",
      copyFailed: "Impossibile copiare. Seleziona il codice e copialo manualmente.",
      pngRequested: "Download del codice QR richiesto. Controlla la cartella dei download.",
      pngFailed: "Impossibile salvare il codice QR.",
      enterAmount: "Inserisci un importo.",
      invalidAmount: "Importo non valido.",
      outOfRange: "Importo fuori dall'intervallo consentito."
    },
    zh: {
      pageTitle: "支持本项目 — PT2VHF",
      pageDescription: "PT2VHF 应用 100% 免费，无广告，无付费功能。可通过 Pix 或 Buy Me a Coffee 自愿支持。",
      title: "支持本项目",
      intro: "所有 PT2VHF 应用均 100% 免费，没有广告、强制订阅或功能限制。您的自愿捐助将用于维护基础设施、测试设备以及开发新功能。",
      loading: "正在检查捐助方式...",
      unavailable: "捐助暂时不可用。其他所有功能照常运行。",
      methodsLabel: "捐助方式",
      pixTitle: "Pix — 以巴西雷亚尔捐助",
      pixWarning: "确认 Pix 付款前，请核对您的银行显示的收款人姓名和信息。",
      pixChoose: "选择金额以生成二维码和 Pix 复制粘贴代码。",
      amountGroup: "捐助金额",
      customLabel: "其他金额 (R$)",
      generate: "生成 Pix",
      free: "自定金额",
      freeTitle: "由您在银行应用中输入金额",
      freeAmount: "自定金额（由您在银行应用中输入）",
      min: "最低",
      max: "最高",
      beneficiary: "预期收款人：",
      amount: "金额：",
      copyPaste: "Pix 复制粘贴代码",
      qrLabel: "Pix 二维码",
      copy: "复制 Pix 代码",
      savePng: "保存二维码 (PNG)",
      howToPay: "付款方式：打开您的银行应用，选择 Pix 并扫描二维码，或将代码粘贴到 Pix Copia e Cola。",
      noSecrets: "本网站绝不会索取密码、令牌、验证码或银行卡信息，也不会跟踪或确认付款。Pix 代码在您的浏览器中生成：所选金额不会发送给任何人。",
      linksTitle: "其他捐助方式",
      bmcDesc: "国际捐助",
      sponsorsDesc: "单次或定期捐助",
      linksNote: "链接将在新的浏览器标签页中打开。付款在该服务的网站上完成，绝不在 PT2VHF 网站上进行。",
      opensAt: "打开",
      thanks: "感谢您的支持！73 de PT2VHF",
      copied: "Pix 代码已复制。复制并不代表付款完成：请在您的银行应用中完成付款。",
      copyFailed: "无法复制。请选中代码后手动复制。",
      pngRequested: "已请求下载二维码。请查看下载文件夹。",
      pngFailed: "无法保存二维码。",
      enterAmount: "请输入金额。",
      invalidAmount: "金额无效。",
      outOfRange: "金额超出允许范围。"
    }
  };
  var LOCALES = { pt: "pt-BR", en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT", zh: "zh-CN" };
  // Mensagens de erro do módulo (em português) que têm tradução aqui.
  var MODULE_MESSAGES = { "Valor inválido.": "invalidAmount", "Valor fora da faixa permitida.": "outOfRange" };
  var LINKS = [["support-bmc", "buy_me_a_coffee"], ["support-sponsors", "github_sponsors"]];

  var lang = "pt";
  var service = null;
  var lastStatus = null;
  var current = null;          // último Pix gerado (só em memória)
  var currentButton = null;
  var statusKey = "";          // mensagem da área de situação, como chave de TEXT
  var copyKey = "";

  function $(id) { return document.getElementById(id); }
  function t(key) { return (TEXT[lang] && TEXT[lang][key]) || TEXT.pt[key] || ""; }
  function pageLanguage() {
    var code = String(document.documentElement.getAttribute("lang") || "pt").toLowerCase().slice(0, 2);
    return TEXT[code] ? code : "pt";
  }
  /** "25.00" -> "R$ 25,00" no idioma da página. Intl formata o texto decimal diretamente (sem conta). */
  function money(decimal) {
    try { return new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: "BRL" }).format(decimal); }
    catch (e) { return "R$ " + String(decimal).replace(".", ","); }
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
    $("support-amounts").setAttribute("aria-label", t("amountGroup"));
    $("support-qr").setAttribute("aria-label", t("qrLabel"));
    var body = document.querySelector(".support-body");
    if (body) body.setAttribute("aria-label", t("methodsLabel"));
    setStatus(statusKey);
    setCopyStatus(copyKey);
    if (lastStatus) render(lastStatus);
    if (current) showPix(current);
  }

  function render(status) {
    lastStatus = status;
    var usable = status && status.available === true;
    var pix = usable && status.methods && status.methods.pix;
    if (!usable) {
      if (current) resetPix();
      setStatus(status && status.state === "loading" ? "loading" : "unavailable");
    } else if (statusKey === "loading" || statusKey === "unavailable") {
      setStatus("");
    }
    $("support-pix").hidden = !(pix && pix.enabled === true);
    if (!$("support-pix").hidden) {
      var box = $("support-amounts");
      var pressed = currentButton ? currentButton.getAttribute("data-amount") || (currentButton.hasAttribute("data-free") ? "free" : "") : "";
      box.textContent = "";
      currentButton = null;
      pix.amounts.forEach(function (amount) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-amount", amount);
        b.textContent = money(amount);
        b.setAttribute("aria-pressed", String(pressed === amount));
        if (pressed === amount) currentButton = b;
        box.appendChild(b);
      });
      var free = document.createElement("button");
      free.type = "button";
      free.setAttribute("data-free", "1");
      free.textContent = t("free");
      free.title = t("freeTitle");
      free.setAttribute("aria-pressed", String(pressed === "free"));
      if (pressed === "free") currentButton = free;
      box.appendChild(free);
      $("support-range").textContent = t("min") + " " + money(pix.min_amount) + " · " + t("max") + " " + money(pix.max_amount);
    }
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
        link.querySelector(".support-host").textContent = t("opensAt") + " " + new URL(url).hostname;
        anyLink = true;
      } else {
        link.removeAttribute("href");
        link.removeAttribute("data-method");
      }
    });
    $("support-links").hidden = !anyLink;
  }

  function resetPix() {
    current = null;
    $("support-result").hidden = true;
    $("support-payload").value = "";
    $("support-beneficiary").textContent = "";
    $("support-amount-text").textContent = "";
    setCopyStatus("");
  }
  function drawQr(rows) {
    var canvas = $("support-qr"), quiet = 4, total = rows.length + quiet * 2;
    var scale = Math.max(2, Math.floor(480 / total));
    canvas.width = canvas.height = total * scale;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000000";
    rows.forEach(function (row, r) {
      for (var c = 0; c < row.length; c++) if (row[c] === "1") ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
    });
  }
  function showPix(result) {
    $("support-beneficiary").textContent = result.merchant_name + " — " + result.merchant_city;
    $("support-amount-text").textContent = result.amount ? money(result.amount) : t("freeAmount");
    $("support-payload").value = result.payload;
    drawQr(result.qr);
    $("support-result").hidden = false;
  }
  /** amount: "25.00", texto digitado ou null (valor livre). O valor não sai do navegador. */
  function generate(amount, button) {
    resetPix();
    Array.prototype.forEach.call($("support-amounts").querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", "false"); });
    currentButton = null;
    if (amount !== null && String(amount).trim() === "") {
      setStatus("enterAmount");
      $("support-custom").focus();
      return;
    }
    try {
      current = service.pix(amount);
    } catch (error) {
      var known = error && Object.prototype.hasOwnProperty.call(MODULE_MESSAGES, error.message) ? MODULE_MESSAGES[error.message] : "";
      setStatus(known || "unavailable");
      if (!known) refresh();
      return;
    }
    setStatus("");
    if (button) { button.setAttribute("aria-pressed", "true"); currentButton = button; }
    showPix(current);
  }
  function copyPix() {
    if (!current) return;
    // A cópia sai sempre do código gerado em memória, não do que estiver no campo.
    var text = current.payload;
    if ($("support-payload").value !== text) $("support-payload").value = text;
    function fallback() {
      var ok = false;
      try { $("support-payload").select(); ok = document.execCommand("copy"); } catch (e) { ok = false; }
      setCopyStatus(ok ? "copied" : "copyFailed");
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(function () { setCopyStatus("copied"); }, fallback);
    } else {
      fallback();
    }
  }
  function savePng() {
    if (!current) return;
    try {
      $("support-qr").toBlob(function (blob) {
        if (!blob) { setCopyStatus("pngFailed"); return; }
        var url = URL.createObjectURL(blob), link = document.createElement("a");
        link.href = url;
        link.download = "PT2VHF-Pix-QRCode.png";
        link.style.display = "none";
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 30000);
        setCopyStatus("pngRequested");
      }, "image/png");
    } catch (e) {
      setCopyStatus("pngFailed");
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
    $("support-amounts").addEventListener("click", function (event) {
      var b = event.target.closest("button");
      if (!b) return;
      generate(b.hasAttribute("data-free") ? null : b.getAttribute("data-amount"), b);
    });
    $("support-custom-go").addEventListener("click", function () { generate($("support-custom").value, null); });
    $("support-custom").addEventListener("keydown", function (event) {
      if (event.key === "Enter") { event.preventDefault(); generate($("support-custom").value, null); }
    });
    $("support-copy").addEventListener("click", copyPix);
    $("support-save").addEventListener("click", savePng);
    LINKS.forEach(function (pair) { $(pair[0]).addEventListener("click", openLink); });
    // O main.js troca o idioma mudando o atributo lang do <html>: os textos desta página acompanham.
    new MutationObserver(function () { if (pageLanguage() !== lang) applyTexts(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    refresh();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
