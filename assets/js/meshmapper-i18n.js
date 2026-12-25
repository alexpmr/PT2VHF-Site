/* PT2VHF Mesh Mapper — traduções da página /meshmapper. O português fica no HTML (data-mm-i18n) e em PT, abaixo, para
 * os textos que só o meshmapper.js usa. O main.js escolhe o idioma e muda <html lang>; aqui a página acompanha.
 * MESHMAPPER_T(chave) devolve o texto no idioma atual; o evento "meshmapper-lang" avisa que ele mudou. */
(function () {
  'use strict';
  var PT = {
    ok: 'Cadastro recebido! Eu incluo você na lista de testadores do Google Play e envio as instruções por e-mail.',
    dup: 'Este e-mail já está cadastrado.',
    gmail: 'Use um e-mail @gmail.com: o teste no Google Play só funciona com a conta Google do celular.',
    erro: 'Não deu para cadastrar. Confira o nome e o e-mail e tente de novo; se continuar, fale comigo pelo contato.',
    empty: 'Ainda não há medições. O mapa começa a ser preenchido quando os testadores usarem o app.',
    fpAll: 'Todas', fpCustom: 'Personalizada', fpOther: 'Outra',
    silentInfo: 'Nada ouvido aqui por pelo menos 10 minutos. Isso sugere falta de cobertura, mas não prova.',
    emptyPeriod: 'Nenhuma cobertura registrada neste período.',
    dataError: 'Não deu para carregar a cobertura agora. Tente de novo em instantes.',
    mapError: 'Não deu para carregar o mapa.',
    tooMany: 'Há áreas demais nesta tela. Aproxime o mapa para ver todas.',
    popSnr: 'SNR médio', popRssi: 'RSSI médio'
  };
  var T = {
    en: {
      title: 'PT2VHF Mesh Mapper — shared LoRa coverage map', desc: 'Android app that records where your Meshtastic radio hears the network and builds a coverage heat map with other users. Sign up to test it.',
      home: 'Home', lead: 'Find out where the Meshtastic network really reaches. The app stays connected to your radio, records the places where it heard the network and builds a coverage map with other users.',
      cta: 'I want to test', seeMap: 'See the map', features: 'Features',
      testTitle: 'Become a tester', testIntro: 'The app will be distributed on <strong>Google Play</strong>, which requires a closed test before opening it to everyone. Leave the e-mail of the Google account on your phone and I will add you to the list.',
      email: 'Google account e-mail', name: 'Name',
      privacy: 'Your e-mail is used only for the tester list and to send the instructions. See the <a href="/privacidade-meshmapper">privacy policy</a>.',
      mapTitle: 'Coverage map', mapIntro: 'Where users of the app heard the Meshtastic network. Tap a colored area to see the signal.',
      people: 'Contributors in the last 30 days', cells: 'areas with coverage', samples: 'receptions recorded', last: 'latest reception', weak: 'Weak signal', strong: 'Strong signal', scale: '(average SNR, from −20 to +10 dB)',
      blank: 'An area with no color means nobody has measured there, not that there is no coverage.',
      mapPrivacy: 'The map keeps only totals for areas of about 110 meters and for each day. The site does not store your route, exact position, node or message contents, and shows the data without saying who sent it.',
      tm: 'Meshtastic® is a registered trademark of Meshtastic LLC. This app is not affiliated with or endorsed by the Meshtastic project.',
      ok: 'Sign-up received! I will add you to the Google Play tester list and e-mail you the instructions.', dup: 'This e-mail is already registered.',
      gmail: 'Use an @gmail.com address: the Google Play test only works with the phone’s Google account.', erro: 'Sign-up failed. Check the name and e-mail and try again; if it persists, use the contact page.',
      empty: 'No readings yet. The map will start to fill when testers use the app.', dataError: 'Coverage could not be loaded right now. Try again shortly.', mapError: 'The map could not be loaded.', tooMany: 'Too many areas on this screen. Zoom in to see them all.',
      popSnr: 'Average SNR', popRssi: 'Average RSSI',
      b1: 'Listens only: it transmits nothing and does not use up the channel', b2: 'Marks the signal (RSSI and SNR) at the place where the phone is', b3: 'Works alongside the official Meshtastic app', b4: 'Reconnects to your radio by itself', b5: 'Keeps going with the screen off', b6: 'Without internet, it stores readings and sends them later', b7: 'Needs a Meshtastic radio and Android 8 or newer', period: 'Period', pAll: 'All time', pToday: 'Today', p7: 'Last 7 days', p30: 'Last 30 days', pDates: 'Choose dates', pFrom: 'From', pTo: 'To', emptyPeriod: 'No coverage recorded in this period.',
      fPreset: 'Radio preset', fpAll: 'All', fpCustom: 'Custom', fpOther: 'Other', fSignal: 'Signal', fsAll: 'Direct and repeated', fsDirect: 'Direct only', fsRepeated: 'Repeated only', silent: 'Nothing heard', silentInfo: 'Nothing heard here for at least 10 minutes. This suggests a lack of coverage but does not prove it.'
    },
    es: {
      title: 'PT2VHF Mesh Mapper — mapa colaborativo de cobertura LoRa', desc: 'App Android que registra dónde tu radio Meshtastic recibe la red y crea, con otros usuarios, un mapa de calor de la cobertura. Regístrate para probarla.',
      home: 'Inicio', lead: 'Descubre hasta dónde llega de verdad la red Meshtastic. La app permanece conectada a tu radio, anota los lugares donde recibió la red y crea un mapa de cobertura con los demás usuarios.',
      cta: 'Quiero probar', seeMap: 'Ver el mapa', features: 'Funciones',
      testTitle: 'Sé tester', testIntro: 'La app se distribuirá por <strong>Google Play</strong>, que exige una prueba cerrada antes de abrirla a todos. Deja el correo de la cuenta de Google de tu teléfono y te incluiré en la lista.',
      email: 'Correo de la cuenta de Google', name: 'Nombre',
      privacy: 'Tu correo se usa solo para la lista de testers y para enviar las instrucciones. Consulta la <a href="/privacidade-meshmapper">política de privacidad</a>.',
      mapTitle: 'Mapa de cobertura', mapIntro: 'Dónde los usuarios de la app recibieron la red Meshtastic. Toca una mancha para ver la señal.',
      people: 'Colaboradores en los últimos 30 días', cells: 'áreas con cobertura', samples: 'recepciones registradas', last: 'última recepción', weak: 'Señal débil', strong: 'Señal fuerte', scale: '(SNR medio, de −20 a +10 dB)',
      blank: 'Un área sin color significa que nadie midió allí, no que falte cobertura.',
      mapPrivacy: 'El mapa guarda solo totales por áreas de unos 110 metros y por día. El sitio no guarda tu recorrido, la posición exacta, tu nodo ni el contenido de los mensajes, y muestra los datos sin decir quién los envió.',
      tm: 'Meshtastic® es una marca registrada de Meshtastic LLC. Esta app no está afiliada al proyecto Meshtastic ni cuenta con su respaldo.',
      ok: '¡Registro recibido! Te incluiré en la lista de testers de Google Play y te enviaré las instrucciones por correo.', dup: 'Este correo ya está registrado.',
      gmail: 'Usa un correo @gmail.com: la prueba de Google Play solo funciona con la cuenta de Google del teléfono.', erro: 'No se pudo completar el registro. Revisa el nombre y el correo e inténtalo de nuevo; si continúa, escríbeme desde la página de contacto.',
      empty: 'Todavía no hay mediciones. El mapa empezará a llenarse cuando los testers usen la app.', dataError: 'No se pudo cargar la cobertura ahora. Inténtalo de nuevo en unos instantes.', mapError: 'No se pudo cargar el mapa.', tooMany: 'Hay demasiadas áreas en esta pantalla. Acerca el mapa para verlas todas.',
      popSnr: 'SNR medio', popRssi: 'RSSI medio',
      b1: 'Solo escucha: no transmite ni ocupa el canal', b2: 'Marca la señal (RSSI y SNR) en el lugar donde está el teléfono', b3: 'Funciona junto con la app oficial de Meshtastic', b4: 'Se reconecta sola a tu radio', b5: 'Sigue con la pantalla apagada', b6: 'Sin internet, guarda y envía después', b7: 'Requiere una radio Meshtastic y Android 8 o posterior', period: 'Período', pAll: 'Todo el período', pToday: 'Hoy', p7: 'Últimos 7 días', p30: 'Últimos 30 días', pDates: 'Elegir fechas', pFrom: 'Desde', pTo: 'Hasta', emptyPeriod: 'No hay cobertura registrada en este período.',
      fPreset: 'Configuración de la radio', fpAll: 'Todas', fpCustom: 'Personalizada', fpOther: 'Otra', fSignal: 'Señal', fsAll: 'Directa y repetida', fsDirect: 'Solo directa', fsRepeated: 'Solo repetida', silent: 'Nada escuchado', silentInfo: 'No se escuchó nada aquí durante al menos 10 minutos. Sugiere falta de cobertura, pero no lo demuestra.'
    },
    fr: {
      title: 'PT2VHF Mesh Mapper — carte collaborative de couverture LoRa', desc: 'Application Android qui note où votre radio Meshtastic reçoit le réseau et construit avec d’autres utilisateurs une carte de chaleur de la couverture. Inscrivez-vous pour la tester.',
      home: 'Accueil', lead: 'Découvrez jusqu’où porte vraiment le réseau Meshtastic. L’application reste connectée à votre radio, note les endroits où elle a reçu le réseau et construit une carte de couverture avec les autres utilisateurs.',
      cta: 'Je veux tester', seeMap: 'Voir la carte', features: 'Fonctions',
      testTitle: 'Devenir testeur', testIntro: 'L’application sera distribuée sur <strong>Google Play</strong>, qui exige un test fermé avant l’ouverture à tous. Laissez l’e-mail du compte Google de votre téléphone et je vous ajouterai à la liste.',
      email: 'E-mail du compte Google', name: 'Nom',
      privacy: 'Votre e-mail sert uniquement à la liste des testeurs et à l’envoi des instructions. Voir la <a href="/privacidade-meshmapper">politique de confidentialité</a>.',
      mapTitle: 'Carte de couverture', mapIntro: 'Où les utilisateurs de l’application ont reçu le réseau Meshtastic. Touchez une zone colorée pour voir le signal.',
      people: 'Contributeurs ces 30 derniers jours', cells: 'zones couvertes', samples: 'réceptions enregistrées', last: 'dernière réception', weak: 'Signal faible', strong: 'Signal fort', scale: '(SNR moyen, de −20 à +10 dB)',
      blank: 'Une zone sans couleur signifie que personne n’y a mesuré, et non que la couverture manque.',
      mapPrivacy: 'La carte ne conserve que des totaux par zone d’environ 110 mètres et par jour. Le site ne garde ni votre trajet, ni la position exacte, ni votre nœud, ni le contenu des messages, et affiche les données sans dire qui les a envoyées.',
      tm: 'Meshtastic® est une marque déposée de Meshtastic LLC. Cette application n’est ni affiliée au projet Meshtastic ni approuvée par lui.',
      ok: 'Inscription reçue ! Je vous ajouterai à la liste des testeurs de Google Play et vous enverrai les instructions par e-mail.', dup: 'Cet e-mail est déjà inscrit.',
      gmail: 'Utilisez une adresse @gmail.com : le test Google Play ne fonctionne qu’avec le compte Google du téléphone.', erro: 'Inscription impossible. Vérifiez le nom et l’e-mail, puis réessayez ; si cela persiste, passez par la page de contact.',
      empty: 'Aucune mesure pour l’instant. La carte se remplira quand les testeurs utiliseront l’application.', dataError: 'Impossible de charger la couverture pour le moment. Réessayez dans un instant.', mapError: 'Impossible de charger la carte.', tooMany: 'Trop de zones sur cet écran. Zoomez pour toutes les voir.',
      popSnr: 'SNR moyen', popRssi: 'RSSI moyen',
      b1: 'Écoute seulement : n’émet rien et n’occupe pas le canal', b2: 'Marque le signal (RSSI et SNR) à l’endroit où se trouve le téléphone', b3: 'Fonctionne avec l’application officielle Meshtastic', b4: 'Se reconnecte seule à votre radio', b5: 'Continue écran éteint', b6: 'Sans internet, elle garde les mesures et les envoie plus tard', b7: 'Nécessite une radio Meshtastic et Android 8 ou plus récent', period: 'Période', pAll: 'Toute la période', pToday: 'Aujourd’hui', p7: '7 derniers jours', p30: '30 derniers jours', pDates: 'Choisir les dates', pFrom: 'Du', pTo: 'Au', emptyPeriod: 'Aucune couverture enregistrée sur cette période.',
      fPreset: 'Réglage de la radio', fpAll: 'Tous', fpCustom: 'Personnalisé', fpOther: 'Autre', fSignal: 'Signal', fsAll: 'Direct et répété', fsDirect: 'Direct seulement', fsRepeated: 'Répété seulement', silent: 'Rien entendu', silentInfo: 'Rien entendu ici pendant au moins 10 minutes. Cela suggère une absence de couverture, sans la prouver.'
    },
    de: {
      title: 'PT2VHF Mesh Mapper — gemeinsame LoRa-Abdeckungskarte', desc: 'Android-App, die aufzeichnet, wo dein Meshtastic-Funkgerät das Netz empfängt, und mit anderen Nutzern eine Heatmap der Abdeckung erstellt. Jetzt als Tester anmelden.',
      home: 'Startseite', lead: 'Finde heraus, wie weit das Meshtastic-Netz wirklich reicht. Die App bleibt mit deinem Funkgerät verbunden, merkt sich die Orte mit Empfang und erstellt mit den anderen Nutzern eine Abdeckungskarte.',
      cta: 'Ich möchte testen', seeMap: 'Karte ansehen', features: 'Funktionen',
      testTitle: 'Tester werden', testIntro: 'Die App wird über <strong>Google Play</strong> verteilt, das vor der Freigabe für alle einen geschlossenen Test verlangt. Gib die E-Mail des Google-Kontos auf deinem Handy an, und ich nehme dich in die Liste auf.',
      email: 'E-Mail des Google-Kontos', name: 'Name',
      privacy: 'Deine E-Mail wird nur für die Testerliste und den Versand der Anleitung verwendet. Siehe <a href="/privacidade-meshmapper">Datenschutzerklärung</a>.',
      mapTitle: 'Abdeckungskarte', mapIntro: 'Wo Nutzer der App das Meshtastic-Netz empfangen haben. Tippe auf eine farbige Fläche, um das Signal zu sehen.',
      people: 'Mitwirkende in den letzten 30 Tagen', cells: 'Gebiete mit Abdeckung', samples: 'aufgezeichnete Empfänge', last: 'letzter Empfang', weak: 'Schwaches Signal', strong: 'Starkes Signal', scale: '(mittleres SNR, von −20 bis +10 dB)',
      blank: 'Ein Gebiet ohne Farbe bedeutet, dass dort niemand gemessen hat, nicht dass die Abdeckung fehlt.',
      mapPrivacy: 'Die Karte speichert nur Summen für Gebiete von etwa 110 Metern und pro Tag. Die Website speichert weder deine Route noch die genaue Position, deinen Knoten oder Nachrichteninhalte und zeigt die Daten, ohne den Absender zu nennen.',
      tm: 'Meshtastic® ist eine eingetragene Marke der Meshtastic LLC. Diese App ist weder mit dem Meshtastic-Projekt verbunden noch von ihm empfohlen.',
      ok: 'Anmeldung erhalten! Ich nehme dich in die Testerliste bei Google Play auf und schicke dir die Anleitung per E-Mail.', dup: 'Diese E-Mail ist bereits angemeldet.',
      gmail: 'Verwende eine @gmail.com-Adresse: Der Test bei Google Play funktioniert nur mit dem Google-Konto des Handys.', erro: 'Anmeldung fehlgeschlagen. Prüfe Name und E-Mail und versuche es erneut; hilft das nicht, nutze die Kontaktseite.',
      empty: 'Noch keine Messungen. Die Karte füllt sich, sobald Tester die App nutzen.', dataError: 'Die Abdeckung konnte gerade nicht geladen werden. Versuche es gleich noch einmal.', mapError: 'Die Karte konnte nicht geladen werden.', tooMany: 'Zu viele Gebiete in dieser Ansicht. Zoome hinein, um alle zu sehen.',
      popSnr: 'Mittleres SNR', popRssi: 'Mittlerer RSSI',
      b1: 'Hört nur zu: sendet nichts und belegt den Kanal nicht', b2: 'Markiert das Signal (RSSI und SNR) am Standort des Telefons', b3: 'Funktioniert neben der offiziellen Meshtastic-App', b4: 'Verbindet sich von selbst wieder mit deinem Funkgerät', b5: 'Läuft bei ausgeschaltetem Bildschirm weiter', b6: 'Ohne Internet: speichert und sendet später', b7: 'Benötigt ein Meshtastic-Funkgerät und Android 8 oder neuer', period: 'Zeitraum', pAll: 'Gesamter Zeitraum', pToday: 'Heute', p7: 'Letzte 7 Tage', p30: 'Letzte 30 Tage', pDates: 'Daten wählen', pFrom: 'Von', pTo: 'Bis', emptyPeriod: 'Keine Abdeckung in diesem Zeitraum.',
      fPreset: 'Funkeinstellung', fpAll: 'Alle', fpCustom: 'Benutzerdefiniert', fpOther: 'Andere', fSignal: 'Signal', fsAll: 'Direkt und weitergeleitet', fsDirect: 'Nur direkt', fsRepeated: 'Nur weitergeleitet', silent: 'Nichts gehört', silentInfo: 'Hier wurde mindestens 10 Minuten lang nichts gehört. Das deutet auf fehlende Abdeckung hin, beweist sie aber nicht.'
    },
    it: {
      title: 'PT2VHF Mesh Mapper — mappa collaborativa della copertura LoRa', desc: 'App Android che registra dove la tua radio Meshtastic riceve la rete e crea con altri utenti una mappa di calore della copertura. Iscriviti per provarla.',
      home: 'Home', lead: 'Scopri fin dove arriva davvero la rete Meshtastic. L’app resta collegata alla tua radio, annota i luoghi in cui ha ricevuto la rete e crea una mappa della copertura con gli altri utenti.',
      cta: 'Voglio provarla', seeMap: 'Vedi la mappa', features: 'Funzioni',
      testTitle: 'Diventa tester', testIntro: 'L’app sarà distribuita su <strong>Google Play</strong>, che richiede un test chiuso prima di aprirla a tutti. Lascia l’e-mail dell’account Google del tuo telefono e ti aggiungerò alla lista.',
      email: 'E-mail dell’account Google', name: 'Nome',
      privacy: 'La tua e-mail serve solo per la lista dei tester e per inviare le istruzioni. Leggi l’<a href="/privacidade-meshmapper">informativa sulla privacy</a>.',
      mapTitle: 'Mappa della copertura', mapIntro: 'Dove gli utenti dell’app hanno ricevuto la rete Meshtastic. Tocca una zona colorata per vedere il segnale.',
      people: 'Collaboratori negli ultimi 30 giorni', cells: 'aree con copertura', samples: 'ricezioni registrate', last: 'ultima ricezione', weak: 'Segnale debole', strong: 'Segnale forte', scale: '(SNR medio, da −20 a +10 dB)',
      blank: 'Un’area senza colore significa che nessuno ha misurato lì, non che manchi la copertura.',
      mapPrivacy: 'La mappa conserva solo totali per aree di circa 110 metri e per giorno. Il sito non salva il tuo percorso, la posizione esatta, il tuo nodo né il contenuto dei messaggi, e mostra i dati senza dire chi li ha inviati.',
      tm: 'Meshtastic® è un marchio registrato di Meshtastic LLC. Questa app non è affiliata al progetto Meshtastic né da esso approvata.',
      ok: 'Iscrizione ricevuta! Ti aggiungerò alla lista dei tester di Google Play e ti invierò le istruzioni via e-mail.', dup: 'Questa e-mail è già registrata.',
      gmail: 'Usa un indirizzo @gmail.com: il test di Google Play funziona solo con l’account Google del telefono.', erro: 'Iscrizione non riuscita. Controlla il nome e l’e-mail e riprova; se continua, scrivimi dalla pagina dei contatti.',
      empty: 'Non ci sono ancora misure. La mappa inizierà a riempirsi quando i tester useranno l’app.', dataError: 'Impossibile caricare la copertura adesso. Riprova tra poco.', mapError: 'Impossibile caricare la mappa.', tooMany: 'Troppe aree in questa schermata. Ingrandisci la mappa per vederle tutte.',
      popSnr: 'SNR medio', popRssi: 'RSSI medio',
      b1: 'Solo ascolto: non trasmette e non occupa il canale', b2: 'Segna il segnale (RSSI e SNR) nel luogo in cui si trova il telefono', b3: 'Funziona insieme all’app ufficiale Meshtastic', b4: 'Si ricollega da sola alla tua radio', b5: 'Continua a schermo spento', b6: 'Senza internet, conserva e invia dopo', b7: 'Richiede una radio Meshtastic e Android 8 o successivo', period: 'Periodo', pAll: 'Tutto il periodo', pToday: 'Oggi', p7: 'Ultimi 7 giorni', p30: 'Ultimi 30 giorni', pDates: 'Scegli le date', pFrom: 'Dal', pTo: 'Al', emptyPeriod: 'Nessuna copertura registrata in questo periodo.',
      fPreset: 'Impostazione della radio', fpAll: 'Tutte', fpCustom: 'Personalizzata', fpOther: 'Altra', fSignal: 'Segnale', fsAll: 'Diretto e ripetuto', fsDirect: 'Solo diretto', fsRepeated: 'Solo ripetuto', silent: 'Nulla ascoltato', silentInfo: 'Qui non si è sentito nulla per almeno 10 minuti. Fa pensare a una mancanza di copertura, ma non la dimostra.'
    },
    zh: {
      title: 'PT2VHF Mesh Mapper — 共享 LoRa 覆盖地图', desc: '记录您的 Meshtastic 电台在哪里能收到网络的 Android 应用，并与其他用户一起生成覆盖热力图。欢迎报名测试。',
      home: '首页', lead: '了解 Meshtastic 网络实际能覆盖到哪里。应用与您的电台保持连接，记录收到网络信号的地点，并与其他用户一起绘制覆盖地图。',
      cta: '我要测试', seeMap: '查看地图', features: '功能',
      testTitle: '成为测试者', testIntro: '应用将通过 <strong>Google Play</strong> 发布，正式开放前需要先进行封闭测试。请留下您手机上 Google 账号的邮箱，我会把您加入名单。',
      email: 'Google 账号邮箱', name: '姓名',
      privacy: '您的邮箱仅用于测试者名单和发送说明。请参阅<a href="/privacidade-meshmapper">隐私政策</a>。',
      mapTitle: '覆盖地图', mapIntro: '应用用户收到 Meshtastic 网络的地点。点按彩色区域可查看信号。',
      people: '过去 30 天的贡献者', cells: '有覆盖的区域', samples: '已记录的接收次数', last: '最近一次接收', weak: '信号弱', strong: '信号强', scale: '（平均 SNR，−20 至 +10 dB）',
      blank: '没有颜色的区域表示还没有人在那里测量，并不表示没有覆盖。',
      mapPrivacy: '地图只保存约 110 米区域的每日汇总数据。网站不保存您的路线、精确位置、节点或消息内容，显示数据时也不会说明是谁发送的。',
      tm: 'Meshtastic® 是 Meshtastic LLC 的注册商标。本应用与 Meshtastic 项目没有关联，也未获其认可。',
      ok: '报名已收到！我会把您加入 Google Play 测试者名单，并通过邮件发送说明。', dup: '该邮箱已经报名。',
      gmail: '请使用 @gmail.com 邮箱：Google Play 测试只适用于手机上的 Google 账号。', erro: '报名失败。请检查姓名和邮箱后重试；如果仍然不行，请通过联系页面告诉我。',
      empty: '还没有测量数据。测试者开始使用应用后，地图会逐渐填充。', dataError: '暂时无法加载覆盖数据，请稍后再试。', mapError: '无法加载地图。', tooMany: '当前画面中的区域过多，请放大地图查看全部。',
      popSnr: '平均 SNR', popRssi: '平均 RSSI',
      b1: '仅监听：不发射，也不占用信道', b2: '在手机所在位置标记信号（RSSI 和 SNR）', b3: '可与 Meshtastic 官方应用同时使用', b4: '自动重新连接您的电台', b5: '关闭屏幕后继续运行', b6: '没有网络时先保存，稍后发送', b7: '需要 Meshtastic 电台和 Android 8 或更高版本', period: '时间段', pAll: '全部时间', pToday: '今天', p7: '最近 7 天', p30: '最近 30 天', pDates: '选择日期', pFrom: '从', pTo: '到', emptyPeriod: '该时间段内没有覆盖记录。',
      fPreset: '电台预设', fpAll: '全部', fpCustom: '自定义', fpOther: '其他', fSignal: '信号', fsAll: '直接和转发', fsDirect: '仅直接', fsRepeated: '仅转发', silent: '未听到信号', silentInfo: '此处至少 10 分钟未听到任何信号。这可能表示没有覆盖，但不能证明。'
    },
    pl: {
      title: 'PT2VHF Mesh Mapper — wspólna mapa zasięgu LoRa', desc: 'Aplikacja na Androida, która zapisuje, gdzie Twoje radio Meshtastic odbiera sieć, i razem z innymi użytkownikami tworzy mapę cieplną zasięgu. Zgłoś się do testów.',
      home: 'Strona główna', lead: 'Sprawdź, dokąd naprawdę sięga sieć Meshtastic. Aplikacja pozostaje połączona z Twoim radiem, zapisuje miejsca, w których odebrało ono sieć, i razem z innymi użytkownikami tworzy mapę zasięgu.',
      cta: 'Chcę testować', seeMap: 'Zobacz mapę', features: 'Funkcje',
      testTitle: 'Zostań testerem', testIntro: 'Aplikacja będzie dostępna w <strong>Google Play</strong>, gdzie przed udostępnieniem wszystkim wymagany jest test zamknięty. Podaj e-mail konta Google z telefonu, a dodam Cię do listy.',
      email: 'E-mail konta Google', name: 'Imię',
      privacy: 'Twój e-mail służy tylko do listy testerów i wysłania instrukcji. Zobacz <a href="/privacidade-meshmapper">politykę prywatności</a>.',
      mapTitle: 'Mapa zasięgu', mapIntro: 'Miejsca, w których użytkownicy aplikacji odebrali sieć Meshtastic. Dotknij kolorowego obszaru, aby zobaczyć sygnał.',
      people: 'Współtwórcy w ostatnich 30 dniach', cells: 'obszary z zasięgiem', samples: 'zapisane odbiory', last: 'ostatni odbiór', weak: 'Słaby sygnał', strong: 'Silny sygnał', scale: '(średni SNR, od −20 do +10 dB)',
      blank: 'Obszar bez koloru oznacza, że nikt tam nie mierzył, a nie że brakuje zasięgu.',
      mapPrivacy: 'Mapa przechowuje tylko sumy dla obszarów o wielkości około 110 metrów i dla każdego dnia. Strona nie zapisuje Twojej trasy, dokładnej pozycji, węzła ani treści wiadomości i pokazuje dane bez informacji, kto je wysłał.',
      tm: 'Meshtastic® jest zastrzeżonym znakiem towarowym Meshtastic LLC. Ta aplikacja nie jest powiązana z projektem Meshtastic ani przez niego zatwierdzona.',
      ok: 'Zgłoszenie przyjęte! Dodam Cię do listy testerów w Google Play i wyślę instrukcje e-mailem.', dup: 'Ten e-mail jest już zgłoszony.',
      gmail: 'Użyj adresu @gmail.com: test w Google Play działa tylko z kontem Google z telefonu.', erro: 'Nie udało się zgłosić. Sprawdź imię oraz e-mail i spróbuj ponownie; jeśli to nie pomoże, napisz przez stronę kontaktową.',
      empty: 'Nie ma jeszcze pomiarów. Mapa zacznie się wypełniać, gdy testerzy użyją aplikacji.', dataError: 'Nie można teraz wczytać zasięgu. Spróbuj ponownie za chwilę.', mapError: 'Nie można wczytać mapy.', tooMany: 'Zbyt wiele obszarów na ekranie. Przybliż mapę, aby zobaczyć wszystkie.',
      popSnr: 'Średni SNR', popRssi: 'Średni RSSI',
      b1: 'Tylko nasłuchuje: nic nie nadaje i nie zajmuje kanału', b2: 'Zaznacza sygnał (RSSI i SNR) w miejscu, w którym jest telefon', b3: 'Działa razem z oficjalną aplikacją Meshtastic', b4: 'Samodzielnie łączy się ponownie z radiem', b5: 'Działa dalej przy wyłączonym ekranie', b6: 'Bez internetu zapisuje i wysyła później', b7: 'Wymaga radia Meshtastic i Androida 8 lub nowszego', period: 'Okres', pAll: 'Cały okres', pToday: 'Dzisiaj', p7: 'Ostatnie 7 dni', p30: 'Ostatnie 30 dni', pDates: 'Wybierz daty', pFrom: 'Od', pTo: 'Do', emptyPeriod: 'Brak zapisanego zasięgu w tym okresie.',
      fPreset: 'Ustawienie radia', fpAll: 'Wszystkie', fpCustom: 'Własne', fpOther: 'Inne', fSignal: 'Sygnał', fsAll: 'Bezpośredni i powtórzony', fsDirect: 'Tylko bezpośredni', fsRepeated: 'Tylko powtórzony', silent: 'Nic nie usłyszano', silentInfo: 'Przez co najmniej 10 minut nic tu nie usłyszano. To sugeruje brak zasięgu, ale go nie dowodzi.'
    },
    ms: {
      title: 'PT2VHF Mesh Mapper — peta liputan LoRa bersama', desc: 'Aplikasi Android yang merekodkan tempat radio Meshtastic anda menerima rangkaian dan membina peta haba liputan bersama pengguna lain. Daftar untuk mengujinya.',
      home: 'Utama', lead: 'Ketahui sejauh mana rangkaian Meshtastic benar-benar sampai. Aplikasi kekal bersambung dengan radio anda, mencatat tempat ia menerima rangkaian dan membina peta liputan bersama pengguna lain.',
      cta: 'Saya mahu menguji', seeMap: 'Lihat peta', features: 'Ciri-ciri',
      testTitle: 'Jadi penguji', testIntro: 'Aplikasi akan diedarkan melalui <strong>Google Play</strong>, yang memerlukan ujian tertutup sebelum dibuka kepada semua. Tinggalkan e-mel akaun Google pada telefon anda dan saya akan menambah anda ke dalam senarai.',
      email: 'E-mel akaun Google', name: 'Nama',
      privacy: 'E-mel anda digunakan hanya untuk senarai penguji dan untuk menghantar arahan. Lihat <a href="/privacidade-meshmapper">dasar privasi</a>.',
      mapTitle: 'Peta liputan', mapIntro: 'Tempat pengguna aplikasi menerima rangkaian Meshtastic. Ketik kawasan berwarna untuk melihat isyarat.',
      people: 'Penyumbang dalam 30 hari terakhir', cells: 'kawasan dengan liputan', samples: 'penerimaan direkodkan', last: 'penerimaan terkini', weak: 'Isyarat lemah', strong: 'Isyarat kuat', scale: '(purata SNR, dari −20 hingga +10 dB)',
      blank: 'Kawasan tanpa warna bermaksud tiada sesiapa mengukur di situ, bukan tiada liputan.',
      mapPrivacy: 'Peta hanya menyimpan jumlah bagi kawasan kira-kira 110 meter dan setiap hari. Laman ini tidak menyimpan laluan, kedudukan tepat, nod atau kandungan mesej anda, dan memaparkan data tanpa menyatakan siapa yang menghantarnya.',
      tm: 'Meshtastic® ialah tanda dagangan berdaftar Meshtastic LLC. Aplikasi ini tidak bergabung dengan atau disokong oleh projek Meshtastic.',
      ok: 'Pendaftaran diterima! Saya akan menambah anda ke dalam senarai penguji Google Play dan menghantar arahan melalui e-mel.', dup: 'E-mel ini sudah didaftarkan.',
      gmail: 'Gunakan alamat @gmail.com: ujian Google Play hanya berfungsi dengan akaun Google pada telefon.', erro: 'Pendaftaran gagal. Semak nama dan e-mel, kemudian cuba lagi; jika berterusan, gunakan halaman hubungan.',
      empty: 'Belum ada ukuran. Peta akan mula diisi apabila penguji menggunakan aplikasi.', dataError: 'Liputan tidak dapat dimuatkan sekarang. Cuba lagi sebentar lagi.', mapError: 'Peta tidak dapat dimuatkan.', tooMany: 'Terlalu banyak kawasan pada skrin ini. Zum masuk untuk melihat semuanya.',
      popSnr: 'Purata SNR', popRssi: 'Purata RSSI',
      b1: 'Mendengar sahaja: tidak memancar dan tidak menggunakan saluran', b2: 'Menandakan isyarat (RSSI dan SNR) di tempat telefon berada', b3: 'Berfungsi bersama aplikasi rasmi Meshtastic', b4: 'Menyambung semula ke radio anda secara automatik', b5: 'Terus berjalan semasa skrin dimatikan', b6: 'Tanpa internet, ia menyimpan dan menghantar kemudian', b7: 'Memerlukan radio Meshtastic dan Android 8 atau lebih baharu', period: 'Tempoh', pAll: 'Sepanjang masa', pToday: 'Hari ini', p7: '7 hari lepas', p30: '30 hari lepas', pDates: 'Pilih tarikh', pFrom: 'Dari', pTo: 'Hingga', emptyPeriod: 'Tiada liputan direkodkan dalam tempoh ini.',
      fPreset: 'Tetapan radio', fpAll: 'Semua', fpCustom: 'Tersuai', fpOther: 'Lain-lain', fSignal: 'Isyarat', fsAll: 'Terus dan diulang', fsDirect: 'Terus sahaja', fsRepeated: 'Diulang sahaja', silent: 'Tiada didengar', silentInfo: 'Tiada apa-apa didengar di sini selama sekurang-kurangnya 10 minit. Ini mungkin bermaksud tiada liputan, tetapi tidak membuktikannya.'
    },
    hu: {
      title: 'PT2VHF Mesh Mapper — közös LoRa-lefedettségi térkép', desc: 'Android-alkalmazás, amely rögzíti, hol veszi a Meshtastic rádiód a hálózatot, és más felhasználókkal együtt hőtérképet készít a lefedettségről. Jelentkezz tesztelőnek.',
      home: 'Kezdőlap', lead: 'Derítsd ki, meddig ér el valójában a Meshtastic hálózat. Az alkalmazás kapcsolatban marad a rádióddal, feljegyzi, hol vette a hálózatot, és a többi felhasználóval együtt lefedettségi térképet készít.',
      cta: 'Tesztelni szeretnék', seeMap: 'Térkép megtekintése', features: 'Funkciók',
      testTitle: 'Légy tesztelő', testIntro: 'Az alkalmazás a <strong>Google Playen</strong> lesz elérhető, amely zárt tesztet ír elő, mielőtt mindenki számára megnyílna. Add meg a telefonodon használt Google-fiók e-mail-címét, és felveszlek a listára.',
      email: 'Google-fiók e-mail-címe', name: 'Név',
      privacy: 'Az e-mail-címedet csak a tesztelői listához és az útmutató elküldéséhez használjuk. Lásd az <a href="/privacidade-meshmapper">adatvédelmi tájékoztatót</a>.',
      mapTitle: 'Lefedettségi térkép', mapIntro: 'Itt vették az alkalmazás felhasználói a Meshtastic hálózatot. Koppints egy színes területre a jel megtekintéséhez.',
      people: 'Közreműködők az elmúlt 30 napban', cells: 'lefedett terület', samples: 'rögzített vétel', last: 'legutóbbi vétel', weak: 'Gyenge jel', strong: 'Erős jel', scale: '(átlagos SNR, −20 és +10 dB között)',
      blank: 'A szín nélküli terület azt jelenti, hogy ott még senki sem mért, nem azt, hogy nincs lefedettség.',
      mapPrivacy: 'A térkép csak körülbelül 110 méteres területek napi összesítéseit tárolja. Az oldal nem menti az útvonaladat, a pontos helyzetedet, a csomópontodat vagy az üzenetek tartalmát, és nem jelzi, ki küldte az adatokat.',
      tm: 'A Meshtastic® a Meshtastic LLC bejegyzett védjegye. Ez az alkalmazás nem áll kapcsolatban a Meshtastic projekttel, és az nem hagyta jóvá.',
      ok: 'Jelentkezés megérkezett! Felveszlek a Google Play tesztelői listájára, és e-mailben elküldöm az útmutatót.', dup: 'Ez az e-mail-cím már regisztrálva van.',
      gmail: '@gmail.com címet használj: a Google Play-teszt csak a telefon Google-fiókjával működik.', erro: 'A jelentkezés nem sikerült. Ellenőrizd a nevet és az e-mail-címet, és próbáld újra; ha nem megy, írj a kapcsolat oldalon.',
      empty: 'Még nincsenek mérések. A térkép akkor kezd megtelni, amikor a tesztelők használják az alkalmazást.', dataError: 'A lefedettség most nem tölthető be. Próbáld újra kicsit később.', mapError: 'A térkép nem tölthető be.', tooMany: 'Túl sok terület van a képernyőn. Nagyíts rá, hogy mindet lásd.',
      popSnr: 'Átlagos SNR', popRssi: 'Átlagos RSSI',
      b1: 'Csak figyel: nem ad, és nem foglalja a csatornát', b2: 'A jelet (RSSI és SNR) a telefon helyén jelöli', b3: 'A hivatalos Meshtastic alkalmazás mellett is működik', b4: 'Magától újracsatlakozik a rádióhoz', b5: 'Kikapcsolt képernyővel is fut', b6: 'Internet nélkül tárol, és később küld', b7: 'Meshtastic rádió és Android 8 vagy újabb szükséges', period: 'Időszak', pAll: 'Teljes időszak', pToday: 'Ma', p7: 'Elmúlt 7 nap', p30: 'Elmúlt 30 nap', pDates: 'Dátumok kiválasztása', pFrom: 'Ettől', pTo: 'Eddig', emptyPeriod: 'Ebben az időszakban nincs rögzített lefedettség.',
      fPreset: 'Rádióbeállítás', fpAll: 'Mind', fpCustom: 'Egyéni', fpOther: 'Egyéb', fSignal: 'Jel', fsAll: 'Közvetlen és ismételt', fsDirect: 'Csak közvetlen', fsRepeated: 'Csak ismételt', silent: 'Semmi sem hallatszott', silentInfo: 'Itt legalább 10 percig semmi sem hallatszott. Ez a lefedettség hiányára utal, de nem bizonyítja.'
    },
    tr: {
      title: 'PT2VHF Mesh Mapper — ortak LoRa kapsama haritası', desc: 'Meshtastic telsizinizin ağı nerede aldığını kaydeden ve diğer kullanıcılarla birlikte kapsama ısı haritası oluşturan Android uygulaması. Test etmek için kaydolun.',
      home: 'Ana sayfa', lead: 'Meshtastic ağının gerçekte nereye ulaştığını öğrenin. Uygulama telsizinize bağlı kalır, ağı aldığı yerleri kaydeder ve diğer kullanıcılarla birlikte bir kapsama haritası oluşturur.',
      cta: 'Test etmek istiyorum', seeMap: 'Haritayı gör', features: 'Özellikler',
      testTitle: 'Test kullanıcısı olun', testIntro: 'Uygulama, herkese açılmadan önce kapalı test gerektiren <strong>Google Play</strong> üzerinden dağıtılacak. Telefonunuzdaki Google hesabının e-postasını bırakın, sizi listeye ekleyeyim.',
      email: 'Google hesabı e-postası', name: 'Ad',
      privacy: 'E-postanız yalnızca test kullanıcısı listesi ve talimatların gönderimi için kullanılır. <a href="/privacidade-meshmapper">Gizlilik politikasına</a> bakın.',
      mapTitle: 'Kapsama haritası', mapIntro: 'Uygulama kullanıcılarının Meshtastic ağını aldığı yerler. Sinyali görmek için renkli bir alana dokunun.',
      people: 'Son 30 gündeki katkıda bulunanlar', cells: 'kapsama olan alan', samples: 'kaydedilen alım', last: 'son alım', weak: 'Zayıf sinyal', strong: 'Güçlü sinyal', scale: '(ortalama SNR, −20 ile +10 dB arası)',
      blank: 'Renksiz alan, orada kimsenin ölçüm yapmadığı anlamına gelir; kapsama olmadığı anlamına gelmez.',
      mapPrivacy: 'Harita yalnızca yaklaşık 110 metrelik alanların günlük toplamlarını tutar. Site rotanızı, tam konumunuzu, düğümünüzü veya mesaj içeriklerini saklamaz ve verileri kimin gönderdiğini belirtmeden gösterir.',
      tm: 'Meshtastic®, Meshtastic LLC’nin tescilli markasıdır. Bu uygulama Meshtastic projesine bağlı değildir ve onun tarafından onaylanmamıştır.',
      ok: 'Kaydınız alındı! Sizi Google Play test kullanıcıları listesine ekleyip talimatları e-postayla göndereceğim.', dup: 'Bu e-posta zaten kayıtlı.',
      gmail: '@gmail.com adresi kullanın: Google Play testi yalnızca telefonun Google hesabıyla çalışır.', erro: 'Kayıt yapılamadı. Adı ve e-postayı kontrol edip yeniden deneyin; sürerse iletişim sayfasından yazın.',
      empty: 'Henüz ölçüm yok. Test kullanıcıları uygulamayı kullandıkça harita dolmaya başlayacak.', dataError: 'Kapsama şu anda yüklenemedi. Biraz sonra yeniden deneyin.', mapError: 'Harita yüklenemedi.', tooMany: 'Bu ekranda çok fazla alan var. Hepsini görmek için yakınlaştırın.',
      popSnr: 'Ortalama SNR', popRssi: 'Ortalama RSSI',
      b1: 'Yalnızca dinler: yayın yapmaz ve kanalı meşgul etmez', b2: 'Sinyali (RSSI ve SNR) telefonun bulunduğu yerde işaretler', b3: 'Resmî Meshtastic uygulamasıyla birlikte çalışır', b4: 'Telsizinize kendiliğinden yeniden bağlanır', b5: 'Ekran kapalıyken çalışmayı sürdürür', b6: 'İnternet yokken saklar, sonra gönderir', b7: 'Meshtastic telsiz ve Android 8 veya üstü gerekir', period: 'Dönem', pAll: 'Tüm zamanlar', pToday: 'Bugün', p7: 'Son 7 gün', p30: 'Son 30 gün', pDates: 'Tarih seç', pFrom: 'Başlangıç', pTo: 'Bitiş', emptyPeriod: 'Bu dönemde kayıtlı kapsama yok.',
      fPreset: 'Telsiz ayarı', fpAll: 'Tümü', fpCustom: 'Özel', fpOther: 'Diğer', fSignal: 'Sinyal', fsAll: 'Doğrudan ve tekrarlanan', fsDirect: 'Yalnızca doğrudan', fsRepeated: 'Yalnızca tekrarlanan', silent: 'Hiçbir şey duyulmadı', silentInfo: 'Burada en az 10 dakika boyunca hiçbir şey duyulmadı. Bu, kapsama olmadığını düşündürür ama kanıtlamaz.'
    },
    cs: {
      title: 'PT2VHF Mesh Mapper — společná mapa pokrytí LoRa', desc: 'Aplikace pro Android, která zaznamenává, kde vaše rádio Meshtastic přijímá síť, a s ostatními uživateli vytváří teplotní mapu pokrytí. Přihlaste se k testování.',
      home: 'Domů', lead: 'Zjistěte, kam síť Meshtastic skutečně dosáhne. Aplikace zůstává připojená k vašemu rádiu, zaznamenává místa, kde přijalo síť, a s ostatními uživateli vytváří mapu pokrytí.',
      cta: 'Chci testovat', seeMap: 'Zobrazit mapu', features: 'Funkce',
      testTitle: 'Staňte se testerem', testIntro: 'Aplikace bude dostupná na <strong>Google Play</strong>, kde je před zpřístupněním všem nutný uzavřený test. Zadejte e-mail účtu Google v telefonu a přidám vás na seznam.',
      email: 'E-mail účtu Google', name: 'Jméno',
      privacy: 'Váš e-mail slouží jen pro seznam testerů a zaslání pokynů. Viz <a href="/privacidade-meshmapper">zásady ochrany soukromí</a>.',
      mapTitle: 'Mapa pokrytí', mapIntro: 'Kde uživatelé aplikace přijali síť Meshtastic. Klepnutím na barevnou oblast zobrazíte signál.',
      people: 'Přispěvatelé za posledních 30 dní', cells: 'oblasti s pokrytím', samples: 'zaznamenané příjmy', last: 'poslední příjem', weak: 'Slabý signál', strong: 'Silný signál', scale: '(průměrné SNR, od −20 do +10 dB)',
      blank: 'Oblast bez barvy znamená, že tam nikdo neměřil, ne že chybí pokrytí.',
      mapPrivacy: 'Mapa uchovává jen součty pro oblasti o velikosti asi 110 metrů a pro každý den. Web neukládá vaši trasu, přesnou polohu, uzel ani obsah zpráv a zobrazuje data bez uvedení, kdo je odeslal.',
      tm: 'Meshtastic® je registrovaná ochranná známka společnosti Meshtastic LLC. Tato aplikace není s projektem Meshtastic spojena ani jím schválena.',
      ok: 'Přihláška přijata! Přidám vás na seznam testerů na Google Play a pošlu pokyny e-mailem.', dup: 'Tento e-mail je už přihlášen.',
      gmail: 'Použijte adresu @gmail.com: test na Google Play funguje jen s účtem Google v telefonu.', erro: 'Přihlášení se nezdařilo. Zkontrolujte jméno a e-mail a zkuste to znovu; pokud potíže trvají, napište přes stránku kontaktu.',
      empty: 'Zatím tu nejsou žádná měření. Mapa se začne plnit, až testeři použijí aplikaci.', dataError: 'Pokrytí se teď nepodařilo načíst. Zkuste to za chvíli znovu.', mapError: 'Mapu se nepodařilo načíst.', tooMany: 'Na obrazovce je příliš mnoho oblastí. Přibližte mapu, abyste viděli všechny.',
      popSnr: 'Průměrné SNR', popRssi: 'Průměrné RSSI',
      b1: 'Jen poslouchá: nic nevysílá a nezabírá kanál', b2: 'Označuje signál (RSSI a SNR) v místě, kde je telefon', b3: 'Funguje spolu s oficiální aplikací Meshtastic', b4: 'Sama se znovu připojí k rádiu', b5: 'Pokračuje i s vypnutou obrazovkou', b6: 'Bez internetu ukládá a odešle později', b7: 'Vyžaduje rádio Meshtastic a Android 8 nebo novější', period: 'Období', pAll: 'Celé období', pToday: 'Dnes', p7: 'Posledních 7 dní', p30: 'Posledních 30 dní', pDates: 'Vybrat data', pFrom: 'Od', pTo: 'Do', emptyPeriod: 'V tomto období není zaznamenáno žádné pokrytí.',
      fPreset: 'Nastavení rádia', fpAll: 'Všechna', fpCustom: 'Vlastní', fpOther: 'Jiné', fSignal: 'Signál', fsAll: 'Přímý a opakovaný', fsDirect: 'Jen přímý', fsRepeated: 'Jen opakovaný', silent: 'Nic neslyšeno', silentInfo: 'Nejméně 10 minut zde nebylo nic slyšet. Naznačuje to chybějící pokrytí, ale nedokazuje ho.'
    },
    id: {
      title: 'PT2VHF Mesh Mapper — peta cakupan LoRa bersama', desc: 'Aplikasi Android yang mencatat di mana radio Meshtastic Anda menerima jaringan dan membuat peta panas cakupan bersama pengguna lain. Daftar untuk mengujinya.',
      home: 'Beranda', lead: 'Ketahui sejauh mana jaringan Meshtastic benar-benar menjangkau. Aplikasi tetap terhubung ke radio Anda, mencatat tempat radio menerima jaringan, dan membuat peta cakupan bersama pengguna lain.',
      cta: 'Saya ingin menguji', seeMap: 'Lihat peta', features: 'Fitur',
      testTitle: 'Jadi penguji', testIntro: 'Aplikasi akan didistribusikan lewat <strong>Google Play</strong>, yang mewajibkan pengujian tertutup sebelum dibuka untuk semua. Tinggalkan email akun Google di ponsel Anda dan saya akan memasukkan Anda ke daftar.',
      email: 'Email akun Google', name: 'Nama',
      privacy: 'Email Anda hanya dipakai untuk daftar penguji dan pengiriman petunjuk. Lihat <a href="/privacidade-meshmapper">kebijakan privasi</a>.',
      mapTitle: 'Peta cakupan', mapIntro: 'Tempat pengguna aplikasi menerima jaringan Meshtastic. Ketuk area berwarna untuk melihat sinyal.',
      people: 'Kontributor dalam 30 hari terakhir', cells: 'area dengan cakupan', samples: 'penerimaan tercatat', last: 'penerimaan terakhir', weak: 'Sinyal lemah', strong: 'Sinyal kuat', scale: '(SNR rata-rata, dari −20 sampai +10 dB)',
      blank: 'Area tanpa warna berarti belum ada yang mengukur di sana, bukan berarti tidak ada cakupan.',
      mapPrivacy: 'Peta hanya menyimpan total untuk area sekitar 110 meter dan setiap hari. Situs tidak menyimpan rute, posisi persis, node, atau isi pesan Anda, dan menampilkan data tanpa menyebut pengirimnya.',
      tm: 'Meshtastic® adalah merek dagang terdaftar milik Meshtastic LLC. Aplikasi ini tidak berafiliasi dengan atau didukung oleh proyek Meshtastic.',
      ok: 'Pendaftaran diterima! Saya akan memasukkan Anda ke daftar penguji Google Play dan mengirim petunjuk lewat email.', dup: 'Email ini sudah terdaftar.',
      gmail: 'Gunakan alamat @gmail.com: pengujian Google Play hanya berfungsi dengan akun Google di ponsel.', erro: 'Pendaftaran gagal. Periksa nama dan email, lalu coba lagi; jika masih gagal, hubungi saya lewat halaman kontak.',
      empty: 'Belum ada pengukuran. Peta akan mulai terisi saat penguji memakai aplikasi.', dataError: 'Cakupan tidak dapat dimuat sekarang. Coba lagi sebentar lagi.', mapError: 'Peta tidak dapat dimuat.', tooMany: 'Terlalu banyak area di layar ini. Perbesar peta untuk melihat semuanya.',
      popSnr: 'SNR rata-rata', popRssi: 'RSSI rata-rata',
      b1: 'Hanya mendengarkan: tidak memancar dan tidak memakai kanal', b2: 'Menandai sinyal (RSSI dan SNR) di tempat ponsel berada', b3: 'Berfungsi bersama aplikasi resmi Meshtastic', b4: 'Tersambung kembali ke radio Anda secara otomatis', b5: 'Tetap berjalan saat layar mati', b6: 'Tanpa internet, menyimpan lalu mengirim nanti', b7: 'Memerlukan radio Meshtastic dan Android 8 atau lebih baru', period: 'Periode', pAll: 'Semua waktu', pToday: 'Hari ini', p7: '7 hari terakhir', p30: '30 hari terakhir', pDates: 'Pilih tanggal', pFrom: 'Dari', pTo: 'Sampai', emptyPeriod: 'Tidak ada cakupan tercatat pada periode ini.',
      fPreset: 'Pengaturan radio', fpAll: 'Semua', fpCustom: 'Kustom', fpOther: 'Lainnya', fSignal: 'Sinyal', fsAll: 'Langsung dan diulang', fsDirect: 'Hanya langsung', fsRepeated: 'Hanya diulang', silent: 'Tidak terdengar apa pun', silentInfo: 'Tidak terdengar apa pun di sini selama sedikitnya 10 menit. Ini menandakan mungkin tidak ada cakupan, tetapi tidak membuktikannya.'
    },
    th: {
      title: 'PT2VHF Mesh Mapper — แผนที่ความครอบคลุม LoRa ร่วมกัน', desc: 'แอป Android ที่บันทึกจุดที่วิทยุ Meshtastic ของคุณรับเครือข่ายได้ และสร้างแผนที่ความร้อนของความครอบคลุมร่วมกับผู้ใช้คนอื่น สมัครเพื่อทดสอบ',
      home: 'หน้าแรก', lead: 'ค้นหาว่าเครือข่าย Meshtastic ไปถึงที่ใดจริง ๆ แอปเชื่อมต่อกับวิทยุของคุณไว้ตลอด บันทึกจุดที่รับเครือข่ายได้ และสร้างแผนที่ความครอบคลุมร่วมกับผู้ใช้คนอื่น',
      cta: 'ฉันต้องการทดสอบ', seeMap: 'ดูแผนที่', features: 'คุณสมบัติ',
      testTitle: 'มาเป็นผู้ทดสอบ', testIntro: 'แอปจะเผยแพร่ผ่าน <strong>Google Play</strong> ซึ่งกำหนดให้มีการทดสอบแบบปิดก่อนเปิดให้ทุกคน ฝากอีเมลบัญชี Google ในโทรศัพท์ของคุณไว้ แล้วฉันจะเพิ่มคุณในรายชื่อ',
      email: 'อีเมลบัญชี Google', name: 'ชื่อ',
      privacy: 'อีเมลของคุณใช้เฉพาะสำหรับรายชื่อผู้ทดสอบและส่งคำแนะนำ ดู<a href="/privacidade-meshmapper">นโยบายความเป็นส่วนตัว</a>',
      mapTitle: 'แผนที่ความครอบคลุม', mapIntro: 'จุดที่ผู้ใช้แอปรับเครือข่าย Meshtastic ได้ แตะบริเวณที่มีสีเพื่อดูสัญญาณ',
      people: 'ผู้ร่วมส่งข้อมูลใน 30 วันที่ผ่านมา', cells: 'พื้นที่ที่มีความครอบคลุม', samples: 'จำนวนการรับที่บันทึก', last: 'การรับล่าสุด', weak: 'สัญญาณอ่อน', strong: 'สัญญาณแรง', scale: '(SNR เฉลี่ย ตั้งแต่ −20 ถึง +10 dB)',
      blank: 'พื้นที่ที่ไม่มีสีหมายความว่ายังไม่มีใครวัดที่นั่น ไม่ได้หมายความว่าไม่มีสัญญาณ',
      mapPrivacy: 'แผนที่เก็บเฉพาะผลรวมรายวันของพื้นที่ประมาณ 110 เมตร เว็บไซต์ไม่เก็บเส้นทาง ตำแหน่งที่แน่นอน โหนด หรือเนื้อหาข้อความของคุณ และแสดงข้อมูลโดยไม่บอกว่าใครเป็นผู้ส่ง',
      tm: 'Meshtastic® เป็นเครื่องหมายการค้าจดทะเบียนของ Meshtastic LLC แอปนี้ไม่มีส่วนเกี่ยวข้องกับหรือได้รับการรับรองจากโครงการ Meshtastic',
      ok: 'ได้รับการสมัครแล้ว! ฉันจะเพิ่มคุณในรายชื่อผู้ทดสอบของ Google Play และส่งคำแนะนำทางอีเมล', dup: 'อีเมลนี้สมัครไว้แล้ว',
      gmail: 'ใช้อีเมล @gmail.com: การทดสอบของ Google Play ใช้ได้เฉพาะกับบัญชี Google ในโทรศัพท์', erro: 'สมัครไม่สำเร็จ ตรวจสอบชื่อและอีเมลแล้วลองอีกครั้ง หากยังไม่ได้ โปรดติดต่อผ่านหน้าติดต่อ',
      empty: 'ยังไม่มีผลการวัด แผนที่จะเริ่มมีข้อมูลเมื่อผู้ทดสอบใช้แอป', dataError: 'ยังโหลดข้อมูลความครอบคลุมไม่ได้ในขณะนี้ โปรดลองอีกครั้งในอีกสักครู่', mapError: 'โหลดแผนที่ไม่ได้', tooMany: 'มีพื้นที่มากเกินไปในหน้าจอนี้ ซูมเข้าเพื่อดูทั้งหมด',
      popSnr: 'SNR เฉลี่ย', popRssi: 'RSSI เฉลี่ย',
      b1: 'รับฟังอย่างเดียว ไม่ส่งสัญญาณและไม่ใช้ช่องสัญญาณ', b2: 'ทำเครื่องหมายสัญญาณ (RSSI และ SNR) ณ จุดที่โทรศัพท์อยู่', b3: 'ใช้คู่กับแอปทางการของ Meshtastic ได้', b4: 'เชื่อมต่อวิทยุของคุณใหม่เอง', b5: 'ทำงานต่อเมื่อปิดหน้าจอ', b6: 'เมื่อไม่มีอินเทอร์เน็ตจะเก็บไว้แล้วส่งภายหลัง', b7: 'ต้องมีวิทยุ Meshtastic และ Android 8 ขึ้นไป', period: 'ช่วงเวลา', pAll: 'ทั้งหมด', pToday: 'วันนี้', p7: '7 วันล่าสุด', p30: '30 วันล่าสุด', pDates: 'เลือกวันที่', pFrom: 'ตั้งแต่', pTo: 'ถึง', emptyPeriod: 'ไม่มีความครอบคลุมที่บันทึกในช่วงเวลานี้',
      fPreset: 'การตั้งค่าวิทยุ', fpAll: 'ทั้งหมด', fpCustom: 'กำหนดเอง', fpOther: 'อื่น ๆ', fSignal: 'สัญญาณ', fsAll: 'โดยตรงและทวนซ้ำ', fsDirect: 'เฉพาะโดยตรง', fsRepeated: 'เฉพาะทวนซ้ำ', silent: 'ไม่ได้ยินสัญญาณ', silentInfo: 'ไม่ได้ยินสัญญาณใดที่นี่อย่างน้อย 10 นาที อาจหมายถึงไม่มีความครอบคลุม แต่ไม่ได้เป็นการพิสูจน์'
    }
  };

  var els = Array.prototype.slice.call(document.querySelectorAll('[data-mm-i18n]'));
  els.forEach(function (el) { PT[el.getAttribute('data-mm-i18n')] = el.innerHTML; });
  var meta = document.querySelector('meta[name="description"]');
  PT.title = document.title; PT.desc = meta.content;
  T.pt = PT;

  var lang = '';
  window.MESHMAPPER_T = function (key) { return T[lang][key] || PT[key]; };
  function apply() {
    var next = String(document.documentElement.lang || 'pt').toLowerCase().split('-')[0];
    if (!T[next]) next = 'en';
    if (next === lang) return;
    lang = next;
    var t = window.MESHMAPPER_T;
    document.title = t('title'); meta.content = t('desc');
    els.forEach(function (el) { el.innerHTML = t(el.getAttribute('data-mm-i18n')); });
    document.querySelector('.testers-form input[name=lang]').value = lang;
    document.dispatchEvent(new Event('meshmapper-lang'));
  }
  apply();
  new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
})();
