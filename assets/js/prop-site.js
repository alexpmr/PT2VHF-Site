/* Localized release highlights sourced from the canonical project changelog. */
(function () {
  "use strict";
  var translations = {
    pt: {
      historyTitle: "Changelog — últimas 5 versões",
      historyIntro: "Evolução do Prop Tool com base no histórico oficial do projeto.",
      changelog: [
        { version:"0.2.23", title:"Aviso do site oficial", changes:[
          "Ao abrir, um aviso informa que downloads e atualizações vêm somente de www.pt2vhf.com.",
          "O aviso de versão nova aparece em seguida, depois que o aviso é fechado."
        ]},
        { version:"0.2.22", title:"OTA pelo site PT2VHF", changes:[
          "Atualizações passam a ser consultadas no domínio pt2vhf.com.",
          "Verificação de versão, tipo de instalador, tamanho e SHA-256; testes para a edição portátil e recuperação de falhas."
        ]},
        { version:"0.2.21", title:"Aviso de novas versões", changes:[
          "Aviso permite atualizar imediatamente ou adiar a mesma versão por 24 horas.",
          "Diálogo não se sobrepõe a outras janelas, com textos traduzidos."
        ]},
        { version:"0.2.20", title:"Destaque visual e manual", changes:[
          "Melhoria do destaque dourado das melhores bandas, pulsos suaves e empates visíveis.",
          "Ajustes de dados NOAA ausentes e capturas do manual ilustrado."
        ]},
        { version:"0.2.19", title:"Medições solares confiáveis", changes:[
          "Kp ausente não é convertido artificialmente em zero; medições reais de zero são preservadas.",
          "Testes de regressão e melhorias no manual."
        ]}
      ]
    },
    en: {
      historyTitle: "Changelog — last 5 versions",
      historyIntro: "Official project changes, based on the project changelog.",
      changelog: [
        {version:"0.2.23",title:"Official site notice",changes:["On startup, a notice says downloads and updates come only from www.pt2vhf.com.","The new version prompt follows right after the notice is closed."]},
        {version:"0.2.22",title:"OTA through the PT2VHF website",changes:["Update checks now use pt2vhf.com.","Strict version, package, size and SHA-256 checks; portable upgrade and rollback tests."]},
        {version:"0.2.21",title:"New update notification",changes:["Update immediately or postpone the same version for 24 hours.","Localized notifications never overlay another dialog."]},
        {version:"0.2.20",title:"Band highlights and documentation",changes:["Improved golden best-band highlight, gentle pulses and visible ties.","Missing NOAA fields and illustrated manual screenshots corrected."]},
        {version:"0.2.19",title:"Reliable solar measurements",changes:["Missing Kp readings are no longer incorrectly treated as zero.","Regression coverage and illustrated manual improvements."]}
      ]
    },
    es: {
      historyTitle:"Historial de cambios — últimas 5 versiones",
      historyIntro:"Novedades confirmadas en el historial oficial del proyecto.",
      changelog:[
        {version:"0.2.23",title:"Aviso del sitio oficial",changes:["Al abrir, un aviso informa que descargas y actualizaciones vienen solo de www.pt2vhf.com.","El aviso de nueva versión aparece a continuación, al cerrar el aviso."]},
        {version:"0.2.22",title:"Actualizaciones OTA desde el sitio",changes:["La consulta de versiones utiliza pt2vhf.com.","Validación de versión, paquete, tamaño y SHA-256; pruebas de actualización portátil y recuperación."]},
        {version:"0.2.21",title:"Avisos de actualización",changes:["Actualizar ahora o posponer la versión durante 24 horas.","Avisos traducidos sin superponerse a otros diálogos."]},
        {version:"0.2.20",title:"Bandas y manual",changes:["Mejor destacado dorado de las bandas líderes, pulsos y empates.","Correcciones de datos NOAA ausentes y capturas del manual."]},
        {version:"0.2.19",title:"Datos solares fiables",changes:["Los valores Kp ausentes ya no se convierten artificialmente en cero.","Pruebas de regresión y manual mejorado."]}
      ]
    },
    fr: {
      historyTitle:"Journal des modifications — 5 dernières versions",
      historyIntro:"Nouveautés vérifiées dans l’historique officiel du projet.",
      changelog:[
        {version:"0.2.23",title:"Avis du site officiel",changes:["Au démarrage, un avis indique que téléchargements et mises à jour viennent uniquement de www.pt2vhf.com.","L’avis de nouvelle version suit dès la fermeture de l’avis."]},
        {version:"0.2.22",title:"Mise à jour OTA depuis le site",changes:["La recherche de versions utilise pt2vhf.com.","Contrôles de version, format, taille et SHA-256 ; tests du mode portable et de restauration."]},
        {version:"0.2.21",title:"Notification des mises à jour",changes:["Installer immédiatement ou reporter la même version de 24 heures.","Messages traduits, sans recouvrir une autre boîte de dialogue."]},
        {version:"0.2.20",title:"Bandes et documentation",changes:["Meilleur surlignage doré des bandes, impulsions et égalités.","Corrections des champs NOAA manquants et des captures du manuel."]},
        {version:"0.2.19",title:"Mesures solaires fiables",changes:["Une valeur Kp absente n’est plus remplacée artificiellement par zéro.","Tests de régression et manuel amélioré."]}
      ]
    },
    de: {
      historyTitle:"Änderungsprotokoll — letzte 5 Versionen",
      historyIntro:"Bestätigte Neuerungen aus dem offiziellen Projekt-Changelog.",
      changelog:[
        {version:"0.2.23",title:"Hinweis auf die offizielle Website",changes:["Beim Start weist ein Hinweis darauf hin, dass Downloads und Updates nur von www.pt2vhf.com kommen.","Der Hinweis auf eine neue Version folgt direkt nach dem Schließen."]},
        {version:"0.2.22",title:"OTA über die PT2VHF-Website",changes:["Die Update-Prüfung nutzt pt2vhf.com.","Prüfung von Version, Pakettyp, Größe und SHA-256 sowie Portable- und Rollback-Tests."]},
        {version:"0.2.21",title:"Update-Benachrichtigung",changes:["Sofort aktualisieren oder dieselbe Version 24 Stunden verschieben.","Übersetzte Hinweise verdecken keine anderen Dialoge."]},
        {version:"0.2.20",title:"Bänder und Handbuch",changes:["Verbesserte goldene Markierung der besten Bänder, sanfte Impulse und Gleichstände.","Korrekturen fehlender NOAA-Werte und der Handbuch-Abbildungen."]},
        {version:"0.2.19",title:"Zuverlässige Solardaten",changes:["Fehlende Kp-Werte werden nicht mehr künstlich als Null angezeigt.","Regressionstests und aktualisiertes Handbuch."]}
      ]
    },
    it: {
      historyTitle:"Registro modifiche — ultime 5 versioni",
      historyIntro:"Novità confermate dal changelog ufficiale del progetto.",
      changelog:[
        {version:"0.2.23",title:"Avviso del sito ufficiale",changes:["All’avvio, un avviso indica che download e aggiornamenti arrivano solo da www.pt2vhf.com.","L’avviso di nuova versione segue subito dopo la chiusura."]},
        {version:"0.2.22",title:"OTA dal sito PT2VHF",changes:["Il controllo aggiornamenti usa pt2vhf.com.","Verifica versione, pacchetto, dimensione e SHA-256; test portatile e ripristino."]},
        {version:"0.2.21",title:"Avviso di aggiornamento",changes:["Aggiornamento immediato oppure rinvio della stessa versione di 24 ore.","Messaggi tradotti senza sovrapposizioni ad altre finestre."]},
        {version:"0.2.20",title:"Bande e manuale",changes:["Migliorata l'evidenziazione dorata delle bande migliori e dei pareggi.","Corretti i campi NOAA mancanti e le schermate del manuale."]},
        {version:"0.2.19",title:"Misurazioni solari affidabili",changes:["I dati Kp mancanti non vengono più convertiti artificialmente in zero.","Test di regressione e aggiornamenti del manuale."]}
      ]
    },
    zh: {
      historyTitle:"更新日志 — 最近 5 个版本",
      historyIntro:"根据项目官方更新日志整理的功能改进。",
      changelog:[
        {version:"0.2.23",title:"官方网站提示",changes:["启动时提示：下载和更新仅来自 www.pt2vhf.com。","关闭提示后，随即显示新版本通知。"]},
        {version:"0.2.22",title:"通过 PT2VHF 官网 OTA 更新",changes:["更新检查改用 pt2vhf.com。","严格验证版本、安装包类型、文件大小和 SHA-256，并测试便携版升级与回退。"]},
        {version:"0.2.21",title:"新版本通知",changes:["可以立即更新，也可以将同一版本推迟 24 小时。","多语言通知不会覆盖其他对话框。"]},
        {version:"0.2.20",title:"频段突出显示和手册",changes:["优化最佳频段金色高亮、柔和提示和并列结果。","修正 NOAA 缺失字段和图文手册截图。"]},
        {version:"0.2.19",title:"可靠的太阳活动数据",changes:["缺失的 Kp 数值不再被误当作零。","添加回归测试并更新手册。"]}
      ]
    },
    ja: {
      historyTitle: "変更履歴 — 最新5バージョン",
      historyIntro: "プロジェクトの変更履歴に基づく公式の変更点。",
      changelog: [
        {version:"0.2.23",title:"公式サイトのお知らせ",changes:["起動時に、ダウンロードと更新はwww.pt2vhf.comからのみ提供されることをお知らせします。","お知らせを閉じるとすぐに、新バージョンの案内が表示されます。"]},
        {version:"0.2.22",title:"PT2VHFサイト経由のOTA",changes:["更新確認でpt2vhf.comを使用するようになりました。","バージョン、パッケージ、サイズ、SHA-256の厳格なチェック。ポータブル版のアップグレードとロールバックのテスト。"]},
        {version:"0.2.21",title:"新しい更新通知",changes:["すぐに更新するか、同じバージョンを24時間延期できます。","ローカライズされた通知が他のダイアログに重なることはありません。"]},
        {version:"0.2.20",title:"バンドのハイライトとドキュメント",changes:["最適バンドの金色ハイライトを改善し、穏やかなパルス表示と、同率の明示に対応。","欠けていたNOAAの項目と、図解マニュアルのスクリーンショットを修正。"]},
        {version:"0.2.19",title:"信頼できる太陽観測値",changes:["Kpの値が欠けている場合に、誤ってゼロとして扱われなくなりました。","回帰テストの追加と図解マニュアルの改善。"]}
      ]
    },
    pl: {
      historyTitle: "Historia zmian — ostatnie 5 wersji",
      historyIntro: "Oficjalne zmiany projektu na podstawie jego historii zmian.",
      changelog: [
        {version:"0.2.23",title:"Komunikat o oficjalnej stronie",changes:["Przy uruchomieniu komunikat informuje, że pobieranie i aktualizacje są dostępne wyłącznie z www.pt2vhf.com.","Komunikat o nowej wersji pojawia się zaraz po zamknięciu tego powiadomienia."]},
        {version:"0.2.22",title:"OTA przez stronę PT2VHF",changes:["Sprawdzanie aktualizacji korzysta teraz z pt2vhf.com.","Ścisła weryfikacja wersji, pakietu, rozmiaru i SHA-256; testy aktualizacji wersji przenośnej i przywracania poprzedniej."]},
        {version:"0.2.21",title:"Nowe powiadomienie o aktualizacji",changes:["Zaktualizuj od razu lub odłóż tę samą wersję na 24 godziny.","Zlokalizowane powiadomienia nigdy nie zasłaniają innego okna dialogowego."]},
        {version:"0.2.20",title:"Wyróżnienia pasm i dokumentacja",changes:["Ulepszone złote wyróżnienie najlepszego pasma, delikatne pulsowanie i widoczne remisy.","Poprawiono brakujące pola NOAA i zrzuty ekranu w ilustrowanej instrukcji."]},
        {version:"0.2.19",title:"Wiarygodne pomiary słoneczne",changes:["Brakujące odczyty Kp nie są już błędnie traktowane jako zero.","Testy regresji i ulepszenia ilustrowanej instrukcji."]}
      ]
    },
    ms: {
      historyTitle: "Log perubahan — 5 versi terakhir",
      historyIntro: "Perubahan rasmi projek, berdasarkan log perubahan projek.",
      changelog: [
        {version:"0.2.23",title:"Notis laman web rasmi",changes:["Semasa permulaan, notis menyatakan bahawa muat turun dan kemas kini hanya datang dari www.pt2vhf.com.","Gesaan versi baharu muncul sejurus selepas notis ditutup."]},
        {version:"0.2.22",title:"OTA melalui laman web PT2VHF",changes:["Semakan kemas kini kini menggunakan pt2vhf.com.","Semakan ketat versi, pakej, saiz dan SHA-256; ujian naik taraf dan pengembalian versi mudah alih."]},
        {version:"0.2.21",title:"Pemberitahuan kemas kini baharu",changes:["Kemas kini serta-merta atau tangguhkan versi yang sama selama 24 jam.","Pemberitahuan setempat tidak pernah menindih dialog lain."]},
        {version:"0.2.20",title:"Sorotan jalur dan dokumentasi",changes:["Sorotan keemasan jalur terbaik dipertingkat, denyutan lembut dan keputusan seri yang kelihatan.","Medan NOAA yang hilang dan tangkapan skrin manual bergambar telah dibetulkan."]},
        {version:"0.2.19",title:"Ukuran suria yang boleh dipercayai",changes:["Bacaan Kp yang hilang tidak lagi dianggap sifar secara salah.","Liputan regresi dan penambahbaikan manual bergambar."]}
      ]
    },
    hu: {
      historyTitle: "Változásnapló – az utolsó 5 verzió",
      historyIntro: "A projekt hivatalos változásai a projekt változásnaplója alapján.",
      changelog: [
        {version:"0.2.23",title:"Értesítés a hivatalos weboldalról",changes:["Indításkor egy értesítés jelzi, hogy letöltések és frissítések kizárólag a www.pt2vhf.com oldalról érkeznek.","Az új verzió felkínálása közvetlenül az értesítés bezárása után következik."]},
        {version:"0.2.22",title:"OTA a PT2VHF weboldalán keresztül",changes:["A frissítésellenőrzés mostantól a pt2vhf.com oldalt használja.","Szigorú verzió-, csomag-, méret- és SHA-256-ellenőrzés; hordozható frissítési és visszaállítási tesztek."]},
        {version:"0.2.21",title:"Új frissítési értesítés",changes:["Frissíts azonnal, vagy halaszd el ugyanazt a verziót 24 órára.","A honosított értesítések soha nem takarnak el másik párbeszédablakot."]},
        {version:"0.2.20",title:"Sávkiemelések és dokumentáció",changes:["Továbbfejlesztett arany kiemelés a legjobb sávnál, finom pulzálás és látható holtversenyek.","Javítottuk a hiányzó NOAA-mezőket és az illusztrált kézikönyv képernyőképeit."]},
        {version:"0.2.19",title:"Megbízható napfizikai mérések",changes:["A hiányzó Kp-értékeket a program már nem kezeli tévesen nullaként.","Regressziós tesztlefedettség és az illusztrált kézikönyv fejlesztései."]}
      ]
    },
    tr: {
      historyTitle: "Değişiklik günlüğü — son 5 sürüm",
      historyIntro: "Proje değişiklik günlüğüne dayalı resmî proje değişiklikleri.",
      changelog: [
        {version:"0.2.23",title:"Resmî site bildirimi",changes:["Başlangıçta, indirmelerin ve güncellemelerin yalnızca www.pt2vhf.com'dan geldiğini belirten bir bildirim.","Yeni sürüm bildirimi, bildirim kapatıldıktan hemen sonra gelir."]},
        {version:"0.2.22",title:"PT2VHF sitesi üzerinden OTA",changes:["Güncelleme kontrolleri artık pt2vhf.com'u kullanıyor.","Sıkı sürüm, paket, boyut ve SHA-256 kontrolleri; taşınabilir yükseltme ve geri alma testleri."]},
        {version:"0.2.21",title:"Yeni güncelleme bildirimi",changes:["Hemen güncelleyin veya aynı sürümü 24 saat erteleyin.","Yerelleştirilmiş bildirimler asla başka bir iletişim kutusunun üzerine binmez."]},
        {version:"0.2.20",title:"Bant vurguları ve belgeler",changes:["Geliştirilmiş altın renkli en iyi bant vurgusu, yumuşak darbeler ve görünür eşitlikler.","Eksik NOAA alanları ve resimli kılavuz ekran görüntüleri düzeltildi."]},
        {version:"0.2.19",title:"Güvenilir güneş ölçümleri",changes:["Eksik Kp değerleri artık yanlışlıkla sıfır olarak değerlendirilmiyor.","Regresyon testi kapsamı ve resimli kılavuz iyileştirmeleri."]}
      ]
    },
    cs: {
      historyTitle: "Historie změn — posledních 5 verzí",
      historyIntro: "Oficiální změny projektu podle jeho historie změn.",
      changelog: [
        {version:"0.2.23",title:"Upozornění na oficiální web",changes:["Při spuštění upozornění sděluje, že stažení a aktualizace pocházejí pouze z www.pt2vhf.com.","Výzva k nové verzi následuje hned po zavření upozornění."]},
        {version:"0.2.22",title:"OTA přes web PT2VHF",changes:["Kontroly aktualizací nyní používají pt2vhf.com.","Přísné kontroly verze, balíčku, velikosti a SHA-256; testy aktualizace a návratu přenosné verze."]},
        {version:"0.2.21",title:"Nové oznámení o aktualizaci",changes:["Aktualizujte ihned, nebo stejnou verzi odložte o 24 hodin.","Lokalizovaná oznámení nikdy nepřekrývají jiný dialog."]},
        {version:"0.2.20",title:"Zvýraznění pásem a dokumentace",changes:["Vylepšené zlaté zvýraznění nejlepšího pásma, jemné pulzování a viditelné shody.","Opraveny chybějící údaje NOAA a snímky v ilustrovaném manuálu."]},
        {version:"0.2.19",title:"Spolehlivá sluneční měření",changes:["Chybějící hodnoty Kp už nejsou chybně považovány za nulu.","Regresní testy a vylepšení ilustrovaného manuálu."]}
      ]
    },
    id: {
      historyTitle: "Catatan perubahan — 5 versi terakhir",
      historyIntro: "Perubahan resmi proyek, berdasarkan catatan perubahan proyek.",
      changelog: [
        {version:"0.2.23",title:"Pemberitahuan situs resmi",changes:["Saat dimulai, sebuah pemberitahuan menyatakan bahwa unduhan dan pembaruan hanya berasal dari www.pt2vhf.com.","Pemberitahuan versi baru muncul tepat setelah pemberitahuan tersebut ditutup."]},
        {version:"0.2.22",title:"OTA melalui situs web PT2VHF",changes:["Pemeriksaan pembaruan kini menggunakan pt2vhf.com.","Pemeriksaan versi, paket, ukuran, dan SHA-256 yang ketat; uji pemutakhiran portabel dan rollback."]},
        {version:"0.2.21",title:"Notifikasi pembaruan baru",changes:["Perbarui segera atau tunda versi yang sama selama 24 jam.","Notifikasi yang dilokalkan tidak pernah menutupi dialog lain."]},
        {version:"0.2.20",title:"Sorotan band dan dokumentasi",changes:["Sorotan emas untuk band terbaik ditingkatkan, denyut yang halus, dan hasil imbang yang terlihat.","Kolom NOAA yang hilang dan tangkapan layar manual bergambar diperbaiki."]},
        {version:"0.2.19",title:"Pengukuran matahari yang andal",changes:["Pembacaan Kp yang hilang tidak lagi keliru dianggap nol.","Cakupan uji regresi dan penyempurnaan manual bergambar."]}
      ]
    },
    th: {
      historyTitle: "บันทึกการเปลี่ยนแปลง — 5 เวอร์ชันล่าสุด",
      historyIntro: "การเปลี่ยนแปลงอย่างเป็นทางการของโปรเจกต์ ตามบันทึกการเปลี่ยนแปลงของโปรเจกต์",
      changelog: [
        {version:"0.2.23",title:"ประกาศเว็บไซต์ทางการ",changes:["เมื่อเริ่มโปรแกรม จะมีข้อความแจ้งว่าการดาวน์โหลดและการอัปเดตมาจาก www.pt2vhf.com เท่านั้น","หน้าต่างแจ้งเวอร์ชันใหม่จะแสดงต่อทันทีหลังปิดข้อความแจ้ง"]},
        {version:"0.2.22",title:"OTA ผ่านเว็บไซต์ PT2VHF",changes:["การตรวจสอบอัปเดตใช้ pt2vhf.com แล้ว","ตรวจสอบเวอร์ชัน แพ็กเกจ ขนาด และ SHA-256 อย่างเข้มงวด ทดสอบการอัปเกรดรุ่นพกพาและการย้อนกลับ"]},
        {version:"0.2.21",title:"การแจ้งเตือนอัปเดตใหม่",changes:["อัปเดตทันทีหรือเลื่อนเวอร์ชันเดิมออกไป 24 ชั่วโมง","การแจ้งเตือนตามภาษาท้องถิ่นจะไม่ซ้อนทับหน้าต่างอื่นอีก"]},
        {version:"0.2.20",title:"การไฮไลต์แบนด์และเอกสาร",changes:["ปรับปรุงการไฮไลต์แบนด์ที่ดีที่สุดสีทอง การกะพริบที่นุ่มนวล และแสดงกรณีคะแนนเท่ากันให้เห็น","แก้ไขช่องข้อมูล NOAA ที่ขาดหายและภาพหน้าจอในคู่มือภาพประกอบ"]},
        {version:"0.2.19",title:"การวัดค่าดวงอาทิตย์ที่เชื่อถือได้",changes:["ค่า Kp ที่ขาดหายจะไม่ถูกถือเป็นศูนย์อย่างผิดพลาดอีกต่อไป","การทดสอบถดถอยและการปรับปรุงคู่มือภาพประกอบ"]}
      ]
    }
  };
  window.PT2VHF_PROP_SITE = translations;
})();
