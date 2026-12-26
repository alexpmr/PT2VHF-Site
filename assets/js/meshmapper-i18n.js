/* PT2VHF Mesh Mapper — traduções do aviso de migração em /meshmapper. O português fica no HTML (data-mm-i18n).
 * O main.js escolhe o idioma e muda <html lang>; aqui a página acompanha. */
(function () {
  'use strict';
  var T = {
    en: { title: 'PT2VHF Mesh Mapper — now in Mesh Analyzer for Android', home: 'Home',
      moved: 'This feature has moved to the new Mesh Analyzer client for Android.',
      map: 'The coverage map is now in the app. Readings already sent by Mesh Mapper are still on it.',
      cta: 'Go to the Mesh Analyzer page' },
    es: { title: 'PT2VHF Mesh Mapper — ahora en Mesh Analyzer para Android', home: 'Inicio',
      moved: 'Esta función se ha trasladado al nuevo cliente Android de Mesh Analyzer.',
      map: 'El mapa de cobertura ahora está en la app. Las mediciones ya enviadas por Mesh Mapper siguen en él.',
      cta: 'Ir a la página de Mesh Analyzer' },
    fr: { title: 'PT2VHF Mesh Mapper — désormais dans Mesh Analyzer pour Android', home: 'Accueil',
      moved: 'Cette fonctionnalité a été transférée vers le nouveau client Android de Mesh Analyzer.',
      map: 'La carte de couverture se trouve désormais dans l’application. Les mesures déjà envoyées par Mesh Mapper y figurent toujours.',
      cta: 'Aller à la page de Mesh Analyzer' },
    de: { title: 'PT2VHF Mesh Mapper — jetzt in Mesh Analyzer für Android', home: 'Startseite',
      moved: 'Diese Funktion ist in den neuen Android-Client von Mesh Analyzer umgezogen.',
      map: 'Die Abdeckungskarte befindet sich jetzt in der App. Bereits von Mesh Mapper gesendete Messungen sind weiterhin enthalten.',
      cta: 'Zur Seite von Mesh Analyzer' },
    it: { title: 'PT2VHF Mesh Mapper — ora in Mesh Analyzer per Android', home: 'Home',
      moved: 'Questa funzione è stata trasferita nel nuovo client Android di Mesh Analyzer.',
      map: 'La mappa di copertura ora si trova nell’app. Le misurazioni già inviate da Mesh Mapper sono ancora presenti.',
      cta: 'Vai alla pagina di Mesh Analyzer' },
    zh: { title: 'PT2VHF Mesh Mapper — 现已并入 Mesh Analyzer 安卓版', home: '首页',
      moved: '此功能已迁移到新的 Mesh Analyzer 安卓客户端。',
      map: '覆盖地图现在位于应用内。Mesh Mapper 已发送的测量数据仍保留在地图上。',
      cta: '前往 Mesh Analyzer 页面' },
    pl: { title: 'PT2VHF Mesh Mapper — teraz w Mesh Analyzer na Androida', home: 'Strona główna',
      moved: 'Ta funkcja została przeniesiona do nowego klienta Mesh Analyzer na Androida.',
      map: 'Mapa zasięgu jest teraz w aplikacji. Pomiary wysłane wcześniej przez Mesh Mapper nadal się na niej znajdują.',
      cta: 'Przejdź na stronę Mesh Analyzer' },
    ms: { title: 'PT2VHF Mesh Mapper — kini dalam Mesh Analyzer untuk Android', home: 'Laman utama',
      moved: 'Fungsi ini telah dipindahkan ke klien Android Mesh Analyzer yang baharu.',
      map: 'Peta liputan kini berada dalam aplikasi. Ukuran yang telah dihantar oleh Mesh Mapper masih ada pada peta.',
      cta: 'Pergi ke halaman Mesh Analyzer' },
    hu: { title: 'PT2VHF Mesh Mapper — mostantól a Mesh Analyzer Android-változatában', home: 'Kezdőlap',
      moved: 'Ez a funkció átkerült a Mesh Analyzer új androidos kliensébe.',
      map: 'A lefedettségi térkép mostantól az alkalmazásban található. A Mesh Mapper által már elküldött mérések továbbra is szerepelnek rajta.',
      cta: 'Ugrás a Mesh Analyzer oldalára' },
    tr: { title: 'PT2VHF Mesh Mapper — artık Android için Mesh Analyzer’da', home: 'Ana sayfa',
      moved: 'Bu özellik, Mesh Analyzer’ın yeni Android istemcisine taşındı.',
      map: 'Kapsama haritası artık uygulamada. Mesh Mapper’ın daha önce gönderdiği ölçümler haritada duruyor.',
      cta: 'Mesh Analyzer sayfasına git' },
    cs: { title: 'PT2VHF Mesh Mapper — nyní v Mesh Analyzer pro Android', home: 'Domů',
      moved: 'Tato funkce byla přesunuta do nového klienta Mesh Analyzer pro Android.',
      map: 'Mapa pokrytí je nyní v aplikaci. Měření, která už Mesh Mapper odeslal, na ní zůstávají.',
      cta: 'Přejít na stránku Mesh Analyzer' },
    id: { title: 'PT2VHF Mesh Mapper — kini di Mesh Analyzer untuk Android', home: 'Beranda',
      moved: 'Fitur ini telah dipindahkan ke klien Android Mesh Analyzer yang baru.',
      map: 'Peta cakupan kini ada di aplikasi. Pengukuran yang sudah dikirim oleh Mesh Mapper tetap ada di peta.',
      cta: 'Buka halaman Mesh Analyzer' },
    th: { title: 'PT2VHF Mesh Mapper — ย้ายไปอยู่ใน Mesh Analyzer สำหรับ Android แล้ว', home: 'หน้าแรก',
      moved: 'ฟังก์ชันนี้ย้ายไปอยู่ในไคลเอนต์ Android ตัวใหม่ของ Mesh Analyzer แล้ว',
      map: 'แผนที่ความครอบคลุมอยู่ในแอปแล้ว ข้อมูลการวัดที่ Mesh Mapper ส่งไว้แล้วยังคงอยู่บนแผนที่',
      cta: 'ไปที่หน้า Mesh Analyzer' }
  };
  var els = Array.prototype.slice.call(document.querySelectorAll('[data-mm-i18n]')), meta = document.querySelector('meta[name="description"]');
  T.pt = { title: document.title };
  els.forEach(function (el) { T.pt[el.getAttribute('data-mm-i18n')] = el.textContent; });

  function apply() {
    var t = T[String(document.documentElement.lang || 'pt').toLowerCase().split('-')[0]] || T.en;
    document.title = t.title; meta.content = t.moved;
    els.forEach(function (el) { el.textContent = t[el.getAttribute('data-mm-i18n')]; });
  }
  apply();
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
