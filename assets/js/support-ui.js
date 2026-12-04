/* PT2VHF Support: página /support (Pix, Buy Me a Coffee, GitHub Sponsors), com a tela da v0.7.1 do Mesh Analyzer.
 *
 * Só esta página carrega o módulo. Os meios vêm de PT2VHFSupport.SupportService (assets/js/support.js), que só
 * expõe o que passou pela assinatura Ed25519 da configuração publicada. O Pix é a imagem do QR Code estático (ver QR
 * abaixo) ou, se a chave não for a dele, a chave escrita ao lado de "Chave Pix"; sem botão de copiar, valores, QR Code nem Pix Copia e Cola. Tudo que vem da configuração é escrito como texto (textContent), nunca
 * como HTML. Nada é enviado, gravado ou acompanhado. Qualquer falha só mostra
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
      qrAlt: "QR Code Pix",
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
      qrAlt: "Pix QR code",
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
      qrAlt: "Código QR Pix",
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
      qrAlt: "Code QR Pix",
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
      qrAlt: "Pix-QR-Code",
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
      qrAlt: "Codice QR Pix",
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
      qrAlt: "Pix 二维码",
      beneficiary: "预期收款人：",
      pixWarning: "确认 Pix 付款前，请核对您的银行显示的收款人姓名和信息。",
      linksTitle: "其他捐助方式",
      bmcDesc: "国际捐助",
      sponsorsDesc: "单次或定期捐助",
      linksNote: "链接将在新的浏览器标签页中打开。付款在该服务的网站上完成，绝不在 PT2VHF 网站上进行。",
      thanks: "感谢您的支持！73 de PT2VHF"
    },
    ja: {
      pageTitle: "プロジェクトを支援 — PT2VHF",
      pageDescription: "PT2VHFのアプリは100%無料で、広告も有料機能もありません。PixまたはBuy Me a Coffeeによる任意の寄付。",
      title: "プロジェクトを支援",
      introLead: "PT2VHFのアプリケーションはすべて100%無料で、広告、必須のサブスクリプション、機能制限はありません。",
      introMore: "皆さまからの任意のご支援は、インフラ、テスト機器の維持と新機能の開発に役立てられます。",
      loading: "寄付方法を確認しています...",
      unavailable: "寄付は一時的にご利用いただけません。その他の機能はすべて引き続きご利用いただけます。",
      methodsLabel: "寄付方法",
      pixTitle: "Pixキー",
      qrAlt: "PixのQRコード",
      beneficiary: "想定される受取人：",
      pixWarning: "Pixを確定する前に、銀行に表示される受取人の名前と詳細を確認してください。",
      linksTitle: "その他の支援方法",
      bmcDesc: "海外からの寄付",
      sponsorsDesc: "1回または定期的な寄付",
      linksNote: "リンクはブラウザーの新しいタブで開きます。支払いは各サービスのWebサイトで行われ、PT2VHFのWebサイトで行われることはありません。",
      thanks: "ご支援ありがとうございます！ 73 de PT2VHF"
    },
    pl: {
      pageTitle: "Wesprzyj projekt — PT2VHF",
      pageDescription: "Aplikacje PT2VHF są w 100% darmowe, bez reklam i bez płatnych funkcji. Dobrowolne wsparcie przez Pix lub Buy Me a Coffee.",
      title: "Wesprzyj projekt",
      introLead: "Wszystkie aplikacje PT2VHF są w 100% darmowe, bez reklam, obowiązkowych subskrypcji i ograniczeń funkcji.",
      introMore: "Twoje dobrowolne wsparcie pomaga utrzymać infrastrukturę, sprzęt testowy i rozwój nowych funkcji.",
      loading: "Sprawdzanie metod wsparcia...",
      unavailable: "Wsparcie jest chwilowo niedostępne. Wszystkie pozostałe funkcje działają normalnie.",
      methodsLabel: "Metody wsparcia",
      pixTitle: "Klucz Pix",
      qrAlt: "Kod QR Pix",
      beneficiary: "Oczekiwany odbiorca:",
      pixWarning: "Przed potwierdzeniem Pix sprawdź nazwę i dane odbiorcy wyświetlone przez bank.",
      linksTitle: "Inne sposoby wsparcia",
      bmcDesc: "wsparcie międzynarodowe",
      sponsorsDesc: "wsparcie jednorazowe lub cykliczne",
      linksNote: "Linki otwierają się w nowej karcie przeglądarki. Płatność odbywa się na stronie danej usługi, nigdy na stronie PT2VHF.",
      thanks: "Dziękuję za wsparcie! 73 de PT2VHF"
    },
    ms: {
      pageTitle: "Sokong projek — PT2VHF",
      pageDescription: "Aplikasi PT2VHF 100% percuma, tanpa iklan dan tanpa ciri berbayar. Sumbangan sukarela melalui Pix atau Buy Me a Coffee.",
      title: "Sokong projek",
      introLead: "Semua aplikasi PT2VHF 100% percuma, tanpa iklan, langganan wajib atau had ciri.",
      introMore: "Sumbangan sukarela anda membantu menyelenggara infrastruktur, peralatan ujian dan pembangunan ciri baharu.",
      loading: "Menyemak kaedah sumbangan...",
      unavailable: "Sumbangan tidak tersedia buat sementara waktu. Semua ciri lain kekal beroperasi.",
      methodsLabel: "Kaedah sumbangan",
      pixTitle: "Kunci Pix",
      qrAlt: "Kod QR Pix",
      beneficiary: "Penerima yang dijangka:",
      pixWarning: "Sebelum mengesahkan Pix, semak nama dan butiran penerima yang dipaparkan oleh bank anda.",
      linksTitle: "Cara lain untuk menyumbang",
      bmcDesc: "sumbangan antarabangsa",
      sponsorsDesc: "sumbangan sekali atau berulang",
      linksNote: "Pautan dibuka dalam tab pelayar baharu. Pembayaran berlaku di laman web perkhidmatan tersebut, tidak sekali-kali di laman web PT2VHF.",
      thanks: "Terima kasih atas sokongan anda! 73 de PT2VHF"
    },
    hu: {
      pageTitle: "Támogasd a projektet – PT2VHF",
      pageDescription: "A PT2VHF alkalmazások 100%-ban ingyenesek, reklámok és fizetős funkciók nélkül. Önkéntes hozzájárulás Pixen vagy Buy Me a Coffee-n keresztül.",
      title: "Támogasd a projektet",
      introLead: "Minden PT2VHF alkalmazás 100%-ban ingyenes, reklámok, kötelező előfizetések és funkciókorlátozások nélkül.",
      introMore: "Önkéntes hozzájárulásod segít fenntartani az infrastruktúrát, a tesztberendezéseket és az új funkciók fejlesztését.",
      loading: "A hozzájárulási módok ellenőrzése...",
      unavailable: "A hozzájárulás átmenetileg nem érhető el. Minden más funkció továbbra is működik.",
      methodsLabel: "Hozzájárulási módok",
      pixTitle: "Pix-kulcs",
      qrAlt: "Pix QR-kód",
      beneficiary: "Várt kedvezményezett:",
      pixWarning: "A Pix megerősítése előtt ellenőrizd a kedvezményezett nevét és a bankod által mutatott adatokat.",
      linksTitle: "A hozzájárulás további módjai",
      bmcDesc: "nemzetközi hozzájárulás",
      sponsorsDesc: "egyszeri vagy rendszeres hozzájárulás",
      linksNote: "A linkek új böngészőlapon nyílnak meg. A fizetés a szolgáltatás weboldalán történik, soha nem a PT2VHF weboldalán.",
      thanks: "Köszönöm a támogatásodat! 73 de PT2VHF"
    },
    tr: {
      pageTitle: "Projeyi destekle — PT2VHF",
      pageDescription: "PT2VHF uygulamaları reklamsız ve ücretli özellik olmadan %100 ücretsizdir. Pix veya Buy Me a Coffee ile gönüllü katkı.",
      title: "Projeyi destekle",
      introLead: "Tüm PT2VHF uygulamaları reklamsız, zorunlu abonelik veya özellik kısıtlaması olmadan %100 ücretsizdir.",
      introMore: "Gönüllü katkınız altyapının, test ekipmanlarının ve yeni özelliklerin geliştirilmesinin sürdürülmesine yardımcı olur.",
      loading: "Katkı yöntemleri kontrol ediliyor...",
      unavailable: "Katkılar geçici olarak kullanılamıyor. Diğer tüm özellikler çalışmaya devam ediyor.",
      methodsLabel: "Katkı yöntemleri",
      pixTitle: "Pix anahtarı",
      qrAlt: "Pix QR kodu",
      beneficiary: "Beklenen alıcı:",
      pixWarning: "Pix'i onaylamadan önce bankanızın gösterdiği alıcı adını ve bilgilerini kontrol edin.",
      linksTitle: "Katkıda bulunmanın diğer yolları",
      bmcDesc: "uluslararası katkı",
      sponsorsDesc: "tek seferlik veya düzenli katkı",
      linksNote: "Bağlantılar yeni bir tarayıcı sekmesinde açılır. Ödeme, PT2VHF sitesinde değil, her zaman hizmetin kendi sitesinde gerçekleşir.",
      thanks: "Desteğiniz için teşekkürler! 73 de PT2VHF"
    },
    cs: {
      pageTitle: "Podpořte projekt — PT2VHF",
      pageDescription: "Aplikace PT2VHF jsou 100% zdarma, bez reklam a bez placených funkcí. Dobrovolný příspěvek přes Pix nebo Buy Me a Coffee.",
      title: "Podpořte projekt",
      introLead: "Všechny aplikace PT2VHF jsou 100% zdarma, bez reklam, povinného předplatného nebo omezení funkcí.",
      introMore: "Váš dobrovolný příspěvek pomáhá udržovat infrastrukturu, testovací vybavení a vývoj nových funkcí.",
      loading: "Ověřuji způsoby příspěvku...",
      unavailable: "Příspěvky jsou dočasně nedostupné. Všechny ostatní funkce zůstávají v provozu.",
      methodsLabel: "Způsoby příspěvku",
      pixTitle: "Klíč Pix",
      qrAlt: "QR kód Pix",
      beneficiary: "Očekávaný příjemce:",
      pixWarning: "Před potvrzením platby Pix zkontrolujte jméno a údaje příjemce zobrazené vaší bankou.",
      linksTitle: "Další způsoby příspěvku",
      bmcDesc: "mezinárodní příspěvek",
      sponsorsDesc: "jednorázový nebo pravidelný příspěvek",
      linksNote: "Odkazy se otevřou na nové kartě prohlížeče. Platba probíhá na webu dané služby, nikdy na webu PT2VHF.",
      thanks: "Děkuji za vaši podporu! 73 de PT2VHF"
    },
    id: {
      pageTitle: "Dukung proyek — PT2VHF",
      pageDescription: "Aplikasi PT2VHF 100% gratis, tanpa iklan dan tanpa fitur berbayar. Kontribusi sukarela melalui Pix atau Buy Me a Coffee.",
      title: "Dukung proyek",
      introLead: "Semua aplikasi PT2VHF 100% gratis, tanpa iklan, langganan wajib, atau pembatasan fitur.",
      introMore: "Kontribusi sukarela Anda membantu memelihara infrastruktur, peralatan uji, dan pengembangan fitur baru.",
      loading: "Memeriksa metode kontribusi...",
      unavailable: "Kontribusi untuk sementara tidak tersedia. Semua fitur lainnya tetap berfungsi.",
      methodsLabel: "Metode kontribusi",
      pixTitle: "Kunci Pix",
      qrAlt: "Kode QR Pix",
      beneficiary: "Penerima yang diharapkan:",
      pixWarning: "Sebelum mengonfirmasi Pix, periksa nama dan detail penerima yang ditampilkan oleh bank Anda.",
      linksTitle: "Cara lain untuk berkontribusi",
      bmcDesc: "kontribusi internasional",
      sponsorsDesc: "kontribusi satu kali atau berulang",
      linksNote: "Tautan terbuka di tab browser baru. Pembayaran dilakukan di situs web layanan tersebut, tidak pernah di situs web PT2VHF.",
      thanks: "Terima kasih atas dukungan Anda! 73 de PT2VHF"
    },
    th: {
      pageTitle: "สนับสนุนโปรเจกต์ — PT2VHF",
      pageDescription: "แอปของ PT2VHF ฟรี 100% ไม่มีโฆษณาและไม่มีคุณสมบัติแบบชำระเงิน สนับสนุนโดยสมัครใจผ่าน Pix หรือ Buy Me a Coffee",
      title: "สนับสนุนโปรเจกต์",
      introLead: "แอปพลิเคชันของ PT2VHF ทั้งหมดฟรี 100% ไม่มีโฆษณา ไม่มีการสมัครสมาชิกภาคบังคับ หรือการจำกัดคุณสมบัติ",
      introMore: "การสนับสนุนโดยสมัครใจของคุณช่วยดูแลโครงสร้างพื้นฐาน อุปกรณ์ทดสอบ และการพัฒนาคุณสมบัติใหม่",
      loading: "กำลังตรวจสอบช่องทางการสนับสนุน...",
      unavailable: "ช่องทางการสนับสนุนไม่พร้อมใช้งานชั่วคราว คุณสมบัติอื่นๆ ทั้งหมดยังใช้งานได้ตามปกติ",
      methodsLabel: "ช่องทางการสนับสนุน",
      pixTitle: "คีย์ Pix",
      qrAlt: "QR code ของ Pix",
      beneficiary: "ผู้รับที่ถูกต้อง:",
      pixWarning: "ก่อนยืนยัน Pix โปรดตรวจสอบชื่อและรายละเอียดผู้รับที่ธนาคารของคุณแสดง",
      linksTitle: "ช่องทางอื่นในการสนับสนุน",
      bmcDesc: "การสนับสนุนจากต่างประเทศ",
      sponsorsDesc: "สนับสนุนครั้งเดียวหรือแบบต่อเนื่อง",
      linksNote: "ลิงก์จะเปิดในแท็บใหม่ของเบราว์เซอร์ การชำระเงินเกิดขึ้นบนเว็บไซต์ของผู้ให้บริการ ไม่ใช่บนเว็บไซต์ PT2VHF",
      thanks: "ขอบคุณสำหรับการสนับสนุน! 73 de PT2VHF"
    }
  };

  // QR Code Pix estático fornecido pelo mantenedor (assets/img/pix-qr.webp: marca Pix, QR Code e a chave escrita).
  // Ele só aparece quando a chave da configuração assinada é exatamente a chave gravada no QR Code; se não for, a
  // página mostra a chave em texto e nunca um QR Code de outra chave. scripts/test_support_pix.cjs confere que a imagem,
  // o conteúdo do QR Code (BR Code com CRC válido), esta chave e api/support.json continuam iguais.
  var QR = { src: "/assets/img/pix-qr.webp?v=20261203", key: "alexpmr@gmail.com" };

  var LINKS = [["support-bmc", "buy_me_a_coffee"], ["support-sponsors", "github_sponsors"]];

  var lang = "pt";
  var service = null;
  var lastStatus = null;
  var pixKey = "";             // chave Pix recebida da configuração validada (só em memória)
  var statusKey = "";          // mensagem da área de situação, como chave de TEXT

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
    pixKey = key;
    $("support-pix").hidden = !pixKey;
    $("support-pix-key").textContent = pixKey;
    var qr = $("support-pix-qr"), withQr = pixKey !== "" && pixKey === QR.key;
    if (withQr && qr.getAttribute("src") !== QR.src) qr.setAttribute("src", QR.src);
    qr.hidden = !withQr;
    qr.alt = withQr ? t("qrAlt") : "";
    // Com o QR Code, a imagem já traz a marca e a chave: o título "Chave Pix: …" fica só para leitores de tela.
    $("support-pix-title").classList.toggle("sr-only", withQr);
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
    LINKS.forEach(function (pair) { $(pair[0]).addEventListener("click", openLink); });
    // O main.js troca o idioma mudando o atributo lang do <html>: os textos desta página acompanham.
    new MutationObserver(function () { if (pageLanguage() !== lang) applyTexts(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    refresh();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
