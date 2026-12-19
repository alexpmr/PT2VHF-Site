/* PT2VHF APRS Client — página única /aprs (um produto, várias distribuições: Android, Windows, Linux, macOS e iOS).
   Traduz os textos próprios da página (data-hub-i18n), monta os cartões "Escolha sua plataforma" com as versões
   de updates.json e leva os endereços antigos (/aprs-android, /android → /aprs?de=android) à seção certa.
   O main.js troca o idioma sem recarregar; aqui reaplicamos quando <html lang> muda. */
(function () {
  "use strict";
  var T = {
    pt: {
      title: "PT2VHF APRS Client — APRS para Android, Windows, Linux, macOS e iPhone",
      description: "Cliente APRS gratuito para celular e computador: mapa, mensagens, beacon, TNC por Bluetooth ou USB, iGate e downloads oficiais.",
      heroLead: "Um só cliente APRS para o celular e o computador: mapa, mensagens com confirmação, beacon, tracker e conexão com o rádio por TNC, Bluetooth ou USB.",
      btnPc: "Baixar para Windows, Linux ou macOS", btnIos: "iPhone e iPad",
      navLabel: "Seções da página", navAndroid: "Android", navPc: "Computador", navIos: "iPhone/iPad", navCompare: "Comparação", navStations: "Estações",
      platformsTitle: "Escolha sua plataforma", platformsIntro: "O mesmo PT2VHF APRS Client, com versão própria em cada plataforma.",
      cardAndroidText: "Android 8 ou superior, pelo Google Play, com atualização automática pela loja.",
      cardPcTitle: "Windows, Linux e macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 e macOS Apple Silicon. A interface também abre no navegador, no próprio computador ou na rede local.",
      cardIosTitle: "iPhone e iPad", cardIosText: "iOS 17 ou superior. O link de instalação aparece aqui quando o teste for liberado.",
      cardVersion: "Versão {v}", cardTesting: "Em testes", cardMore: "Ver detalhes",
      shotsTitle: "Capturas de tela", videosTitle: "Vídeos", newsTitle: "Novidades das versões", blockAndroid: "Android", blockPc: "Computador (Windows, Linux e macOS)", navShots: "Capturas", navNews: "Novidades",
      androidTitle: "PT2VHF APRS Client para Android", pcTitle: "PT2VHF APRS Client para Windows, Linux e macOS"
    },
    en: {
      title: "PT2VHF APRS Client — APRS for Android, Windows, Linux, macOS and iPhone",
      description: "Free APRS client for phone and computer: map, messages, beacon, Bluetooth or USB TNC, iGate and official downloads.",
      heroLead: "One APRS client for your phone and your computer: map, acknowledged messages, beacon, tracker and radio connection through a TNC, Bluetooth or USB.",
      btnPc: "Download for Windows, Linux or macOS", btnIos: "iPhone and iPad",
      navLabel: "Page sections", navAndroid: "Android", navPc: "Computer", navIos: "iPhone/iPad", navCompare: "Comparison", navStations: "Stations",
      platformsTitle: "Choose your platform", platformsIntro: "The same PT2VHF APRS Client, with its own version on each platform.",
      cardAndroidText: "Android 8 or newer, on Google Play, with automatic updates from the store.",
      cardPcTitle: "Windows, Linux and macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 and macOS Apple Silicon. The interface also opens in a browser, on the computer itself or on the local network.",
      cardIosTitle: "iPhone and iPad", cardIosText: "iOS 17 or newer. The install link will appear here when testing opens.",
      cardVersion: "Version {v}", cardTesting: "In testing", cardMore: "See details",
      shotsTitle: "Screenshots", videosTitle: "Videos", newsTitle: "What's new in each version", blockAndroid: "Android", blockPc: "Computer (Windows, Linux and macOS)", navShots: "Screenshots", navNews: "What's new",
      androidTitle: "PT2VHF APRS Client for Android", pcTitle: "PT2VHF APRS Client for Windows, Linux and macOS"
    },
    es: {
      title: "PT2VHF APRS Client — APRS para Android, Windows, Linux, macOS y iPhone",
      description: "Cliente APRS gratuito para móvil y ordenador: mapa, mensajes, baliza, TNC por Bluetooth o USB, iGate y descargas oficiales.",
      heroLead: "Un solo cliente APRS para el móvil y el ordenador: mapa, mensajes con confirmación, baliza, tracker y conexión con la radio por TNC, Bluetooth o USB.",
      btnPc: "Descargar para Windows, Linux o macOS", btnIos: "iPhone y iPad",
      navLabel: "Secciones de la página", navAndroid: "Android", navPc: "Ordenador", navIos: "iPhone/iPad", navCompare: "Comparación", navStations: "Estaciones",
      platformsTitle: "Elige tu plataforma", platformsIntro: "El mismo PT2VHF APRS Client, con versión propia en cada plataforma.",
      cardAndroidText: "Android 8 o superior, en Google Play, con actualización automática por la tienda.",
      cardPcTitle: "Windows, Linux y macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 y macOS Apple Silicon. La interfaz también se abre en el navegador, en el propio ordenador o en la red local.",
      cardIosTitle: "iPhone y iPad", cardIosText: "iOS 17 o superior. El enlace de instalación aparecerá aquí cuando se abra la prueba.",
      cardVersion: "Versión {v}", cardTesting: "En pruebas", cardMore: "Ver detalles",
      shotsTitle: "Capturas de pantalla", videosTitle: "Vídeos", newsTitle: "Novedades de las versiones", blockAndroid: "Android", blockPc: "Ordenador (Windows, Linux y macOS)", navShots: "Capturas", navNews: "Novedades",
      androidTitle: "PT2VHF APRS Client para Android", pcTitle: "PT2VHF APRS Client para Windows, Linux y macOS"
    },
    fr: {
      title: "PT2VHF APRS Client — APRS pour Android, Windows, Linux, macOS et iPhone",
      description: "Client APRS gratuit pour téléphone et ordinateur : carte, messages, balise, TNC Bluetooth ou USB, iGate et téléchargements officiels.",
      heroLead: "Un seul client APRS pour le téléphone et l'ordinateur : carte, messages avec accusé de réception, balise, tracker et liaison radio par TNC, Bluetooth ou USB.",
      btnPc: "Télécharger pour Windows, Linux ou macOS", btnIos: "iPhone et iPad",
      navLabel: "Sections de la page", navAndroid: "Android", navPc: "Ordinateur", navIos: "iPhone/iPad", navCompare: "Comparaison", navStations: "Stations",
      platformsTitle: "Choisissez votre plateforme", platformsIntro: "Le même PT2VHF APRS Client, avec sa propre version sur chaque plateforme.",
      cardAndroidText: "Android 8 ou plus récent, sur Google Play, avec mise à jour automatique par la boutique.",
      cardPcTitle: "Windows, Linux et macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 et macOS Apple Silicon. L'interface s'ouvre aussi dans un navigateur, sur l'ordinateur lui-même ou sur le réseau local.",
      cardIosTitle: "iPhone et iPad", cardIosText: "iOS 17 ou plus récent. Le lien d'installation apparaîtra ici à l'ouverture des tests.",
      cardVersion: "Version {v}", cardTesting: "En test", cardMore: "Voir les détails",
      shotsTitle: "Captures d'écran", videosTitle: "Vidéos", newsTitle: "Nouveautés des versions", blockAndroid: "Android", blockPc: "Ordinateur (Windows, Linux et macOS)", navShots: "Captures", navNews: "Nouveautés",
      androidTitle: "PT2VHF APRS Client pour Android", pcTitle: "PT2VHF APRS Client pour Windows, Linux et macOS"
    },
    de: {
      title: "PT2VHF APRS Client — APRS für Android, Windows, Linux, macOS und iPhone",
      description: "Kostenloser APRS-Client für Handy und Computer: Karte, Nachrichten, Bake, TNC per Bluetooth oder USB, iGate und offizielle Downloads.",
      heroLead: "Ein APRS-Client für Handy und Computer: Karte, bestätigte Nachrichten, Bake, Tracker und Funkgerät-Anbindung per TNC, Bluetooth oder USB.",
      btnPc: "Für Windows, Linux oder macOS herunterladen", btnIos: "iPhone und iPad",
      navLabel: "Abschnitte der Seite", navAndroid: "Android", navPc: "Computer", navIos: "iPhone/iPad", navCompare: "Vergleich", navStations: "Stationen",
      platformsTitle: "Wählen Sie Ihre Plattform", platformsIntro: "Derselbe PT2VHF APRS Client, mit eigener Version für jede Plattform.",
      cardAndroidText: "Android 8 oder neuer, bei Google Play, mit automatischen Updates über den Store.",
      cardPcTitle: "Windows, Linux und macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 und macOS Apple Silicon. Die Oberfläche öffnet sich auch im Browser, am Computer selbst oder im lokalen Netzwerk.",
      cardIosTitle: "iPhone und iPad", cardIosText: "iOS 17 oder neuer. Der Installationslink erscheint hier, sobald der Test startet.",
      cardVersion: "Version {v}", cardTesting: "Im Test", cardMore: "Details ansehen",
      shotsTitle: "Bildschirmfotos", videosTitle: "Videos", newsTitle: "Neuerungen der Versionen", blockAndroid: "Android", blockPc: "Computer (Windows, Linux und macOS)", navShots: "Bilder", navNews: "Neuerungen",
      androidTitle: "PT2VHF APRS Client für Android", pcTitle: "PT2VHF APRS Client für Windows, Linux und macOS"
    },
    it: {
      title: "PT2VHF APRS Client — APRS per Android, Windows, Linux, macOS e iPhone",
      description: "Client APRS gratuito per telefono e computer: mappa, messaggi, beacon, TNC Bluetooth o USB, iGate e download ufficiali.",
      heroLead: "Un solo client APRS per telefono e computer: mappa, messaggi con conferma, beacon, tracker e collegamento alla radio tramite TNC, Bluetooth o USB.",
      btnPc: "Scarica per Windows, Linux o macOS", btnIos: "iPhone e iPad",
      navLabel: "Sezioni della pagina", navAndroid: "Android", navPc: "Computer", navIos: "iPhone/iPad", navCompare: "Confronto", navStations: "Stazioni",
      platformsTitle: "Scegli la tua piattaforma", platformsIntro: "Lo stesso PT2VHF APRS Client, con una versione propria per ogni piattaforma.",
      cardAndroidText: "Android 8 o successivo, su Google Play, con aggiornamento automatico dallo store.",
      cardPcTitle: "Windows, Linux e macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 e macOS Apple Silicon. L'interfaccia si apre anche nel browser, sul computer stesso o nella rete locale.",
      cardIosTitle: "iPhone e iPad", cardIosText: "iOS 17 o successivo. Il link di installazione comparirà qui all'apertura dei test.",
      cardVersion: "Versione {v}", cardTesting: "In test", cardMore: "Vedi dettagli",
      shotsTitle: "Schermate", videosTitle: "Video", newsTitle: "Novità delle versioni", blockAndroid: "Android", blockPc: "Computer (Windows, Linux e macOS)", navShots: "Schermate", navNews: "Novità",
      androidTitle: "PT2VHF APRS Client per Android", pcTitle: "PT2VHF APRS Client per Windows, Linux e macOS"
    },
    zh: {
      title: "PT2VHF APRS Client — 适用于 Android、Windows、Linux、macOS 和 iPhone 的 APRS",
      description: "免费的手机和电脑 APRS 客户端：地图、消息、信标、蓝牙或 USB TNC、iGate 和官方下载。",
      heroLead: "一款同时适用于手机和电脑的 APRS 客户端：地图、带确认的消息、信标、追踪器，并可通过 TNC、蓝牙或 USB 连接电台。",
      btnPc: "下载 Windows、Linux 或 macOS 版", btnIos: "iPhone 和 iPad",
      navLabel: "页面章节", navAndroid: "Android", navPc: "电脑", navIos: "iPhone/iPad", navCompare: "对比", navStations: "电台",
      platformsTitle: "选择您的平台", platformsIntro: "同一个 PT2VHF APRS Client，每个平台都有自己的版本。",
      cardAndroidText: "Android 8 或更高版本，通过 Google Play 安装，并由商店自动更新。",
      cardPcTitle: "Windows、Linux 和 macOS",
      cardPcText: "Windows x64/ARM64、Linux x86_64 和 macOS Apple Silicon。界面也可在浏览器中打开，无论是在本机还是局域网内。",
      cardIosTitle: "iPhone 和 iPad", cardIosText: "iOS 17 或更高版本。测试开放后，安装链接将显示在这里。",
      cardVersion: "版本 {v}", cardTesting: "测试中", cardMore: "查看详情",
      shotsTitle: "截图", videosTitle: "视频", newsTitle: "各版本更新内容", blockAndroid: "Android", blockPc: "电脑（Windows、Linux 和 macOS）", navShots: "截图", navNews: "更新内容",
      androidTitle: "PT2VHF APRS Client Android 版", pcTitle: "PT2VHF APRS Client Windows、Linux 和 macOS 版"
    },
    pl: {
      title: "PT2VHF APRS Client — APRS na Androida, Windows, Linuksa, macOS i iPhone'a",
      description: "Darmowy klient APRS na telefon i komputer: mapa, wiadomości, beacon, TNC przez Bluetooth lub USB, iGate i oficjalne pobieranie.",
      heroLead: "Jeden klient APRS na telefon i komputer: mapa, wiadomości z potwierdzeniem, beacon, tracker i połączenie z radiem przez TNC, Bluetooth lub USB.",
      btnPc: "Pobierz na Windows, Linuksa lub macOS", btnIos: "iPhone i iPad",
      navLabel: "Sekcje strony", navAndroid: "Android", navPc: "Komputer", navIos: "iPhone/iPad", navCompare: "Porównanie", navStations: "Stacje",
      platformsTitle: "Wybierz platformę", platformsIntro: "Ten sam PT2VHF APRS Client, z własną wersją na każdej platformie.",
      cardAndroidText: "Android 8 lub nowszy, w Google Play, z automatyczną aktualizacją ze sklepu.",
      cardPcTitle: "Windows, Linux i macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 i macOS Apple Silicon. Interfejs otwiera się też w przeglądarce, na tym samym komputerze lub w sieci lokalnej.",
      cardIosTitle: "iPhone i iPad", cardIosText: "iOS 17 lub nowszy. Link do instalacji pojawi się tutaj po otwarciu testów.",
      cardVersion: "Wersja {v}", cardTesting: "W testach", cardMore: "Zobacz szczegóły",
      shotsTitle: "Zrzuty ekranu", videosTitle: "Wideo", newsTitle: "Nowości w wersjach", blockAndroid: "Android", blockPc: "Komputer (Windows, Linux i macOS)", navShots: "Zrzuty", navNews: "Nowości",
      androidTitle: "PT2VHF APRS Client na Androida", pcTitle: "PT2VHF APRS Client na Windows, Linuksa i macOS"
    },
    ms: {
      title: "PT2VHF APRS Client — APRS untuk Android, Windows, Linux, macOS dan iPhone",
      description: "Klien APRS percuma untuk telefon dan komputer: peta, mesej, beacon, TNC Bluetooth atau USB, iGate dan muat turun rasmi.",
      heroLead: "Satu klien APRS untuk telefon dan komputer: peta, mesej dengan pengesahan, beacon, penjejak dan sambungan radio melalui TNC, Bluetooth atau USB.",
      btnPc: "Muat turun untuk Windows, Linux atau macOS", btnIos: "iPhone dan iPad",
      navLabel: "Bahagian halaman", navAndroid: "Android", navPc: "Komputer", navIos: "iPhone/iPad", navCompare: "Perbandingan", navStations: "Stesen",
      platformsTitle: "Pilih platform anda", platformsIntro: "PT2VHF APRS Client yang sama, dengan versi tersendiri pada setiap platform.",
      cardAndroidText: "Android 8 atau lebih baharu, di Google Play, dengan kemas kini automatik daripada gedung.",
      cardPcTitle: "Windows, Linux dan macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 dan macOS Apple Silicon. Antara muka juga dibuka dalam pelayar, pada komputer itu sendiri atau dalam rangkaian setempat.",
      cardIosTitle: "iPhone dan iPad", cardIosText: "iOS 17 atau lebih baharu. Pautan pemasangan akan dipaparkan di sini apabila ujian dibuka.",
      cardVersion: "Versi {v}", cardTesting: "Dalam ujian", cardMore: "Lihat butiran",
      shotsTitle: "Tangkapan skrin", videosTitle: "Video", newsTitle: "Apa yang baharu dalam versi", blockAndroid: "Android", blockPc: "Komputer (Windows, Linux dan macOS)", navShots: "Tangkapan", navNews: "Terkini",
      androidTitle: "PT2VHF APRS Client untuk Android", pcTitle: "PT2VHF APRS Client untuk Windows, Linux dan macOS"
    },
    hu: {
      title: "PT2VHF APRS Client — APRS Androidra, Windowsra, Linuxra, macOS-re és iPhone-ra",
      description: "Ingyenes APRS-kliens telefonra és számítógépre: térkép, üzenetek, beacon, Bluetooth- vagy USB-TNC, iGate és hivatalos letöltések.",
      heroLead: "Egy APRS-kliens telefonra és számítógépre: térkép, nyugtázott üzenetek, beacon, tracker és rádiókapcsolat TNC-n, Bluetooth-on vagy USB-n keresztül.",
      btnPc: "Letöltés Windowsra, Linuxra vagy macOS-re", btnIos: "iPhone és iPad",
      navLabel: "Az oldal részei", navAndroid: "Android", navPc: "Számítógép", navIos: "iPhone/iPad", navCompare: "Összehasonlítás", navStations: "Állomások",
      platformsTitle: "Válassza ki a platformját", platformsIntro: "Ugyanaz a PT2VHF APRS Client, minden platformon saját verzióval.",
      cardAndroidText: "Android 8 vagy újabb, a Google Playen, automatikus frissítéssel az áruházból.",
      cardPcTitle: "Windows, Linux és macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 és macOS Apple Silicon. A felület böngészőben is megnyílik, magán a számítógépen vagy a helyi hálózaton.",
      cardIosTitle: "iPhone és iPad", cardIosText: "iOS 17 vagy újabb. A telepítési hivatkozás itt jelenik meg, amikor a teszt elindul.",
      cardVersion: "{v} verzió", cardTesting: "Tesztelés alatt", cardMore: "Részletek",
      shotsTitle: "Képernyőképek", videosTitle: "Videók", newsTitle: "A verziók újdonságai", blockAndroid: "Android", blockPc: "Számítógép (Windows, Linux és macOS)", navShots: "Képek", navNews: "Újdonságok",
      androidTitle: "PT2VHF APRS Client Androidra", pcTitle: "PT2VHF APRS Client Windowsra, Linuxra és macOS-re"
    },
    tr: {
      title: "PT2VHF APRS Client — Android, Windows, Linux, macOS ve iPhone için APRS",
      description: "Telefon ve bilgisayar için ücretsiz APRS istemcisi: harita, mesajlar, beacon, Bluetooth veya USB TNC, iGate ve resmî indirmeler.",
      heroLead: "Telefon ve bilgisayar için tek bir APRS istemcisi: harita, onaylı mesajlar, beacon, izleyici ve TNC, Bluetooth veya USB ile telsiz bağlantısı.",
      btnPc: "Windows, Linux veya macOS için indir", btnIos: "iPhone ve iPad",
      navLabel: "Sayfa bölümleri", navAndroid: "Android", navPc: "Bilgisayar", navIos: "iPhone/iPad", navCompare: "Karşılaştırma", navStations: "İstasyonlar",
      platformsTitle: "Platformunuzu seçin", platformsIntro: "Aynı PT2VHF APRS Client, her platformda kendi sürümüyle.",
      cardAndroidText: "Android 8 veya üzeri, Google Play'de, mağazadan otomatik güncellemeyle.",
      cardPcTitle: "Windows, Linux ve macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 ve macOS Apple Silicon. Arayüz tarayıcıda da açılır; bilgisayarın kendisinde veya yerel ağda.",
      cardIosTitle: "iPhone ve iPad", cardIosText: "iOS 17 veya üzeri. Test açıldığında kurulum bağlantısı burada görünecek.",
      cardVersion: "Sürüm {v}", cardTesting: "Test aşamasında", cardMore: "Ayrıntıları gör",
      shotsTitle: "Ekran görüntüleri", videosTitle: "Videolar", newsTitle: "Sürümlerdeki yenilikler", blockAndroid: "Android", blockPc: "Bilgisayar (Windows, Linux ve macOS)", navShots: "Görüntüler", navNews: "Yenilikler",
      androidTitle: "Android için PT2VHF APRS Client", pcTitle: "Windows, Linux ve macOS için PT2VHF APRS Client"
    },
    cs: {
      title: "PT2VHF APRS Client — APRS pro Android, Windows, Linux, macOS a iPhone",
      description: "Bezplatný APRS klient pro telefon i počítač: mapa, zprávy, maják, TNC přes Bluetooth nebo USB, iGate a oficiální stažení.",
      heroLead: "Jeden APRS klient pro telefon i počítač: mapa, potvrzované zprávy, maják, tracker a připojení k rádiu přes TNC, Bluetooth nebo USB.",
      btnPc: "Stáhnout pro Windows, Linux nebo macOS", btnIos: "iPhone a iPad",
      navLabel: "Části stránky", navAndroid: "Android", navPc: "Počítač", navIos: "iPhone/iPad", navCompare: "Srovnání", navStations: "Stanice",
      platformsTitle: "Vyberte svou platformu", platformsIntro: "Stejný PT2VHF APRS Client, s vlastní verzí na každé platformě.",
      cardAndroidText: "Android 8 nebo novější, v Google Play, s automatickou aktualizací z obchodu.",
      cardPcTitle: "Windows, Linux a macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 a macOS Apple Silicon. Rozhraní se otevře i v prohlížeči, na samotném počítači nebo v místní síti.",
      cardIosTitle: "iPhone a iPad", cardIosText: "iOS 17 nebo novější. Odkaz na instalaci se zde objeví po spuštění testu.",
      cardVersion: "Verze {v}", cardTesting: "V testování", cardMore: "Zobrazit podrobnosti",
      shotsTitle: "Snímky obrazovky", videosTitle: "Videa", newsTitle: "Novinky ve verzích", blockAndroid: "Android", blockPc: "Počítač (Windows, Linux a macOS)", navShots: "Snímky", navNews: "Novinky",
      androidTitle: "PT2VHF APRS Client pro Android", pcTitle: "PT2VHF APRS Client pro Windows, Linux a macOS"
    },
    id: {
      title: "PT2VHF APRS Client — APRS untuk Android, Windows, Linux, macOS, dan iPhone",
      description: "Klien APRS gratis untuk ponsel dan komputer: peta, pesan, beacon, TNC Bluetooth atau USB, iGate, dan unduhan resmi.",
      heroLead: "Satu klien APRS untuk ponsel dan komputer: peta, pesan dengan konfirmasi, beacon, pelacak, dan koneksi radio melalui TNC, Bluetooth, atau USB.",
      btnPc: "Unduh untuk Windows, Linux, atau macOS", btnIos: "iPhone dan iPad",
      navLabel: "Bagian halaman", navAndroid: "Android", navPc: "Komputer", navIos: "iPhone/iPad", navCompare: "Perbandingan", navStations: "Stasiun",
      platformsTitle: "Pilih platform Anda", platformsIntro: "PT2VHF APRS Client yang sama, dengan versi tersendiri di setiap platform.",
      cardAndroidText: "Android 8 atau lebih baru, di Google Play, dengan pembaruan otomatis dari toko.",
      cardPcTitle: "Windows, Linux, dan macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64, dan macOS Apple Silicon. Antarmuka juga terbuka di peramban, di komputer itu sendiri atau di jaringan lokal.",
      cardIosTitle: "iPhone dan iPad", cardIosText: "iOS 17 atau lebih baru. Tautan instalasi akan muncul di sini saat pengujian dibuka.",
      cardVersion: "Versi {v}", cardTesting: "Dalam pengujian", cardMore: "Lihat detail",
      shotsTitle: "Tangkapan layar", videosTitle: "Video", newsTitle: "Yang baru di setiap versi", blockAndroid: "Android", blockPc: "Komputer (Windows, Linux, dan macOS)", navShots: "Tangkapan", navNews: "Yang baru",
      androidTitle: "PT2VHF APRS Client untuk Android", pcTitle: "PT2VHF APRS Client untuk Windows, Linux, dan macOS"
    },
    th: {
      title: "PT2VHF APRS Client — APRS สำหรับ Android, Windows, Linux, macOS และ iPhone",
      description: "ไคลเอนต์ APRS ฟรีสำหรับโทรศัพท์และคอมพิวเตอร์: แผนที่ ข้อความ บีคอน TNC ผ่านบลูทูธหรือ USB iGate และดาวน์โหลดอย่างเป็นทางการ",
      heroLead: "ไคลเอนต์ APRS ตัวเดียวสำหรับโทรศัพท์และคอมพิวเตอร์: แผนที่ ข้อความพร้อมการยืนยัน บีคอน ตัวติดตาม และเชื่อมต่อวิทยุผ่าน TNC บลูทูธ หรือ USB",
      btnPc: "ดาวน์โหลดสำหรับ Windows, Linux หรือ macOS", btnIos: "iPhone และ iPad",
      navLabel: "ส่วนต่างๆ ของหน้า", navAndroid: "Android", navPc: "คอมพิวเตอร์", navIos: "iPhone/iPad", navCompare: "เปรียบเทียบ", navStations: "สถานี",
      platformsTitle: "เลือกแพลตฟอร์มของคุณ", platformsIntro: "PT2VHF APRS Client ตัวเดียวกัน มีเวอร์ชันของตัวเองในแต่ละแพลตฟอร์ม",
      cardAndroidText: "Android 8 ขึ้นไป บน Google Play อัปเดตอัตโนมัติผ่านสโตร์",
      cardPcTitle: "Windows, Linux และ macOS",
      cardPcText: "Windows x64/ARM64, Linux x86_64 และ macOS Apple Silicon อินเทอร์เฟซยังเปิดในเบราว์เซอร์ได้ ทั้งบนเครื่องเองหรือในเครือข่ายท้องถิ่น",
      cardIosTitle: "iPhone และ iPad", cardIosText: "iOS 17 ขึ้นไป ลิงก์ติดตั้งจะแสดงที่นี่เมื่อเปิดการทดสอบ",
      cardVersion: "เวอร์ชัน {v}", cardTesting: "กำลังทดสอบ", cardMore: "ดูรายละเอียด",
      shotsTitle: "ภาพหน้าจอ", videosTitle: "วิดีโอ", newsTitle: "มีอะไรใหม่ในแต่ละเวอร์ชัน", blockAndroid: "Android", blockPc: "คอมพิวเตอร์ (Windows, Linux และ macOS)", navShots: "ภาพหน้าจอ", navNews: "มีอะไรใหม่",
      androidTitle: "PT2VHF APRS Client สำหรับ Android", pcTitle: "PT2VHF APRS Client สำหรับ Windows, Linux และ macOS"
    }
  };
  var LOCALES = { pt: "pt-BR", en: "en-US", es: "es-ES", fr: "fr-FR", de: "de-DE", it: "it-IT", zh: "zh-CN", pl: "pl-PL", ms: "ms-MY", hu: "hu-HU", tr: "tr-TR", cs: "cs-CZ", id: "id-ID", th: "th-TH" };
  var manifest = null;

  function lang() {
    var code = (document.documentElement.lang || "pt").toLowerCase().split("-")[0];
    return T[code] ? code : "pt";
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
  // Versão exibida de cada plataforma: Android pela loja (campo play do produto aprs-android, o mesmo que o update.php repassa), computador pelo produto aprs.
  function versionLine(d, code, version, date) {
    if (!version) return "";
    return esc(d.cardVersion.replace("{v}", version)) + (date ? " · " + esc(formatDate(date, code)) : "");
  }
  function renderCards(d, code) {
    var products = (manifest && manifest.products) || {};
    var android = products["aprs-android"] || {};
    var store = android.play || {};
    var pc = products.aprs || {};
    var a = document.querySelector('[data-hub-version="android"]');
    if (a) a.innerHTML = versionLine(d, code, store.version, store.date);
    var p = document.querySelector('[data-hub-version="pc"]');
    if (p) p.innerHTML = versionLine(d, code, pc.version, pc.date);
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
    renderCards(d, code);
  }

  // Endereços antigos: /aprs-android e /android chegam como /aprs?de=android, com o #fragmento original
  // preservado pelo navegador (o 301 não tem fragmento). Sem fragmento, vai para #android.
  (function legacyAndroidLink() {
    var params = new URLSearchParams(location.search);
    if (params.get("de") !== "android") return;
    var OLD = { video: "android-video", recursos: "aprs-android-recursos", downloads: "android", "aprs-android": "android", topo: "android" };
    var hash = decodeURIComponent(location.hash.slice(1));
    var target = OLD[hash] || hash || "android";
    if (window.history && history.replaceState) history.replaceState(null, "", "/aprs#" + target);
    else location.hash = target;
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
  watchSections();
  if (window.fetch) {
    fetch("/updates.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) { manifest = data; apply(); }).catch(function () {});
  }
  if (window.MutationObserver) {
    new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
})();
