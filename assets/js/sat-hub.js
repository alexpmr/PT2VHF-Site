/* PT2VHF SAT Tool — página única /sat (uma ferramenta, várias versões: Windows, Linux, macOS e Android).
   Traduz os textos próprios da página (data-hub-i18n), mostra a versão do computador (updates.json, produto sat)
   e leva o endereço antigo /sat-tool-android (→ /sat?de=android) à seção Android.
   Os textos da seção Android vêm de sat-android-i18n.js. O main.js troca o idioma sem recarregar;
   aqui reaplicamos quando <html lang> muda. */
(function () {
  "use strict";
  var T = {
    pt: {
      title: "PT2VHF SAT Tool — Satélites para Windows, Linux, macOS e Android",
      description: "Rastreamento de satélites de radioamador no computador e no celular: passagens, Doppler, mapa, controle CAT, RTL-SDR e apontamento de antena.",
      heroLead: "Uma só ferramenta para operar satélites de radioamador, no computador e no celular: passagens, Doppler ao vivo, mapa, controle CAT e apontamento de antena.",
      btnPc: "Baixar para Windows, Linux ou macOS", btnAndroid: "Android (teste no Google Play)",
      navLabel: "Seções da página", navPc: "Computador", navAndroid: "Android", navDownloads: "Downloads", navTesters: "Seja testador", navStations: "Estações",
      platformsTitle: "Escolha sua plataforma", platformsIntro: "O mesmo PT2VHF SAT Tool, com versão própria em cada plataforma.",
      cardPcTitle: "Windows, Linux e macOS", cardPcText: "Windows 10/11 x64, Linux x64 e macOS Apple Silicon, com controle CAT, RTL-SDR e atualização pelo site.",
      cardAndroidText: "Android 8 ou superior, pelo Google Play. Em teste fechado: cadastre-se para testar.",
      cardVersion: "Versão {v}", cardTesting: "Teste fechado", cardMore: "Ver detalhes",
      pcTitle: "PT2VHF SAT Tool para Windows, Linux e macOS", androidTitle: "PT2VHF SAT Tool para Android",
      shotsTitle: "Capturas de tela", newsTitle: "Novidades das versões", blockAndroid: "Android", blockPc: "Computador (Windows, Linux e macOS)", navShots: "Capturas", navNews: "Novidades"
    },
    en: {
      title: "PT2VHF SAT Tool — Satellites for Windows, Linux, macOS and Android",
      description: "Amateur satellite tracking on your computer and phone: passes, Doppler, map, CAT control, RTL-SDR and antenna pointing.",
      heroLead: "One tool for working amateur satellites, on your computer and your phone: passes, live Doppler, map, CAT control and antenna pointing.",
      btnPc: "Download for Windows, Linux or macOS", btnAndroid: "Android (Google Play test)",
      navLabel: "Page sections", navPc: "Computer", navAndroid: "Android", navDownloads: "Downloads", navTesters: "Become a tester", navStations: "Stations",
      platformsTitle: "Choose your platform", platformsIntro: "The same PT2VHF SAT Tool, with its own version on each platform.",
      cardPcTitle: "Windows, Linux and macOS", cardPcText: "Windows 10/11 x64, Linux x64 and macOS Apple Silicon, with CAT control, RTL-SDR and updates from the website.",
      cardAndroidText: "Android 8 or newer, on Google Play. In closed testing: sign up to test it.",
      cardVersion: "Version {v}", cardTesting: "Closed testing", cardMore: "See details",
      pcTitle: "PT2VHF SAT Tool for Windows, Linux and macOS", androidTitle: "PT2VHF SAT Tool for Android",
      shotsTitle: "Screenshots", newsTitle: "What's new in each version", blockAndroid: "Android", blockPc: "Computer (Windows, Linux and macOS)", navShots: "Screenshots", navNews: "What's new"
    },
    es: {
      title: "PT2VHF SAT Tool — Satélites para Windows, Linux, macOS y Android",
      description: "Seguimiento de satélites de radioaficionado en el ordenador y el móvil: pasos, Doppler, mapa, control CAT, RTL-SDR y apuntado de antena.",
      heroLead: "Una sola herramienta para operar satélites de radioaficionado, en el ordenador y en el móvil: pasos, Doppler en vivo, mapa, control CAT y apuntado de antena.",
      btnPc: "Descargar para Windows, Linux o macOS", btnAndroid: "Android (prueba en Google Play)",
      navLabel: "Secciones de la página", navPc: "Ordenador", navAndroid: "Android", navDownloads: "Descargas", navTesters: "Sé probador", navStations: "Estaciones",
      platformsTitle: "Elige tu plataforma", platformsIntro: "El mismo PT2VHF SAT Tool, con versión propia en cada plataforma.",
      cardPcTitle: "Windows, Linux y macOS", cardPcText: "Windows 10/11 x64, Linux x64 y macOS Apple Silicon, con control CAT, RTL-SDR y actualización desde el sitio.",
      cardAndroidText: "Android 8 o superior, en Google Play. En prueba cerrada: regístrate para probarlo.",
      cardVersion: "Versión {v}", cardTesting: "Prueba cerrada", cardMore: "Ver detalles",
      pcTitle: "PT2VHF SAT Tool para Windows, Linux y macOS", androidTitle: "PT2VHF SAT Tool para Android",
      shotsTitle: "Capturas de pantalla", newsTitle: "Novedades de las versiones", blockAndroid: "Android", blockPc: "Ordenador (Windows, Linux y macOS)", navShots: "Capturas", navNews: "Novedades"
    },
    fr: {
      title: "PT2VHF SAT Tool — Satellites pour Windows, Linux, macOS et Android",
      description: "Suivi des satellites radioamateurs sur ordinateur et téléphone : passages, Doppler, carte, contrôle CAT, RTL-SDR et pointage d'antenne.",
      heroLead: "Un seul outil pour trafiquer par satellite, sur l'ordinateur et le téléphone : passages, Doppler en direct, carte, contrôle CAT et pointage d'antenne.",
      btnPc: "Télécharger pour Windows, Linux ou macOS", btnAndroid: "Android (test sur Google Play)",
      navLabel: "Sections de la page", navPc: "Ordinateur", navAndroid: "Android", navDownloads: "Téléchargements", navTesters: "Devenir testeur", navStations: "Stations",
      platformsTitle: "Choisissez votre plateforme", platformsIntro: "Le même PT2VHF SAT Tool, avec sa propre version sur chaque plateforme.",
      cardPcTitle: "Windows, Linux et macOS", cardPcText: "Windows 10/11 x64, Linux x64 et macOS Apple Silicon, avec contrôle CAT, RTL-SDR et mises à jour depuis le site.",
      cardAndroidText: "Android 8 ou plus récent, sur Google Play. En test fermé : inscrivez-vous pour le tester.",
      cardVersion: "Version {v}", cardTesting: "Test fermé", cardMore: "Voir les détails",
      pcTitle: "PT2VHF SAT Tool pour Windows, Linux et macOS", androidTitle: "PT2VHF SAT Tool pour Android",
      shotsTitle: "Captures d'écran", newsTitle: "Nouveautés des versions", blockAndroid: "Android", blockPc: "Ordinateur (Windows, Linux et macOS)", navShots: "Captures", navNews: "Nouveautés"
    },
    de: {
      title: "PT2VHF SAT Tool — Satelliten für Windows, Linux, macOS und Android",
      description: "Amateurfunk-Satellitenverfolgung auf Computer und Handy: Überflüge, Doppler, Karte, CAT-Steuerung, RTL-SDR und Antennenausrichtung.",
      heroLead: "Ein Werkzeug für den Satellitenfunk, auf dem Computer und dem Handy: Überflüge, Live-Doppler, Karte, CAT-Steuerung und Antennenausrichtung.",
      btnPc: "Für Windows, Linux oder macOS herunterladen", btnAndroid: "Android (Test bei Google Play)",
      navLabel: "Seitenabschnitte", navPc: "Computer", navAndroid: "Android", navDownloads: "Downloads", navTesters: "Tester werden", navStations: "Stationen",
      platformsTitle: "Wählen Sie Ihre Plattform", platformsIntro: "Dasselbe PT2VHF SAT Tool, mit eigener Version für jede Plattform.",
      cardPcTitle: "Windows, Linux und macOS", cardPcText: "Windows 10/11 x64, Linux x64 und macOS Apple Silicon, mit CAT-Steuerung, RTL-SDR und Updates über die Website.",
      cardAndroidText: "Android 8 oder neuer, über Google Play. Im geschlossenen Test: zum Testen anmelden.",
      cardVersion: "Version {v}", cardTesting: "Geschlossener Test", cardMore: "Details ansehen",
      pcTitle: "PT2VHF SAT Tool für Windows, Linux und macOS", androidTitle: "PT2VHF SAT Tool für Android",
      shotsTitle: "Bildschirmfotos", newsTitle: "Neuerungen der Versionen", blockAndroid: "Android", blockPc: "Computer (Windows, Linux und macOS)", navShots: "Bilder", navNews: "Neuerungen"
    },
    it: {
      title: "PT2VHF SAT Tool — Satelliti per Windows, Linux, macOS e Android",
      description: "Tracciamento dei satelliti radioamatoriali su computer e telefono: passaggi, Doppler, mappa, controllo CAT, RTL-SDR e puntamento d'antenna.",
      heroLead: "Un solo strumento per operare via satellite, su computer e telefono: passaggi, Doppler in tempo reale, mappa, controllo CAT e puntamento d'antenna.",
      btnPc: "Scarica per Windows, Linux o macOS", btnAndroid: "Android (test su Google Play)",
      navLabel: "Sezioni della pagina", navPc: "Computer", navAndroid: "Android", navDownloads: "Download", navTesters: "Diventa tester", navStations: "Stazioni",
      platformsTitle: "Scegli la tua piattaforma", platformsIntro: "Lo stesso PT2VHF SAT Tool, con una versione propria per ogni piattaforma.",
      cardPcTitle: "Windows, Linux e macOS", cardPcText: "Windows 10/11 x64, Linux x64 e macOS Apple Silicon, con controllo CAT, RTL-SDR e aggiornamenti dal sito.",
      cardAndroidText: "Android 8 o superiore, su Google Play. In test chiuso: iscriviti per provarlo.",
      cardVersion: "Versione {v}", cardTesting: "Test chiuso", cardMore: "Vedi dettagli",
      pcTitle: "PT2VHF SAT Tool per Windows, Linux e macOS", androidTitle: "PT2VHF SAT Tool per Android",
      shotsTitle: "Schermate", newsTitle: "Novità delle versioni", blockAndroid: "Android", blockPc: "Computer (Windows, Linux e macOS)", navShots: "Schermate", navNews: "Novità"
    },
    zh: {
      title: "PT2VHF SAT Tool — 适用于 Windows、Linux、macOS 和 Android 的卫星工具",
      description: "在电脑和手机上跟踪业余无线电卫星：过境预报、多普勒、地图、CAT 控制、RTL-SDR 和天线指向。",
      heroLead: "一款工具，在电脑和手机上操作业余卫星：过境预报、实时多普勒、地图、CAT 控制和天线指向。",
      btnPc: "下载 Windows、Linux 或 macOS 版", btnAndroid: "Android（Google Play 测试）",
      navLabel: "页面章节", navPc: "电脑", navAndroid: "Android", navDownloads: "下载", navTesters: "成为测试者", navStations: "电台",
      platformsTitle: "选择您的平台", platformsIntro: "同一个 PT2VHF SAT Tool，每个平台都有专属版本。",
      cardPcTitle: "Windows、Linux 和 macOS", cardPcText: "Windows 10/11 x64、Linux x64 和 macOS Apple Silicon，支持 CAT 控制、RTL-SDR，并通过网站更新。",
      cardAndroidText: "Android 8 或更高版本，通过 Google Play 分发。封闭测试中：注册即可参与测试。",
      cardVersion: "版本 {v}", cardTesting: "封闭测试", cardMore: "查看详情",
      pcTitle: "PT2VHF SAT Tool（Windows、Linux 和 macOS）", androidTitle: "PT2VHF SAT Tool（Android）",
      shotsTitle: "截图", newsTitle: "各版本更新内容", blockAndroid: "Android", blockPc: "电脑（Windows、Linux 和 macOS）", navShots: "截图", navNews: "更新内容"
    },
    pl: {
      title: "PT2VHF SAT Tool — satelity dla Windows, Linux, macOS i Android",
      description: "Śledzenie satelitów krótkofalarskich na komputerze i telefonie: przeloty, Doppler, mapa, sterowanie CAT, RTL-SDR i ustawianie anteny.",
      heroLead: "Jedno narzędzie do pracy przez satelity, na komputerze i telefonie: przeloty, Doppler na żywo, mapa, sterowanie CAT i ustawianie anteny.",
      btnPc: "Pobierz dla Windows, Linux lub macOS", btnAndroid: "Android (test w Google Play)",
      navLabel: "Sekcje strony", navPc: "Komputer", navAndroid: "Android", navDownloads: "Pobieranie", navTesters: "Zostań testerem", navStations: "Stacje",
      platformsTitle: "Wybierz platformę", platformsIntro: "Ten sam PT2VHF SAT Tool, z własną wersją na każdą platformę.",
      cardPcTitle: "Windows, Linux i macOS", cardPcText: "Windows 10/11 x64, Linux x64 i macOS Apple Silicon, ze sterowaniem CAT, RTL-SDR i aktualizacjami ze strony.",
      cardAndroidText: "Android 8 lub nowszy, w Google Play. Test zamknięty: zapisz się, aby testować.",
      cardVersion: "Wersja {v}", cardTesting: "Test zamknięty", cardMore: "Zobacz szczegóły",
      pcTitle: "PT2VHF SAT Tool dla Windows, Linux i macOS", androidTitle: "PT2VHF SAT Tool dla Androida",
      shotsTitle: "Zrzuty ekranu", newsTitle: "Nowości w wersjach", blockAndroid: "Android", blockPc: "Komputer (Windows, Linux i macOS)", navShots: "Zrzuty", navNews: "Nowości"
    },
    ms: {
      title: "PT2VHF SAT Tool — Satelit untuk Windows, Linux, macOS dan Android",
      description: "Penjejakan satelit radio amatur di komputer dan telefon: laluan, Doppler, peta, kawalan CAT, RTL-SDR dan penghalaan antena.",
      heroLead: "Satu alat untuk operasi satelit radio amatur, di komputer dan telefon: laluan, Doppler langsung, peta, kawalan CAT dan penghalaan antena.",
      btnPc: "Muat turun untuk Windows, Linux atau macOS", btnAndroid: "Android (ujian Google Play)",
      navLabel: "Bahagian halaman", navPc: "Komputer", navAndroid: "Android", navDownloads: "Muat turun", navTesters: "Jadi penguji", navStations: "Stesen",
      platformsTitle: "Pilih platform anda", platformsIntro: "PT2VHF SAT Tool yang sama, dengan versi tersendiri untuk setiap platform.",
      cardPcTitle: "Windows, Linux dan macOS", cardPcText: "Windows 10/11 x64, Linux x64 dan macOS Apple Silicon, dengan kawalan CAT, RTL-SDR dan kemas kini dari laman web.",
      cardAndroidText: "Android 8 atau lebih baharu, di Google Play. Dalam ujian tertutup: daftar untuk menguji.",
      cardVersion: "Versi {v}", cardTesting: "Ujian tertutup", cardMore: "Lihat butiran",
      pcTitle: "PT2VHF SAT Tool untuk Windows, Linux dan macOS", androidTitle: "PT2VHF SAT Tool untuk Android",
      shotsTitle: "Tangkapan skrin", newsTitle: "Apa yang baharu dalam versi", blockAndroid: "Android", blockPc: "Komputer (Windows, Linux dan macOS)", navShots: "Tangkapan", navNews: "Terkini"
    },
    hu: {
      title: "PT2VHF SAT Tool — műholdak Windowsra, Linuxra, macOS-re és Androidra",
      description: "Rádióamatőr műholdak követése számítógépen és telefonon: áthaladások, Doppler, térkép, CAT-vezérlés, RTL-SDR és antennairányítás.",
      heroLead: "Egy eszköz a műholdas forgalmazáshoz, számítógépen és telefonon: áthaladások, élő Doppler, térkép, CAT-vezérlés és antennairányítás.",
      btnPc: "Letöltés Windowsra, Linuxra vagy macOS-re", btnAndroid: "Android (Google Play teszt)",
      navLabel: "Az oldal részei", navPc: "Számítógép", navAndroid: "Android", navDownloads: "Letöltések", navTesters: "Legyen tesztelő", navStations: "Állomások",
      platformsTitle: "Válassza ki a platformot", platformsIntro: "Ugyanaz a PT2VHF SAT Tool, minden platformon saját változattal.",
      cardPcTitle: "Windows, Linux és macOS", cardPcText: "Windows 10/11 x64, Linux x64 és macOS Apple Silicon, CAT-vezérléssel, RTL-SDR-rel és frissítéssel a weboldalról.",
      cardAndroidText: "Android 8 vagy újabb, a Google Playen. Zárt teszt: jelentkezzen tesztelőnek.",
      cardVersion: "Verzió: {v}", cardTesting: "Zárt teszt", cardMore: "Részletek",
      pcTitle: "PT2VHF SAT Tool Windowsra, Linuxra és macOS-re", androidTitle: "PT2VHF SAT Tool Androidra",
      shotsTitle: "Képernyőképek", newsTitle: "A verziók újdonságai", blockAndroid: "Android", blockPc: "Számítógép (Windows, Linux és macOS)", navShots: "Képek", navNews: "Újdonságok"
    },
    tr: {
      title: "PT2VHF SAT Tool — Windows, Linux, macOS ve Android için uydular",
      description: "Bilgisayarda ve telefonda amatör uydu takibi: geçişler, Doppler, harita, CAT kontrolü, RTL-SDR ve anten yönlendirme.",
      heroLead: "Amatör uydularla çalışmak için tek araç, bilgisayarda ve telefonda: geçişler, canlı Doppler, harita, CAT kontrolü ve anten yönlendirme.",
      btnPc: "Windows, Linux veya macOS için indir", btnAndroid: "Android (Google Play testi)",
      navLabel: "Sayfa bölümleri", navPc: "Bilgisayar", navAndroid: "Android", navDownloads: "İndirmeler", navTesters: "Test kullanıcısı olun", navStations: "İstasyonlar",
      platformsTitle: "Platformunuzu seçin", platformsIntro: "Aynı PT2VHF SAT Tool, her platform için kendi sürümüyle.",
      cardPcTitle: "Windows, Linux ve macOS", cardPcText: "Windows 10/11 x64, Linux x64 ve macOS Apple Silicon; CAT kontrolü, RTL-SDR ve siteden güncelleme ile.",
      cardAndroidText: "Android 8 veya üzeri, Google Play'de. Kapalı testte: test etmek için kaydolun.",
      cardVersion: "Sürüm {v}", cardTesting: "Kapalı test", cardMore: "Ayrıntıları gör",
      pcTitle: "Windows, Linux ve macOS için PT2VHF SAT Tool", androidTitle: "Android için PT2VHF SAT Tool",
      shotsTitle: "Ekran görüntüleri", newsTitle: "Sürümlerdeki yenilikler", blockAndroid: "Android", blockPc: "Bilgisayar (Windows, Linux ve macOS)", navShots: "Görüntüler", navNews: "Yenilikler"
    },
    cs: {
      title: "PT2VHF SAT Tool — satelity pro Windows, Linux, macOS a Android",
      description: "Sledování radioamatérských satelitů na počítači i telefonu: přelety, Doppler, mapa, ovládání CAT, RTL-SDR a směrování antény.",
      heroLead: "Jeden nástroj pro provoz přes satelity, na počítači i v telefonu: přelety, živý Doppler, mapa, ovládání CAT a směrování antény.",
      btnPc: "Stáhnout pro Windows, Linux nebo macOS", btnAndroid: "Android (test na Google Play)",
      navLabel: "Části stránky", navPc: "Počítač", navAndroid: "Android", navDownloads: "Ke stažení", navTesters: "Staňte se testerem", navStations: "Stanice",
      platformsTitle: "Vyberte platformu", platformsIntro: "Stejný PT2VHF SAT Tool, s vlastní verzí pro každou platformu.",
      cardPcTitle: "Windows, Linux a macOS", cardPcText: "Windows 10/11 x64, Linux x64 a macOS Apple Silicon, s ovládáním CAT, RTL-SDR a aktualizacemi z webu.",
      cardAndroidText: "Android 8 nebo novější, na Google Play. V uzavřeném testu: zaregistrujte se k testování.",
      cardVersion: "Verze {v}", cardTesting: "Uzavřený test", cardMore: "Zobrazit podrobnosti",
      pcTitle: "PT2VHF SAT Tool pro Windows, Linux a macOS", androidTitle: "PT2VHF SAT Tool pro Android",
      shotsTitle: "Snímky obrazovky", newsTitle: "Novinky ve verzích", blockAndroid: "Android", blockPc: "Počítač (Windows, Linux a macOS)", navShots: "Snímky", navNews: "Novinky"
    },
    id: {
      title: "PT2VHF SAT Tool — Satelit untuk Windows, Linux, macOS, dan Android",
      description: "Pelacakan satelit radio amatir di komputer dan ponsel: lintasan, Doppler, peta, kontrol CAT, RTL-SDR, dan pengarahan antena.",
      heroLead: "Satu alat untuk operasi satelit radio amatir, di komputer dan ponsel: lintasan, Doppler langsung, peta, kontrol CAT, dan pengarahan antena.",
      btnPc: "Unduh untuk Windows, Linux, atau macOS", btnAndroid: "Android (uji Google Play)",
      navLabel: "Bagian halaman", navPc: "Komputer", navAndroid: "Android", navDownloads: "Unduhan", navTesters: "Jadi penguji", navStations: "Stasiun",
      platformsTitle: "Pilih platform Anda", platformsIntro: "PT2VHF SAT Tool yang sama, dengan versi tersendiri untuk tiap platform.",
      cardPcTitle: "Windows, Linux, dan macOS", cardPcText: "Windows 10/11 x64, Linux x64, dan macOS Apple Silicon, dengan kontrol CAT, RTL-SDR, dan pembaruan dari situs.",
      cardAndroidText: "Android 8 atau lebih baru, di Google Play. Dalam uji tertutup: daftar untuk menguji.",
      cardVersion: "Versi {v}", cardTesting: "Uji tertutup", cardMore: "Lihat detail",
      pcTitle: "PT2VHF SAT Tool untuk Windows, Linux, dan macOS", androidTitle: "PT2VHF SAT Tool untuk Android",
      shotsTitle: "Tangkapan layar", newsTitle: "Yang baru di setiap versi", blockAndroid: "Android", blockPc: "Komputer (Windows, Linux, dan macOS)", navShots: "Tangkapan", navNews: "Yang baru"
    },
    th: {
      title: "PT2VHF SAT Tool — ดาวเทียมสำหรับ Windows, Linux, macOS และ Android",
      description: "ติดตามดาวเทียมวิทยุสมัครเล่นบนคอมพิวเตอร์และโทรศัพท์: รอบผ่าน ดอปเปลอร์ แผนที่ ควบคุม CAT, RTL-SDR และการชี้เสาอากาศ",
      heroLead: "เครื่องมือเดียวสำหรับใช้งานดาวเทียมวิทยุสมัครเล่น ทั้งบนคอมพิวเตอร์และโทรศัพท์: รอบผ่าน ดอปเปลอร์แบบสด แผนที่ ควบคุม CAT และการชี้เสาอากาศ",
      btnPc: "ดาวน์โหลดสำหรับ Windows, Linux หรือ macOS", btnAndroid: "Android (ทดสอบบน Google Play)",
      navLabel: "ส่วนของหน้า", navPc: "คอมพิวเตอร์", navAndroid: "Android", navDownloads: "ดาวน์โหลด", navTesters: "ร่วมเป็นผู้ทดสอบ", navStations: "สถานี",
      platformsTitle: "เลือกแพลตฟอร์มของคุณ", platformsIntro: "PT2VHF SAT Tool ตัวเดียวกัน มีเวอร์ชันเฉพาะสำหรับแต่ละแพลตฟอร์ม",
      cardPcTitle: "Windows, Linux และ macOS", cardPcText: "Windows 10/11 x64, Linux x64 และ macOS Apple Silicon พร้อมควบคุม CAT, RTL-SDR และอัปเดตจากเว็บไซต์",
      cardAndroidText: "Android 8 ขึ้นไป ผ่าน Google Play อยู่ในช่วงทดสอบแบบปิด: ลงทะเบียนเพื่อทดสอบ",
      cardVersion: "เวอร์ชัน {v}", cardTesting: "ทดสอบแบบปิด", cardMore: "ดูรายละเอียด",
      pcTitle: "PT2VHF SAT Tool สำหรับ Windows, Linux และ macOS", androidTitle: "PT2VHF SAT Tool สำหรับ Android",
      shotsTitle: "ภาพหน้าจอ", newsTitle: "มีอะไรใหม่ในแต่ละเวอร์ชัน", blockAndroid: "Android", blockPc: "คอมพิวเตอร์ (Windows, Linux และ macOS)", navShots: "ภาพหน้าจอ", navNews: "มีอะไรใหม่"
    }
  };
  var LOCALES = { pt:"pt-BR", en:"en-US", es:"es-ES", fr:"fr-FR", de:"de-DE", it:"it-IT", zh:"zh-CN", pl:"pl-PL", ms:"ms-MY", hu:"hu-HU", tr:"tr-TR", cs:"cs-CZ", id:"id-ID", th:"th-TH" };
  var manifest = null;

  function lang() {
    var code = (document.documentElement.lang || "pt").toLowerCase().split("-")[0];
    return T[code] ? code : "en";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function formatDate(iso, code) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return "";
    try { return new Date(iso + "T12:00:00Z").toLocaleDateString(LOCALES[code]); } catch (e) { return iso; }
  }
  function apply() {
    var code = lang(), d = T[code];
    Array.prototype.forEach.call(document.querySelectorAll("[data-hub-i18n]"), function (el) {
      var key = el.getAttribute("data-hub-i18n");
      if (d[key]) el.textContent = d[key];
    });
    var nav = document.querySelector(".hub-nav");
    if (nav) nav.setAttribute("aria-label", d.navLabel);
    document.title = d.title;
    var meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", d.description);
    // Versão do computador: produto sat de updates.json. O Android sai só pelo Google Play (teste fechado).
    var pc = (manifest && manifest.products && manifest.products.sat) || {};
    var el = document.querySelector('[data-hub-version="pc"]');
    if (el) el.innerHTML = pc.version ? esc(d.cardVersion.replace("{v}", pc.version)) + (pc.date ? " · " + esc(formatDate(pc.date, code)) : "") : "";
  }

  // Endereço antigo: /sat-tool-android chega como /sat?de=android, com o #fragmento original preservado
  // pelo navegador (o 301 não tem fragmento). Os ids da seção Android continuam (ex.: #testadores);
  // sem fragmento, vai para #android.
  (function legacyAndroidLink() {
    var params = new URLSearchParams(location.search);
    if (params.get("de") !== "android") return;
    var OLD = { topo: "android", recursos: "android-recursos", telas: "android-telas", requisitos: "android-requisitos" };
    var hash = decodeURIComponent(location.hash.slice(1));
    var target = OLD[hash] || hash || "android";
    params.delete("de");
    var query = params.toString();
    if (window.history && history.replaceState) history.replaceState(null, "", "/sat" + (query ? "?" + query : "") + "#" + target);
    var go = function () { var t = document.getElementById(target); if (t) t.scrollIntoView(); };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go);
  })();

  // Barra de seções: marca a seção visível durante a rolagem.
  function watchSections() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".hub-nav a[href^='#']"));
    if (!links.length || !window.IntersectionObserver) return;
    var byId = {};
    links.forEach(function (link) { byId[link.getAttribute("href").slice(1)] = link; });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.removeAttribute("aria-current"); });
        var link = byId[entry.target.id];
        if (link) link.setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(byId).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  apply();
  // #downloads é montado pelo main.js depois de ler updates.json: observa quando aparecer.
  setTimeout(watchSections, 1500);
  if (window.fetch) {
    fetch("/updates.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) { manifest = data; apply(); }).catch(function () {});
  }
  if (window.MutationObserver) {
    new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
})();
