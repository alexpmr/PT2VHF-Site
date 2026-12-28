/* PT2VHF Mesh Mapper — traduções da página /meshmapper. O português fica no HTML (data-mm-i18n) e em PT, abaixo, para
 * os textos que só o meshmapper.js usa. O main.js escolhe o idioma e muda <html lang>; aqui a página acompanha.
 * MESHMAPPER_T(chave) devolve o texto no idioma atual; o evento "meshmapper-lang" avisa que ele mudou. */
(function () {
  'use strict';
  var PT = {
    fit: 'Enquadrar cobertura',
    empty: 'Ainda não há medições. O mapa começa a ser preenchido quando os testadores usarem o app.',
    fpAll: 'Todas', fpCustom: 'Personalizada', fpOther: 'Outra',
    heat1: 'Cobertura pouco confirmada', heat2: 'Cobertura confirmada algumas vezes', heat3: 'Cobertura confirmada muitas vezes', heat4: 'Cobertura muito confirmada',
    emptyPeriod: 'Nenhuma cobertura registrada neste período.',
    dataError: 'Não deu para carregar a cobertura agora. Tente de novo em instantes.',
    mapError: 'Não deu para carregar o mapa.',
    tooMany: 'Há áreas demais nesta tela. Aproxime o mapa para ver todas.',
    popSnr: 'SNR médio', popRssi: 'RSSI médio', popNoise: 'Ruído estimado', nLow: 'baixo', nMid: 'moderado', nHigh: 'alto'
  };
  var T = {
    en: {
      moved: 'This feature has moved to the new Mesh Analyzer client for Android.', cta: 'Go to the Mesh Analyzer page',
      title: 'PT2VHF Mesh Mapper — shared LoRa coverage map',
      home: 'Home',
      fit: 'Fit all coverage',
      mapTitle: 'Coverage map', mapIntro: 'Where users of the app heard the Meshtastic network. Tap a colored area to see the signal.',
      people: 'contributors who have sent readings', cells: 'areas with coverage', samples: 'receptions recorded', last: 'latest reception', weak: 'Least confirmed', strong: 'Most confirmed',
      blank: 'Red shows where coverage was confirmed more times and with a better signal. An area with no color means nobody has recorded the network there, not that there is no coverage.',
      mapPrivacy: 'The map keeps only totals for areas of about 110 meters and for each day. The site does not store your route, exact position, node or message contents, and shows the data without saying who sent it.',
      tm: 'Meshtastic® is a registered trademark of Meshtastic LLC. This app is not affiliated with or endorsed by the Meshtastic project.',
      empty: 'No readings yet. The map will start to fill when testers use the app.', dataError: 'Coverage could not be loaded right now. Try again shortly.', mapError: 'The map could not be loaded.', tooMany: 'Too many areas on this screen. Zoom in to see them all.',
      popSnr: 'Average SNR', popRssi: 'Average RSSI',
      period: 'Period', pAll: 'All time', pToday: 'Today', p7: 'Last 7 days', p30: 'Last 30 days', pDates: 'Choose dates', pFrom: 'From', pTo: 'To', emptyPeriod: 'No coverage recorded in this period.',
      fPreset: 'Radio preset', fpAll: 'All', fpCustom: 'Custom', fpOther: 'Other', fSignal: 'Signal', fsAll: 'Direct and repeated', fsDirect: 'Direct only', fsRepeated: 'Repeated only', back: 'The network heard the radio too', heat1: 'Coverage confirmed few times', heat2: 'Coverage confirmed some times', heat3: 'Coverage confirmed many times', heat4: 'Coverage highly confirmed',
      color: 'Map color', colorSignal: 'Confirmed coverage', colorNoise: 'Background noise (estimate)', nLow: 'low', nMid: 'moderate', nHigh: 'high', popNoise: 'Estimated noise', noiseNote: 'Estimated from the RSSI and SNR of the packets heard, not measured by the radio itself. With less noise, the radio hears farther. Areas with no estimate have no color.'
    },
    es: {
      moved: 'Esta función se ha trasladado al nuevo cliente Android de Mesh Analyzer.', cta: 'Ir a la página de Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — mapa colaborativo de cobertura LoRa',
      home: 'Inicio',
      fit: 'Encuadrar la cobertura',
      mapTitle: 'Mapa de cobertura', mapIntro: 'Dónde los usuarios de la app recibieron la red Meshtastic. Toca una mancha para ver la señal.',
      people: 'colaboradores que ya enviaron mediciones', cells: 'áreas con cobertura', samples: 'recepciones registradas', last: 'última recepción', weak: 'Menos confirmada', strong: 'Más confirmada',
      blank: 'El rojo muestra dónde se confirmó la cobertura más veces y con mejor señal. Un área sin color significa que nadie registró la red allí, no que falte cobertura.',
      mapPrivacy: 'El mapa guarda solo totales por áreas de unos 110 metros y por día. El sitio no guarda tu recorrido, la posición exacta, tu nodo ni el contenido de los mensajes, y muestra los datos sin decir quién los envió.',
      tm: 'Meshtastic® es una marca registrada de Meshtastic LLC. Esta app no está afiliada al proyecto Meshtastic ni cuenta con su respaldo.',
      empty: 'Todavía no hay mediciones. El mapa empezará a llenarse cuando los testers usen la app.', dataError: 'No se pudo cargar la cobertura ahora. Inténtalo de nuevo en unos instantes.', mapError: 'No se pudo cargar el mapa.', tooMany: 'Hay demasiadas áreas en esta pantalla. Acerca el mapa para verlas todas.',
      popSnr: 'SNR medio', popRssi: 'RSSI medio',
      period: 'Período', pAll: 'Todo el período', pToday: 'Hoy', p7: 'Últimos 7 días', p30: 'Últimos 30 días', pDates: 'Elegir fechas', pFrom: 'Desde', pTo: 'Hasta', emptyPeriod: 'No hay cobertura registrada en este período.',
      fPreset: 'Configuración de la radio', fpAll: 'Todas', fpCustom: 'Personalizada', fpOther: 'Otra', fSignal: 'Señal', fsAll: 'Directa y repetida', fsDirect: 'Solo directa', fsRepeated: 'Solo repetida', back: 'La red también oyó a la radio', heat1: 'Cobertura poco confirmada', heat2: 'Cobertura algo confirmada', heat3: 'Cobertura bastante confirmada', heat4: 'Cobertura muy confirmada',
      color: 'Color del mapa', colorSignal: 'Cobertura confirmada', colorNoise: 'Ruido de fondo (estimación)', nLow: 'bajo', nMid: 'moderado', nHigh: 'alto', popNoise: 'Ruido estimado', noiseNote: 'Estimación a partir del RSSI y el SNR de los paquetes recibidos, no una medición de la propia radio. Con menos ruido, la radio recibe desde más lejos. Las áreas sin estimación quedan sin color.'
    },
    fr: {
      moved: 'Cette fonctionnalité a été transférée vers le nouveau client Android de Mesh Analyzer.', cta: 'Aller à la page de Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — carte collaborative de couverture LoRa',
      home: 'Accueil',
      fit: 'Cadrer la couverture',
      mapTitle: 'Carte de couverture', mapIntro: 'Où les utilisateurs de l’application ont reçu le réseau Meshtastic. Touchez une zone colorée pour voir le signal.',
      people: 'contributeurs ayant envoyé des mesures', cells: 'zones couvertes', samples: 'réceptions enregistrées', last: 'dernière réception', weak: 'Moins confirmée', strong: 'Plus confirmée',
      blank: 'Le rouge montre où la couverture a été confirmée plus souvent et avec un meilleur signal. Une zone sans couleur signifie que personne n’y a enregistré le réseau, et non que la couverture manque.',
      mapPrivacy: 'La carte ne conserve que des totaux par zone d’environ 110 mètres et par jour. Le site ne garde ni votre trajet, ni la position exacte, ni votre nœud, ni le contenu des messages, et affiche les données sans dire qui les a envoyées.',
      tm: 'Meshtastic® est une marque déposée de Meshtastic LLC. Cette application n’est ni affiliée au projet Meshtastic ni approuvée par lui.',
      empty: 'Aucune mesure pour l’instant. La carte se remplira quand les testeurs utiliseront l’application.', dataError: 'Impossible de charger la couverture pour le moment. Réessayez dans un instant.', mapError: 'Impossible de charger la carte.', tooMany: 'Trop de zones sur cet écran. Zoomez pour toutes les voir.',
      popSnr: 'SNR moyen', popRssi: 'RSSI moyen',
      period: 'Période', pAll: 'Toute la période', pToday: 'Aujourd’hui', p7: '7 derniers jours', p30: '30 derniers jours', pDates: 'Choisir les dates', pFrom: 'Du', pTo: 'Au', emptyPeriod: 'Aucune couverture enregistrée sur cette période.',
      fPreset: 'Réglage de la radio', fpAll: 'Tous', fpCustom: 'Personnalisé', fpOther: 'Autre', fSignal: 'Signal', fsAll: 'Direct et répété', fsDirect: 'Direct seulement', fsRepeated: 'Répété seulement', back: 'Le réseau a aussi entendu la radio', heat1: 'Couverture peu confirmée', heat2: 'Couverture assez confirmée', heat3: 'Couverture bien confirmée', heat4: 'Couverture très confirmée',
      color: 'Couleur de la carte', colorSignal: 'Couverture confirmée', colorNoise: 'Bruit de fond (estimation)', nLow: 'faible', nMid: 'modéré', nHigh: 'élevé', popNoise: 'Bruit estimé', noiseNote: 'Estimation tirée du RSSI et du SNR des paquets reçus, et non une mesure de la radio elle-même. Avec moins de bruit, la radio entend plus loin. Les zones sans estimation restent sans couleur.'
    },
    de: {
      moved: 'Diese Funktion ist in den neuen Android-Client von Mesh Analyzer umgezogen.', cta: 'Zur Seite von Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — gemeinsame LoRa-Abdeckungskarte',
      home: 'Startseite',
      fit: 'Gesamte Abdeckung zeigen',
      mapTitle: 'Abdeckungskarte', mapIntro: 'Wo Nutzer der App das Meshtastic-Netz empfangen haben. Tippe auf eine farbige Fläche, um das Signal zu sehen.',
      people: 'Mitwirkende, die Messungen gesendet haben', cells: 'Gebiete mit Abdeckung', samples: 'aufgezeichnete Empfänge', last: 'letzter Empfang', weak: 'Seltener bestätigt', strong: 'Öfter bestätigt',
      blank: 'Rot zeigt, wo die Abdeckung öfter und mit besserem Signal bestätigt wurde. Ein Gebiet ohne Farbe bedeutet, dass dort niemand das Netz aufgezeichnet hat, nicht dass die Abdeckung fehlt.',
      mapPrivacy: 'Die Karte speichert nur Summen für Gebiete von etwa 110 Metern und pro Tag. Die Website speichert weder deine Route noch die genaue Position, deinen Knoten oder Nachrichteninhalte und zeigt die Daten, ohne den Absender zu nennen.',
      tm: 'Meshtastic® ist eine eingetragene Marke der Meshtastic LLC. Diese App ist weder mit dem Meshtastic-Projekt verbunden noch von ihm empfohlen.',
      empty: 'Noch keine Messungen. Die Karte füllt sich, sobald Tester die App nutzen.', dataError: 'Die Abdeckung konnte gerade nicht geladen werden. Versuche es gleich noch einmal.', mapError: 'Die Karte konnte nicht geladen werden.', tooMany: 'Zu viele Gebiete in dieser Ansicht. Zoome hinein, um alle zu sehen.',
      popSnr: 'Mittleres SNR', popRssi: 'Mittlerer RSSI',
      period: 'Zeitraum', pAll: 'Gesamter Zeitraum', pToday: 'Heute', p7: 'Letzte 7 Tage', p30: 'Letzte 30 Tage', pDates: 'Daten wählen', pFrom: 'Von', pTo: 'Bis', emptyPeriod: 'Keine Abdeckung in diesem Zeitraum.',
      fPreset: 'Funkeinstellung', fpAll: 'Alle', fpCustom: 'Benutzerdefiniert', fpOther: 'Andere', fSignal: 'Signal', fsAll: 'Direkt und weitergeleitet', fsDirect: 'Nur direkt', fsRepeated: 'Nur weitergeleitet', back: 'Das Netz hat auch das Funkgerät gehört', heat1: 'Abdeckung selten bestätigt', heat2: 'Abdeckung mehrmals bestätigt', heat3: 'Abdeckung oft bestätigt', heat4: 'Abdeckung sehr oft bestätigt',
      color: 'Kartenfarbe', colorSignal: 'Bestätigte Abdeckung', colorNoise: 'Grundrauschen (Schätzung)', nLow: 'niedrig', nMid: 'mäßig', nHigh: 'hoch', popNoise: 'Geschätztes Rauschen', noiseNote: 'Aus RSSI und SNR der empfangenen Pakete geschätzt, nicht vom Funkgerät selbst gemessen. Bei weniger Rauschen hört das Funkgerät weiter. Gebiete ohne Schätzung bleiben ohne Farbe.'
    },
    it: {
      moved: 'Questa funzione è stata trasferita nel nuovo client Android di Mesh Analyzer.', cta: 'Vai alla pagina di Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — mappa collaborativa della copertura LoRa',
      home: 'Home',
      fit: 'Inquadra la copertura',
      mapTitle: 'Mappa della copertura', mapIntro: 'Dove gli utenti dell’app hanno ricevuto la rete Meshtastic. Tocca una zona colorata per vedere il segnale.',
      people: 'collaboratori che hanno inviato misurazioni', cells: 'aree con copertura', samples: 'ricezioni registrate', last: 'ultima ricezione', weak: 'Meno confermata', strong: 'Più confermata',
      blank: 'Il rosso mostra dove la copertura è stata confermata più volte e con un segnale migliore. Un’area senza colore significa che nessuno ha registrato la rete lì, non che manchi la copertura.',
      mapPrivacy: 'La mappa conserva solo totali per aree di circa 110 metri e per giorno. Il sito non salva il tuo percorso, la posizione esatta, il tuo nodo né il contenuto dei messaggi, e mostra i dati senza dire chi li ha inviati.',
      tm: 'Meshtastic® è un marchio registrato di Meshtastic LLC. Questa app non è affiliata al progetto Meshtastic né da esso approvata.',
      empty: 'Non ci sono ancora misure. La mappa inizierà a riempirsi quando i tester useranno l’app.', dataError: 'Impossibile caricare la copertura adesso. Riprova tra poco.', mapError: 'Impossibile caricare la mappa.', tooMany: 'Troppe aree in questa schermata. Ingrandisci la mappa per vederle tutte.',
      popSnr: 'SNR medio', popRssi: 'RSSI medio',
      period: 'Periodo', pAll: 'Tutto il periodo', pToday: 'Oggi', p7: 'Ultimi 7 giorni', p30: 'Ultimi 30 giorni', pDates: 'Scegli le date', pFrom: 'Dal', pTo: 'Al', emptyPeriod: 'Nessuna copertura registrata in questo periodo.',
      fPreset: 'Impostazione della radio', fpAll: 'Tutte', fpCustom: 'Personalizzata', fpOther: 'Altra', fSignal: 'Segnale', fsAll: 'Diretto e ripetuto', fsDirect: 'Solo diretto', fsRepeated: 'Solo ripetuto', back: 'Anche la rete ha sentito la radio', heat1: 'Copertura poco confermata', heat2: 'Copertura abbastanza confermata', heat3: 'Copertura ben confermata', heat4: 'Copertura molto confermata',
      color: 'Colore della mappa', colorSignal: 'Copertura confermata', colorNoise: 'Rumore di fondo (stima)', nLow: 'basso', nMid: 'moderato', nHigh: 'alto', popNoise: 'Rumore stimato', noiseNote: 'Stima ricavata da RSSI e SNR dei pacchetti ricevuti, non una misura della radio stessa. Con meno rumore, la radio riceve da più lontano. Le aree senza stima restano senza colore.'
    },
    zh: {
      moved: '此功能已迁移到新的 Mesh Analyzer 安卓客户端。', cta: '前往 Mesh Analyzer 页面',
      title: 'PT2VHF Mesh Mapper — 共享 LoRa 覆盖地图',
      home: '首页',
      fit: '显示全部覆盖',
      mapTitle: '覆盖地图', mapIntro: '应用用户收到 Meshtastic 网络的地点。点按彩色区域可查看信号。',
      people: '已提交测量数据的贡献者', cells: '有覆盖的区域', samples: '已记录的接收次数', last: '最近一次接收', weak: '确认较少', strong: '确认较多',
      blank: '红色表示覆盖被确认的次数更多、信号更好。没有颜色的区域表示还没有人在那里记录到网络，并不表示没有覆盖。',
      mapPrivacy: '地图只保存约 110 米区域的每日汇总数据。网站不保存您的路线、精确位置、节点或消息内容，显示数据时也不会说明是谁发送的。',
      tm: 'Meshtastic® 是 Meshtastic LLC 的注册商标。本应用与 Meshtastic 项目没有关联，也未获其认可。',
      empty: '还没有测量数据。测试者开始使用应用后，地图会逐渐填充。', dataError: '暂时无法加载覆盖数据，请稍后再试。', mapError: '无法加载地图。', tooMany: '当前画面中的区域过多，请放大地图查看全部。',
      popSnr: '平均 SNR', popRssi: '平均 RSSI',
      period: '时间段', pAll: '全部时间', pToday: '今天', p7: '最近 7 天', p30: '最近 30 天', pDates: '选择日期', pFrom: '从', pTo: '到', emptyPeriod: '该时间段内没有覆盖记录。',
      fPreset: '电台预设', fpAll: '全部', fpCustom: '自定义', fpOther: '其他', fSignal: '信号', fsAll: '直接和转发', fsDirect: '仅直接', fsRepeated: '仅转发', back: '网络也听到了该电台', heat1: '覆盖确认次数很少', heat2: '覆盖确认过几次', heat3: '覆盖确认过多次', heat4: '覆盖已充分确认',
      color: '地图颜色', colorSignal: '已确认的覆盖', colorNoise: '背景噪声（估算）', nLow: '低', nMid: '中', nHigh: '高', popNoise: '估算噪声', noiseNote: '根据收到的数据包的 RSSI 和 SNR 估算，并非电台自身的测量值。噪声越低，电台能听到的距离越远。没有估算值的区域不显示颜色。'
    },
    pl: {
      moved: 'Ta funkcja została przeniesiona do nowego klienta Mesh Analyzer na Androida.', cta: 'Przejdź na stronę Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — wspólna mapa zasięgu LoRa',
      home: 'Strona główna',
      fit: 'Pokaż cały zasięg',
      mapTitle: 'Mapa zasięgu', mapIntro: 'Miejsca, w których użytkownicy aplikacji odebrali sieć Meshtastic. Dotknij kolorowego obszaru, aby zobaczyć sygnał.',
      people: 'współtwórcy, którzy wysłali pomiary', cells: 'obszary z zasięgiem', samples: 'zapisane odbiory', last: 'ostatni odbiór', weak: 'Rzadziej potwierdzony', strong: 'Częściej potwierdzony',
      blank: 'Czerwony pokazuje, gdzie zasięg potwierdzono więcej razy i z lepszym sygnałem. Obszar bez koloru oznacza, że nikt nie zarejestrował tam sieci, a nie że brakuje zasięgu.',
      mapPrivacy: 'Mapa przechowuje tylko sumy dla obszarów o wielkości około 110 metrów i dla każdego dnia. Strona nie zapisuje Twojej trasy, dokładnej pozycji, węzła ani treści wiadomości i pokazuje dane bez informacji, kto je wysłał.',
      tm: 'Meshtastic® jest zastrzeżonym znakiem towarowym Meshtastic LLC. Ta aplikacja nie jest powiązana z projektem Meshtastic ani przez niego zatwierdzona.',
      empty: 'Nie ma jeszcze pomiarów. Mapa zacznie się wypełniać, gdy testerzy użyją aplikacji.', dataError: 'Nie można teraz wczytać zasięgu. Spróbuj ponownie za chwilę.', mapError: 'Nie można wczytać mapy.', tooMany: 'Zbyt wiele obszarów na ekranie. Przybliż mapę, aby zobaczyć wszystkie.',
      popSnr: 'Średni SNR', popRssi: 'Średni RSSI',
      period: 'Okres', pAll: 'Cały okres', pToday: 'Dzisiaj', p7: 'Ostatnie 7 dni', p30: 'Ostatnie 30 dni', pDates: 'Wybierz daty', pFrom: 'Od', pTo: 'Do', emptyPeriod: 'Brak zapisanego zasięgu w tym okresie.',
      fPreset: 'Ustawienie radia', fpAll: 'Wszystkie', fpCustom: 'Własne', fpOther: 'Inne', fSignal: 'Sygnał', fsAll: 'Bezpośredni i powtórzony', fsDirect: 'Tylko bezpośredni', fsRepeated: 'Tylko powtórzony', back: 'Sieć też usłyszała radio', heat1: 'Zasięg rzadko potwierdzony', heat2: 'Zasięg potwierdzony kilka razy', heat3: 'Zasięg często potwierdzony', heat4: 'Zasięg bardzo często potwierdzony',
      color: 'Kolor mapy', colorSignal: 'Potwierdzony zasięg', colorNoise: 'Szum tła (szacunek)', nLow: 'niski', nMid: 'umiarkowany', nHigh: 'wysoki', popNoise: 'Szacowany szum', noiseNote: 'Szacunek na podstawie RSSI i SNR odebranych pakietów, a nie pomiar samego radia. Przy mniejszym szumie radio słyszy dalej. Obszary bez szacunku pozostają bez koloru.'
    },
    ms: {
      moved: 'Fungsi ini telah dipindahkan ke klien Android Mesh Analyzer yang baharu.', cta: 'Pergi ke halaman Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — peta liputan LoRa bersama',
      home: 'Utama',
      fit: 'Papar semua liputan',
      mapTitle: 'Peta liputan', mapIntro: 'Tempat pengguna aplikasi menerima rangkaian Meshtastic. Ketik kawasan berwarna untuk melihat isyarat.',
      people: 'penyumbang yang telah menghantar ukuran', cells: 'kawasan dengan liputan', samples: 'penerimaan direkodkan', last: 'penerimaan terkini', weak: 'Kurang disahkan', strong: 'Lebih disahkan',
      blank: 'Merah menunjukkan tempat liputan disahkan lebih banyak kali dan dengan isyarat yang lebih baik. Kawasan tanpa warna bermaksud tiada sesiapa merekodkan rangkaian di situ, bukan tiada liputan.',
      mapPrivacy: 'Peta hanya menyimpan jumlah bagi kawasan kira-kira 110 meter dan setiap hari. Laman ini tidak menyimpan laluan, kedudukan tepat, nod atau kandungan mesej anda, dan memaparkan data tanpa menyatakan siapa yang menghantarnya.',
      tm: 'Meshtastic® ialah tanda dagangan berdaftar Meshtastic LLC. Aplikasi ini tidak bergabung dengan atau disokong oleh projek Meshtastic.',
      empty: 'Belum ada ukuran. Peta akan mula diisi apabila penguji menggunakan aplikasi.', dataError: 'Liputan tidak dapat dimuatkan sekarang. Cuba lagi sebentar lagi.', mapError: 'Peta tidak dapat dimuatkan.', tooMany: 'Terlalu banyak kawasan pada skrin ini. Zum masuk untuk melihat semuanya.',
      popSnr: 'Purata SNR', popRssi: 'Purata RSSI',
      period: 'Tempoh', pAll: 'Sepanjang masa', pToday: 'Hari ini', p7: '7 hari lepas', p30: '30 hari lepas', pDates: 'Pilih tarikh', pFrom: 'Dari', pTo: 'Hingga', emptyPeriod: 'Tiada liputan direkodkan dalam tempoh ini.',
      fPreset: 'Tetapan radio', fpAll: 'Semua', fpCustom: 'Tersuai', fpOther: 'Lain-lain', fSignal: 'Isyarat', fsAll: 'Terus dan diulang', fsDirect: 'Terus sahaja', fsRepeated: 'Diulang sahaja', back: 'Rangkaian juga mendengar radio itu', heat1: 'Liputan jarang disahkan', heat2: 'Liputan disahkan beberapa kali', heat3: 'Liputan kerap disahkan', heat4: 'Liputan sangat kerap disahkan',
      color: 'Warna peta', colorSignal: 'Liputan yang disahkan', colorNoise: 'Hingar latar (anggaran)', nLow: 'rendah', nMid: 'sederhana', nHigh: 'tinggi', popNoise: 'Anggaran hingar', noiseNote: 'Anggaran daripada RSSI dan SNR paket yang didengar, bukan ukuran oleh radio itu sendiri. Dengan kurang hingar, radio mendengar lebih jauh. Kawasan tanpa anggaran tidak berwarna.'
    },
    hu: {
      moved: 'Ez a funkció átkerült a Mesh Analyzer új androidos kliensébe.', cta: 'Ugrás a Mesh Analyzer oldalára',
      title: 'PT2VHF Mesh Mapper — közös LoRa-lefedettségi térkép',
      home: 'Kezdőlap',
      fit: 'Teljes lefedettség',
      mapTitle: 'Lefedettségi térkép', mapIntro: 'Itt vették az alkalmazás felhasználói a Meshtastic hálózatot. Koppints egy színes területre a jel megtekintéséhez.',
      people: 'közreműködő, aki már küldött mérést', cells: 'lefedett terület', samples: 'rögzített vétel', last: 'legutóbbi vétel', weak: 'Ritkábban megerősített', strong: 'Gyakrabban megerősített',
      blank: 'A piros azt mutatja, hol erősítették meg többször és jobb jellel a lefedettséget. A szín nélküli terület azt jelenti, hogy ott még senki sem rögzítette a hálózatot, nem azt, hogy nincs lefedettség.',
      mapPrivacy: 'A térkép csak körülbelül 110 méteres területek napi összesítéseit tárolja. Az oldal nem menti az útvonaladat, a pontos helyzetedet, a csomópontodat vagy az üzenetek tartalmát, és nem jelzi, ki küldte az adatokat.',
      tm: 'A Meshtastic® a Meshtastic LLC bejegyzett védjegye. Ez az alkalmazás nem áll kapcsolatban a Meshtastic projekttel, és az nem hagyta jóvá.',
      empty: 'Még nincsenek mérések. A térkép akkor kezd megtelni, amikor a tesztelők használják az alkalmazást.', dataError: 'A lefedettség most nem tölthető be. Próbáld újra kicsit később.', mapError: 'A térkép nem tölthető be.', tooMany: 'Túl sok terület van a képernyőn. Nagyíts rá, hogy mindet lásd.',
      popSnr: 'Átlagos SNR', popRssi: 'Átlagos RSSI',
      period: 'Időszak', pAll: 'Teljes időszak', pToday: 'Ma', p7: 'Elmúlt 7 nap', p30: 'Elmúlt 30 nap', pDates: 'Dátumok kiválasztása', pFrom: 'Ettől', pTo: 'Eddig', emptyPeriod: 'Ebben az időszakban nincs rögzített lefedettség.',
      fPreset: 'Rádióbeállítás', fpAll: 'Mind', fpCustom: 'Egyéni', fpOther: 'Egyéb', fSignal: 'Jel', fsAll: 'Közvetlen és ismételt', fsDirect: 'Csak közvetlen', fsRepeated: 'Csak ismételt', back: 'A hálózat is hallotta a rádiót', heat1: 'Ritkán megerősített lefedettség', heat2: 'Néhányszor megerősített lefedettség', heat3: 'Gyakran megerősített lefedettség', heat4: 'Nagyon gyakran megerősített lefedettség',
      color: 'Térkép színe', colorSignal: 'Megerősített lefedettség', colorNoise: 'Háttérzaj (becslés)', nLow: 'alacsony', nMid: 'közepes', nHigh: 'magas', popNoise: 'Becsült zaj', noiseNote: 'A vett csomagok RSSI és SNR értékéből becsülve, nem a rádió saját mérése. Kisebb zajban a rádió messzebbről is hall. A becslés nélküli területek színtelenek.'
    },
    tr: {
      moved: 'Bu özellik, Mesh Analyzer’ın yeni Android istemcisine taşındı.', cta: 'Mesh Analyzer sayfasına git',
      title: 'PT2VHF Mesh Mapper — ortak LoRa kapsama haritası',
      home: 'Ana sayfa',
      fit: 'Tüm kapsamayı göster',
      mapTitle: 'Kapsama haritası', mapIntro: 'Uygulama kullanıcılarının Meshtastic ağını aldığı yerler. Sinyali görmek için renkli bir alana dokunun.',
      people: 'ölçüm gönderen katkıda bulunanlar', cells: 'kapsama olan alan', samples: 'kaydedilen alım', last: 'son alım', weak: 'Daha az doğrulanmış', strong: 'Daha çok doğrulanmış',
      blank: 'Kırmızı, kapsamanın daha çok kez ve daha iyi sinyalle doğrulandığı yerleri gösterir. Renksiz alan, orada kimsenin ağı kaydetmediği anlamına gelir; kapsama olmadığı anlamına gelmez.',
      mapPrivacy: 'Harita yalnızca yaklaşık 110 metrelik alanların günlük toplamlarını tutar. Site rotanızı, tam konumunuzu, düğümünüzü veya mesaj içeriklerini saklamaz ve verileri kimin gönderdiğini belirtmeden gösterir.',
      tm: 'Meshtastic®, Meshtastic LLC’nin tescilli markasıdır. Bu uygulama Meshtastic projesine bağlı değildir ve onun tarafından onaylanmamıştır.',
      empty: 'Henüz ölçüm yok. Test kullanıcıları uygulamayı kullandıkça harita dolmaya başlayacak.', dataError: 'Kapsama şu anda yüklenemedi. Biraz sonra yeniden deneyin.', mapError: 'Harita yüklenemedi.', tooMany: 'Bu ekranda çok fazla alan var. Hepsini görmek için yakınlaştırın.',
      popSnr: 'Ortalama SNR', popRssi: 'Ortalama RSSI',
      period: 'Dönem', pAll: 'Tüm zamanlar', pToday: 'Bugün', p7: 'Son 7 gün', p30: 'Son 30 gün', pDates: 'Tarih seç', pFrom: 'Başlangıç', pTo: 'Bitiş', emptyPeriod: 'Bu dönemde kayıtlı kapsama yok.',
      fPreset: 'Telsiz ayarı', fpAll: 'Tümü', fpCustom: 'Özel', fpOther: 'Diğer', fSignal: 'Sinyal', fsAll: 'Doğrudan ve tekrarlanan', fsDirect: 'Yalnızca doğrudan', fsRepeated: 'Yalnızca tekrarlanan', back: 'Ağ da telsizi duydu', heat1: 'Kapsama az doğrulandı', heat2: 'Kapsama birkaç kez doğrulandı', heat3: 'Kapsama çok kez doğrulandı', heat4: 'Kapsama pek çok kez doğrulandı',
      color: 'Harita rengi', colorSignal: 'Doğrulanmış kapsama', colorNoise: 'Arka plan gürültüsü (tahmin)', nLow: 'düşük', nMid: 'orta', nHigh: 'yüksek', popNoise: 'Tahmini gürültü', noiseNote: 'Duyulan paketlerin RSSI ve SNR değerlerinden tahmin edilir, telsizin kendi ölçümü değildir. Gürültü azaldıkça telsiz daha uzağı duyar. Tahmini olmayan alanlar renksizdir.'
    },
    cs: {
      moved: 'Tato funkce byla přesunuta do nového klienta Mesh Analyzer pro Android.', cta: 'Přejít na stránku Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — společná mapa pokrytí LoRa',
      home: 'Domů',
      fit: 'Zobrazit celé pokrytí',
      mapTitle: 'Mapa pokrytí', mapIntro: 'Kde uživatelé aplikace přijali síť Meshtastic. Klepnutím na barevnou oblast zobrazíte signál.',
      people: 'přispěvatelé, kteří odeslali měření', cells: 'oblasti s pokrytím', samples: 'zaznamenané příjmy', last: 'poslední příjem', weak: 'Méně potvrzené', strong: 'Více potvrzené',
      blank: 'Červená ukazuje, kde bylo pokrytí potvrzeno vícekrát a s lepším signálem. Oblast bez barvy znamená, že tam nikdo síť nezaznamenal, ne že chybí pokrytí.',
      mapPrivacy: 'Mapa uchovává jen součty pro oblasti o velikosti asi 110 metrů a pro každý den. Web neukládá vaši trasu, přesnou polohu, uzel ani obsah zpráv a zobrazuje data bez uvedení, kdo je odeslal.',
      tm: 'Meshtastic® je registrovaná ochranná známka společnosti Meshtastic LLC. Tato aplikace není s projektem Meshtastic spojena ani jím schválena.',
      empty: 'Zatím tu nejsou žádná měření. Mapa se začne plnit, až testeři použijí aplikaci.', dataError: 'Pokrytí se teď nepodařilo načíst. Zkuste to za chvíli znovu.', mapError: 'Mapu se nepodařilo načíst.', tooMany: 'Na obrazovce je příliš mnoho oblastí. Přibližte mapu, abyste viděli všechny.',
      popSnr: 'Průměrné SNR', popRssi: 'Průměrné RSSI',
      period: 'Období', pAll: 'Celé období', pToday: 'Dnes', p7: 'Posledních 7 dní', p30: 'Posledních 30 dní', pDates: 'Vybrat data', pFrom: 'Od', pTo: 'Do', emptyPeriod: 'V tomto období není zaznamenáno žádné pokrytí.',
      fPreset: 'Nastavení rádia', fpAll: 'Všechna', fpCustom: 'Vlastní', fpOther: 'Jiné', fSignal: 'Signál', fsAll: 'Přímý a opakovaný', fsDirect: 'Jen přímý', fsRepeated: 'Jen opakovaný', back: 'Síť také slyšela rádio', heat1: 'Pokrytí málo potvrzené', heat2: 'Pokrytí několikrát potvrzené', heat3: 'Pokrytí často potvrzené', heat4: 'Pokrytí velmi často potvrzené',
      color: 'Barva mapy', colorSignal: 'Potvrzené pokrytí', colorNoise: 'Šum pozadí (odhad)', nLow: 'nízký', nMid: 'střední', nHigh: 'vysoký', popNoise: 'Odhadovaný šum', noiseNote: 'Odhad z RSSI a SNR přijatých paketů, ne měření samotného rádia. Při menším šumu rádio slyší dál. Oblasti bez odhadu zůstávají bez barvy.'
    },
    id: {
      moved: 'Fitur ini telah dipindahkan ke klien Android Mesh Analyzer yang baru.', cta: 'Buka halaman Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — peta cakupan LoRa bersama',
      home: 'Beranda',
      fit: 'Tampilkan semua cakupan',
      mapTitle: 'Peta cakupan', mapIntro: 'Tempat pengguna aplikasi menerima jaringan Meshtastic. Ketuk area berwarna untuk melihat sinyal.',
      people: 'kontributor yang telah mengirim pengukuran', cells: 'area dengan cakupan', samples: 'penerimaan tercatat', last: 'penerimaan terakhir', weak: 'Kurang terkonfirmasi', strong: 'Lebih terkonfirmasi',
      blank: 'Merah menunjukkan tempat cakupan terkonfirmasi lebih banyak kali dan dengan sinyal lebih baik. Area tanpa warna berarti belum ada yang merekam jaringan di sana, bukan berarti tidak ada cakupan.',
      mapPrivacy: 'Peta hanya menyimpan total untuk area sekitar 110 meter dan setiap hari. Situs tidak menyimpan rute, posisi persis, node, atau isi pesan Anda, dan menampilkan data tanpa menyebut pengirimnya.',
      tm: 'Meshtastic® adalah merek dagang terdaftar milik Meshtastic LLC. Aplikasi ini tidak berafiliasi dengan atau didukung oleh proyek Meshtastic.',
      empty: 'Belum ada pengukuran. Peta akan mulai terisi saat penguji memakai aplikasi.', dataError: 'Cakupan tidak dapat dimuat sekarang. Coba lagi sebentar lagi.', mapError: 'Peta tidak dapat dimuat.', tooMany: 'Terlalu banyak area di layar ini. Perbesar peta untuk melihat semuanya.',
      popSnr: 'SNR rata-rata', popRssi: 'RSSI rata-rata',
      period: 'Periode', pAll: 'Semua waktu', pToday: 'Hari ini', p7: '7 hari terakhir', p30: '30 hari terakhir', pDates: 'Pilih tanggal', pFrom: 'Dari', pTo: 'Sampai', emptyPeriod: 'Tidak ada cakupan tercatat pada periode ini.',
      fPreset: 'Pengaturan radio', fpAll: 'Semua', fpCustom: 'Kustom', fpOther: 'Lainnya', fSignal: 'Sinyal', fsAll: 'Langsung dan diulang', fsDirect: 'Hanya langsung', fsRepeated: 'Hanya diulang', back: 'Jaringan juga mendengar radionya', heat1: 'Cakupan jarang terkonfirmasi', heat2: 'Cakupan beberapa kali terkonfirmasi', heat3: 'Cakupan sering terkonfirmasi', heat4: 'Cakupan sangat sering terkonfirmasi',
      color: 'Warna peta', colorSignal: 'Cakupan terkonfirmasi', colorNoise: 'Derau latar (perkiraan)', nLow: 'rendah', nMid: 'sedang', nHigh: 'tinggi', popNoise: 'Perkiraan derau', noiseNote: 'Perkiraan dari RSSI dan SNR paket yang didengar, bukan pengukuran radio itu sendiri. Dengan derau lebih rendah, radio mendengar lebih jauh. Area tanpa perkiraan tidak berwarna.'
    },
    th: {
      moved: 'ฟังก์ชันนี้ย้ายไปอยู่ในไคลเอนต์ Android ตัวใหม่ของ Mesh Analyzer แล้ว', cta: 'ไปที่หน้า Mesh Analyzer',
      title: 'PT2VHF Mesh Mapper — แผนที่ความครอบคลุม LoRa ร่วมกัน',
      home: 'หน้าแรก',
      fit: 'แสดงพื้นที่ครอบคลุมทั้งหมด',
      mapTitle: 'แผนที่ความครอบคลุม', mapIntro: 'จุดที่ผู้ใช้แอปรับเครือข่าย Meshtastic ได้ แตะบริเวณที่มีสีเพื่อดูสัญญาณ',
      people: 'ผู้ร่วมส่งข้อมูลการวัดแล้ว', cells: 'พื้นที่ที่มีความครอบคลุม', samples: 'จำนวนการรับที่บันทึก', last: 'การรับล่าสุด', weak: 'ยืนยันน้อยกว่า', strong: 'ยืนยันมากกว่า',
      blank: 'สีแดงแสดงจุดที่ยืนยันความครอบคลุมหลายครั้งกว่าและด้วยสัญญาณที่ดีกว่า พื้นที่ที่ไม่มีสีหมายความว่ายังไม่มีใครบันทึกเครือข่ายที่นั่น ไม่ได้หมายความว่าไม่มีสัญญาณ',
      mapPrivacy: 'แผนที่เก็บเฉพาะผลรวมรายวันของพื้นที่ประมาณ 110 เมตร เว็บไซต์ไม่เก็บเส้นทาง ตำแหน่งที่แน่นอน โหนด หรือเนื้อหาข้อความของคุณ และแสดงข้อมูลโดยไม่บอกว่าใครเป็นผู้ส่ง',
      tm: 'Meshtastic® เป็นเครื่องหมายการค้าจดทะเบียนของ Meshtastic LLC แอปนี้ไม่มีส่วนเกี่ยวข้องกับหรือได้รับการรับรองจากโครงการ Meshtastic',
      empty: 'ยังไม่มีผลการวัด แผนที่จะเริ่มมีข้อมูลเมื่อผู้ทดสอบใช้แอป', dataError: 'ยังโหลดข้อมูลความครอบคลุมไม่ได้ในขณะนี้ โปรดลองอีกครั้งในอีกสักครู่', mapError: 'โหลดแผนที่ไม่ได้', tooMany: 'มีพื้นที่มากเกินไปในหน้าจอนี้ ซูมเข้าเพื่อดูทั้งหมด',
      popSnr: 'SNR เฉลี่ย', popRssi: 'RSSI เฉลี่ย',
      period: 'ช่วงเวลา', pAll: 'ทั้งหมด', pToday: 'วันนี้', p7: '7 วันล่าสุด', p30: '30 วันล่าสุด', pDates: 'เลือกวันที่', pFrom: 'ตั้งแต่', pTo: 'ถึง', emptyPeriod: 'ไม่มีความครอบคลุมที่บันทึกในช่วงเวลานี้',
      fPreset: 'การตั้งค่าวิทยุ', fpAll: 'ทั้งหมด', fpCustom: 'กำหนดเอง', fpOther: 'อื่น ๆ', fSignal: 'สัญญาณ', fsAll: 'โดยตรงและทวนซ้ำ', fsDirect: 'เฉพาะโดยตรง', fsRepeated: 'เฉพาะทวนซ้ำ', back: 'เครือข่ายได้ยินวิทยุด้วย', heat1: 'ยืนยันความครอบคลุมเพียงไม่กี่ครั้ง', heat2: 'ยืนยันความครอบคลุมบางครั้ง', heat3: 'ยืนยันความครอบคลุมหลายครั้ง', heat4: 'ยืนยันความครอบคลุมบ่อยมาก',
      color: 'สีของแผนที่', colorSignal: 'ความครอบคลุมที่ยืนยันแล้ว', colorNoise: 'สัญญาณรบกวนพื้นหลัง (ค่าประมาณ)', nLow: 'ต่ำ', nMid: 'ปานกลาง', nHigh: 'สูง', popNoise: 'สัญญาณรบกวนโดยประมาณ', noiseNote: 'ประมาณจาก RSSI และ SNR ของแพ็กเก็ตที่ได้ยิน ไม่ใช่ค่าที่วิทยุวัดเอง เมื่อสัญญาณรบกวนน้อยลง วิทยุจะรับฟังได้ไกลขึ้น พื้นที่ที่ไม่มีค่าประมาณจะไม่มีสี'
    }
  };

  var els = Array.prototype.slice.call(document.querySelectorAll('[data-mm-i18n]'));
  els.forEach(function (el) { PT[el.getAttribute('data-mm-i18n')] = el.innerHTML; });
  var meta = document.querySelector('meta[name="description"]');
  PT.title = document.title;
  T.pt = PT;

  var lang = '';
  window.MESHMAPPER_T = function (key) { return T[lang][key] || PT[key]; };
  function apply() {
    var next = String(document.documentElement.lang || 'pt').toLowerCase().split('-')[0];
    if (!T[next]) next = 'en';
    if (next === lang) return;
    lang = next;
    var t = window.MESHMAPPER_T;
    document.title = t('title'); meta.content = t('mapIntro');
    els.forEach(function (el) { el.innerHTML = t(el.getAttribute('data-mm-i18n')); });
    document.dispatchEvent(new Event('meshmapper-lang'));
  }
  apply();
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
