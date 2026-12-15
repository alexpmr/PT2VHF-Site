/* PT2VHF — traduções da seção Google Play / testadores / iOS das páginas /aprs-android e /speed.
   O main.js troca o idioma sem recarregar; aqui reaplicamos quando <html lang> muda. */
(function () {
  var PLAY = "https://play.google.com/intl/en_us/badges/static/images/badges/";
  var T = {
    pt: {
      videoTitle: "Veja o app em ação", videoIntro: "Um passeio pelo PT2VHF APRS Client para Android: mapa, estações, mensagens, beacon e conexão com o rádio.", videoLink: "Assistir no YouTube", videoFrameTitle: "Vídeo de apresentação do PT2VHF APRS Client para Android",
      badge: "pt-br", badgeAlt: "Disponível no Google Play",
      heroNotice: 'Novidade: daqui para frente o app se chama <strong>PT2VHF APRS Client</strong> e as novas versões para Android serão distribuídas somente pelo <strong>Google Play</strong>. Cadastre-se abaixo para testar antes de todos.',
      playTitle: "Disponível no Google Play (teste fechado)",
      playIntro: "As versões do PT2VHF APRS Client para Android agora são distribuídas somente pelo <strong>Google Play</strong>, com atualização automática pela loja. O app está em teste fechado: se o seu e-mail já está na lista de testadores, toque no selo, entre como testador e instale pela Play Store. Se ainda não está, cadastre-se abaixo. Quem já usa o APK pode instalar a versão da loja por cima, sem perder as configurações.",
      playNote: "Algum problema para instalar ou entrar no teste? Fale comigo pelo <a href=\"/contato\">formulário de contato</a> ou pelo e-mail <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Quero testar as novas versões",
      testersIntro: "O Google Play exige um teste fechado antes de liberar o app para todos. Deixe seu e-mail (de preferência o da sua conta Google, usada no Play) e eu incluo você na lista de testadores.",
      emailLabel: "E-mail da conta Google", callLabel: "Indicativo (opcional)", submit: "Quero testar",
      privacyNote: 'Seu e-mail é usado só para o teste do Google Play. Veja a <a href="/privacidade">política de privacidade</a>.',
      step1N: "Passo 1", step1Title: "Cadastre o e-mail da sua conta Google",
      step2N: "Passo 2", step2Title: "Entre no teste e instale pelo Google Play",
      step2List: "<li>Espere a confirmação de que seu e-mail entrou na lista de testadores (pode levar algumas horas).</li><li>No celular, toque no selo abaixo usando a <strong>mesma conta Google</strong> que você cadastrou.</li><li>Toque em <strong>\"Torne-se um testador\"</strong> (em alguns casos aparece em inglês: \"Become a tester\").</li><li>Toque em <strong>\"Baixe no Google Play\"</strong> e depois em <strong>\"Instalar\"</strong>.</li>",
      step2Help: "Se o Google Play disser que o app não está disponível, você ainda não está na lista ou entrou com outra conta Google: volte ao Passo 1.",
      ok: "Cadastro recebido! Vou incluir seu e-mail na lista de testadores; depois é só seguir o Passo 2 e tocar no selo do Google Play abaixo.",
      dup: "Este e-mail já está cadastrado.", erro: "Não foi possível cadastrar. Confira o e-mail e tente de novo.", gmail: "Use um e-mail @gmail.com: o teste no Google Play só funciona com a conta Google do celular.",
      iosTitle: "iPhone e iPad (iOS)",
      iosP1: 'Versão nativa para iOS 17 ou mais novo, em fase de testes: mapa (padrão, escuro, satélite e híbrido), APRS-IS, estações, mensagens com confirmação, beacon por GPS com rastreador e TNC KISS por <strong>Bluetooth LE</strong>. TNCs Bluetooth clássico (SPP), USB e modem por áudio não funcionam no iPhone.',
      iosP2: 'A Apple não permite instalar aplicativos baixados de sites, como o APK do Android. A versão iOS será distribuída pelo <strong>TestFlight</strong> (beta gratuito da Apple) e o link de instalação aparecerá aqui assim que o teste for liberado.',
      creditsTitle: "Colaboradores e apoiadores",
      creditsText: "Obrigado a quem testa, sugere melhorias e apoia o PT2VHF APRS Client. Colaboradores: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK e PY6TL</strong>. Apoiador: <strong>PY4XV</strong>."
    },
    en: {
      videoTitle: "See the app in action", videoIntro: "A tour of PT2VHF APRS Client for Android: map, stations, messages, beacon and radio connection.", videoLink: "Watch on YouTube", videoFrameTitle: "PT2VHF APRS Client for Android overview video",
      badge: "en", badgeAlt: "Get it on Google Play",
      heroNotice: 'New: from now on the app is called <strong>PT2VHF APRS Client</strong> and new Android versions will be distributed only through <strong>Google Play</strong>. Sign up below to test them first.',
      playTitle: "Available on Google Play (closed test)",
      playIntro: "PT2VHF APRS Client for Android is now distributed only through <strong>Google Play</strong>, with automatic updates from the store. The app is in a closed test: if your e-mail is already on the tester list, tap the badge, become a tester and install it from the Play Store. If not, sign up below. If you already use the APK, the store version installs over it and keeps your settings.",
      playNote: "Any trouble installing or joining the test? Contact me through the <a href=\"/contato\">contact form</a> or by e-mail at <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "I want to test new versions",
      testersIntro: "Google Play requires a closed test before releasing the app to everyone. Leave your e-mail (preferably the one of the Google account you use on Play) and I will add you to the tester list.",
      emailLabel: "Google account e-mail", callLabel: "Callsign (optional)", submit: "I want to test",
      privacyNote: 'Your e-mail is used only for the Google Play test. See the <a href="/privacidade">privacy policy</a>.',
      step1N: "Step 1", step1Title: "Sign up with your Google account e-mail",
      step2N: "Step 2", step2Title: "Join the test and install from Google Play",
      step2List: "<li>Wait for the confirmation that your e-mail is on the tester list (it may take a few hours).</li><li>On your phone, tap the badge below using the <strong>same Google account</strong> you signed up with.</li><li>Tap <strong>\"Become a tester\"</strong>.</li><li>Tap <strong>\"Download it on Google Play\"</strong> and then <strong>\"Install\"</strong>.</li>",
      step2Help: "If Google Play says the app is not available, you are not on the list yet or you are signed in with another Google account: go back to Step 1.",
      ok: "Sign-up received! I will add your e-mail to the tester list; then just follow Step 2 and tap the Google Play badge below.",
      dup: "This e-mail is already registered.", erro: "Could not sign you up. Check the e-mail and try again.", gmail: "Please use a @gmail.com address: the Google Play test only works with the Google account on your phone.",
      iosTitle: "iPhone and iPad (iOS)",
      iosP1: 'Native version for iOS 17 or newer, in testing: map (standard, dark, satellite and hybrid), APRS-IS, stations, messages with acknowledgement, GPS beacon with tracker and KISS TNC over <strong>Bluetooth LE</strong>. Classic Bluetooth (SPP), USB and audio-modem TNCs do not work on the iPhone.',
      iosP2: 'Apple does not allow installing apps downloaded from websites, like the Android APK. The iOS version will be distributed through <strong>TestFlight</strong> (Apple\'s free beta program) and the install link will appear here as soon as the test opens.',
      creditsTitle: "Contributors and supporters",
      creditsText: "Thanks to everyone who tests, suggests improvements and supports PT2VHF APRS Client. Contributors: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK and PY6TL</strong>. Supporter: <strong>PY4XV</strong>."
    },
    es: {
      videoTitle: "Mira la app en acción", videoIntro: "Un recorrido por PT2VHF APRS Client para Android: mapa, estaciones, mensajes, baliza y conexión con la radio.", videoLink: "Ver en YouTube", videoFrameTitle: "Vídeo de presentación de PT2VHF APRS Client para Android",
      badge: "es", badgeAlt: "Disponible en Google Play",
      heroNotice: 'Novedad: a partir de ahora la app se llama <strong>PT2VHF APRS Client</strong> y las nuevas versiones para Android se distribuirán solo a través de <strong>Google Play</strong>. Regístrate abajo para probarlas antes que nadie.',
      playTitle: "Disponible en Google Play (prueba cerrada)",
      playIntro: "PT2VHF APRS Client para Android ahora se distribuye solo a través de <strong>Google Play</strong>, con actualización automática desde la tienda. La app está en prueba cerrada: si tu correo ya está en la lista de testers, toca la insignia, hazte tester e instálala desde Play Store. Si no lo está, regístrate abajo. Si ya usas el APK, la versión de la tienda se instala encima sin perder la configuración.",
      playNote: "¿Algún problema para instalar o entrar en la prueba? Escríbeme por el <a href=\"/contato\">formulario de contacto</a> o al correo <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Quiero probar las nuevas versiones",
      testersIntro: "Google Play exige una prueba cerrada antes de liberar la app para todos. Deja tu correo (preferiblemente el de tu cuenta de Google usada en Play) y te incluiré en la lista de testers.",
      emailLabel: "Correo de la cuenta de Google", callLabel: "Indicativo (opcional)", submit: "Quiero probar",
      privacyNote: 'Tu correo se usa solo para la prueba de Google Play. Consulta la <a href="/privacidade">política de privacidad</a>.',
      step1N: "Paso 1", step1Title: "Registra el correo de tu cuenta de Google",
      step2N: "Paso 2", step2Title: "Únete a la prueba e instala desde Google Play",
      step2List: "<li>Espera la confirmación de que tu correo está en la lista de testers (puede tardar algunas horas).</li><li>En el celular, toca la insignia de abajo con la <strong>misma cuenta de Google</strong> que registraste.</li><li>Toca <strong>\"Convertirse en tester\"</strong> (a veces aparece en inglés: \"Become a tester\").</li><li>Toca <strong>\"Descargar en Google Play\"</strong> y luego <strong>\"Instalar\"</strong>.</li>",
      step2Help: "Si Google Play dice que la app no está disponible, todavía no estás en la lista o entraste con otra cuenta de Google: vuelve al Paso 1.",
      ok: "¡Registro recibido! Incluiré tu correo en la lista de testers; después solo sigue el Paso 2 y toca la insignia de Google Play de abajo.",
      dup: "Este correo ya está registrado.", erro: "No se pudo registrar. Revisa el correo e inténtalo de nuevo.", gmail: "Usa un correo @gmail.com: la prueba en Google Play solo funciona con la cuenta de Google del teléfono.",
      iosTitle: "iPhone y iPad (iOS)",
      iosP1: 'Versión nativa para iOS 17 o posterior, en pruebas: mapa (estándar, oscuro, satélite e híbrido), APRS-IS, estaciones, mensajes con confirmación, baliza por GPS con rastreador y TNC KISS por <strong>Bluetooth LE</strong>. Los TNC Bluetooth clásico (SPP), USB y módem de audio no funcionan en el iPhone.',
      iosP2: 'Apple no permite instalar apps descargadas de sitios web, como el APK de Android. La versión iOS se distribuirá por <strong>TestFlight</strong> (beta gratuita de Apple) y el enlace de instalación aparecerá aquí en cuanto se abra la prueba.',
      creditsTitle: "Colaboradores y apoyos",
      creditsText: "Gracias a quienes prueban, sugieren mejoras y apoyan PT2VHF APRS Client. Colaboradores: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK y PY6TL</strong>. Apoyo: <strong>PY4XV</strong>."
    },
    fr: {
      videoTitle: "Découvrez l’application en action", videoIntro: "Une visite de PT2VHF APRS Client pour Android : carte, stations, messages, balise et connexion à la radio.", videoLink: "Regarder sur YouTube", videoFrameTitle: "Vidéo de présentation de PT2VHF APRS Client pour Android",
      badge: "fr", badgeAlt: "Disponible sur Google Play",
      heroNotice: 'Nouveau : désormais l\'application s\'appelle <strong>PT2VHF APRS Client</strong> et les nouvelles versions Android seront distribuées uniquement via <strong>Google Play</strong>. Inscrivez-vous ci-dessous pour les tester en avant-première.',
      playTitle: "Disponible sur Google Play (test fermé)",
      playIntro: "PT2VHF APRS Client pour Android est désormais distribué uniquement via <strong>Google Play</strong>, avec mise à jour automatique par la boutique. L'app est en test fermé : si votre e-mail figure déjà sur la liste des testeurs, touchez le badge, devenez testeur et installez-la depuis le Play Store. Sinon, inscrivez-vous ci-dessous. Si vous utilisez déjà l'APK, la version de la boutique s'installe par-dessus en conservant vos réglages.",
      playNote: "Un problème pour installer ou rejoindre le test ? Contactez-moi via le <a href=\"/contato\">formulaire de contact</a> ou par e-mail à <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Je veux tester les nouvelles versions",
      testersIntro: "Google Play exige un test fermé avant de publier l'app pour tous. Laissez votre e-mail (de préférence celui de votre compte Google utilisé sur Play) et je vous ajouterai à la liste des testeurs.",
      emailLabel: "E-mail du compte Google", callLabel: "Indicatif (facultatif)", submit: "Je veux tester",
      privacyNote: 'Votre e-mail sert uniquement au test Google Play. Consultez la <a href="/privacidade">politique de confidentialité</a>.',
      step1N: "Étape 1", step1Title: "Inscrivez l'e-mail de votre compte Google",
      step2N: "Étape 2", step2Title: "Rejoignez le test et installez depuis Google Play",
      step2List: "<li>Attendez la confirmation que votre e-mail figure sur la liste des testeurs (cela peut prendre quelques heures).</li><li>Sur le téléphone, touchez le badge ci-dessous avec le <strong>même compte Google</strong> que celui inscrit.</li><li>Touchez <strong>\"Devenir testeur\"</strong> (parfois affiché en anglais : \"Become a tester\").</li><li>Touchez <strong>\"Télécharger sur Google Play\"</strong> puis <strong>\"Installer\"</strong>.</li>",
      step2Help: "Si Google Play indique que l'app n'est pas disponible, vous n'êtes pas encore sur la liste ou vous êtes connecté avec un autre compte Google : revenez à l'Étape 1.",
      ok: "Inscription reçue ! J'ajouterai votre e-mail à la liste des testeurs ; il suffira ensuite de suivre l'Étape 2 et de toucher le badge Google Play ci-dessous.",
      dup: "Cet e-mail est déjà inscrit.", erro: "Inscription impossible. Vérifiez l'e-mail et réessayez.", gmail: "Utilisez une adresse @gmail.com : le test Google Play ne fonctionne qu'avec le compte Google du téléphone.",
      iosTitle: "iPhone et iPad (iOS)",
      iosP1: 'Version native pour iOS 17 ou plus récent, en test : carte (standard, sombre, satellite et hybride), APRS-IS, stations, messages avec accusé de réception, balise GPS avec suivi et TNC KISS en <strong>Bluetooth LE</strong>. Les TNC Bluetooth classique (SPP), USB et modem audio ne fonctionnent pas sur l\'iPhone.',
      iosP2: 'Apple ne permet pas d\'installer des applications téléchargées depuis des sites, comme l\'APK Android. La version iOS sera distribuée via <strong>TestFlight</strong> (bêta gratuite d\'Apple) et le lien d\'installation apparaîtra ici dès l\'ouverture du test.',
      creditsTitle: "Contributeurs et soutiens",
      creditsText: "Merci à tous ceux qui testent, proposent des améliorations et soutiennent PT2VHF APRS Client. Contributeurs : <strong>PU2PYC, PP5AU, PU2MUS, PP5PK et PY6TL</strong>. Soutien : <strong>PY4XV</strong>."
    },
    de: {
      videoTitle: "Die App in Aktion", videoIntro: "Ein Rundgang durch PT2VHF APRS Client für Android: Karte, Stationen, Nachrichten, Bake und Funkgeräteverbindung.", videoLink: "Auf YouTube ansehen", videoFrameTitle: "Vorstellungsvideo von PT2VHF APRS Client für Android",
      badge: "de", badgeAlt: "Jetzt bei Google Play",
      heroNotice: 'Neu: Ab sofort heißt die App <strong>PT2VHF APRS Client</strong>, und neue Android-Versionen werden nur noch über <strong>Google Play</strong> verteilt. Melden Sie sich unten an, um sie als Erste zu testen.',
      playTitle: "Bei Google Play verfügbar (geschlossener Test)",
      playIntro: "PT2VHF APRS Client für Android wird jetzt nur noch über <strong>Google Play</strong> verteilt, mit automatischen Updates aus dem Store. Die App befindet sich im geschlossenen Test: Wenn Ihre E-Mail bereits auf der Testerliste steht, tippen Sie auf das Badge, werden Sie Tester und installieren Sie die App aus dem Play Store. Andernfalls melden Sie sich unten an. Wer bereits die APK nutzt, kann die Store-Version darüber installieren, die Einstellungen bleiben erhalten.",
      playNote: "Probleme bei der Installation oder beim Beitritt zum Test? Schreiben Sie mir über das <a href=\"/contato\">Kontaktformular</a> oder per E-Mail an <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Ich möchte neue Versionen testen",
      testersIntro: "Google Play verlangt einen geschlossenen Test, bevor die App für alle freigegeben wird. Hinterlassen Sie Ihre E-Mail (am besten die Ihres Google-Kontos für Play), und ich nehme Sie in die Testerliste auf.",
      emailLabel: "E-Mail des Google-Kontos", callLabel: "Rufzeichen (optional)", submit: "Ich möchte testen",
      privacyNote: 'Ihre E-Mail wird nur für den Google-Play-Test verwendet. Siehe <a href="/privacidade">Datenschutzerklärung</a>.',
      step1N: "Schritt 1", step1Title: "Melden Sie die E-Mail Ihres Google-Kontos an",
      step2N: "Schritt 2", step2Title: "Am Test teilnehmen und über Google Play installieren",
      step2List: "<li>Warten Sie auf die Bestätigung, dass Ihre E-Mail auf der Testerliste steht (kann einige Stunden dauern).</li><li>Tippen Sie auf dem Handy auf das Badge unten, mit <strong>demselben Google-Konto</strong>, das Sie angemeldet haben.</li><li>Tippen Sie auf <strong>\"Tester werden\"</strong> (manchmal auf Englisch: \"Become a tester\").</li><li>Tippen Sie auf <strong>\"Bei Google Play herunterladen\"</strong> und dann auf <strong>\"Installieren\"</strong>.</li>",
      step2Help: "Wenn Google Play meldet, dass die App nicht verfügbar ist, stehen Sie noch nicht auf der Liste oder sind mit einem anderen Google-Konto angemeldet: zurück zu Schritt 1.",
      ok: "Anmeldung erhalten! Ich nehme Ihre E-Mail in die Testerliste auf; danach einfach Schritt 2 folgen und unten auf das Google-Play-Badge tippen.",
      dup: "Diese E-Mail ist bereits registriert.", erro: "Anmeldung nicht möglich. Bitte E-Mail prüfen und erneut versuchen.", gmail: "Bitte eine @gmail.com-Adresse verwenden: Der Google-Play-Test funktioniert nur mit dem Google-Konto des Handys.",
      iosTitle: "iPhone und iPad (iOS)",
      iosP1: 'Native Version für iOS 17 oder neuer, im Test: Karte (Standard, dunkel, Satellit und Hybrid), APRS-IS, Stationen, Nachrichten mit Bestätigung, GPS-Bake mit Tracker und KISS-TNC über <strong>Bluetooth LE</strong>. TNCs mit klassischem Bluetooth (SPP), USB und Audio-Modem funktionieren auf dem iPhone nicht.',
      iosP2: 'Apple erlaubt keine Installation von Apps, die von Websites geladen werden, wie die Android-APK. Die iOS-Version wird über <strong>TestFlight</strong> (kostenlose Beta von Apple) verteilt; der Installationslink erscheint hier, sobald der Test startet.',
      creditsTitle: "Mitwirkende und Unterstützer",
      creditsText: "Danke an alle, die PT2VHF APRS Client testen, Verbesserungen vorschlagen und unterstützen. Mitwirkende: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK und PY6TL</strong>. Unterstützer: <strong>PY4XV</strong>."
    },
    it: {
      videoTitle: "Guarda l’app in azione", videoIntro: "Un tour di PT2VHF APRS Client per Android: mappa, stazioni, messaggi, beacon e collegamento alla radio.", videoLink: "Guarda su YouTube", videoFrameTitle: "Video di presentazione di PT2VHF APRS Client per Android",
      badge: "it", badgeAlt: "Disponibile su Google Play",
      heroNotice: 'Novità: d\'ora in poi l\'app si chiama <strong>PT2VHF APRS Client</strong> e le nuove versioni Android saranno distribuite solo tramite <strong>Google Play</strong>. Iscriviti qui sotto per provarle per primo.',
      playTitle: "Disponibile su Google Play (test chiuso)",
      playIntro: "PT2VHF APRS Client per Android ora è distribuito solo tramite <strong>Google Play</strong>, con aggiornamento automatico dallo store. L'app è in test chiuso: se la tua e-mail è già nella lista dei tester, tocca il badge, diventa tester e installala dal Play Store. Altrimenti, iscriviti qui sotto. Se usi già l'APK, la versione dello store si installa sopra mantenendo le impostazioni.",
      playNote: "Problemi a installare o a entrare nel test? Contattami tramite il <a href=\"/contato\">modulo di contatto</a> o via e-mail a <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Voglio provare le nuove versioni",
      testersIntro: "Google Play richiede un test chiuso prima di pubblicare l'app per tutti. Lascia la tua e-mail (preferibilmente quella dell'account Google usato su Play) e ti aggiungerò alla lista dei tester.",
      emailLabel: "E-mail dell'account Google", callLabel: "Nominativo (facoltativo)", submit: "Voglio provare",
      privacyNote: 'La tua e-mail è usata solo per il test di Google Play. Vedi l\'<a href="/privacidade">informativa sulla privacy</a>.',
      step1N: "Passo 1", step1Title: "Registra l'e-mail del tuo account Google",
      step2N: "Passo 2", step2Title: "Partecipa al test e installa da Google Play",
      step2List: "<li>Attendi la conferma che la tua e-mail è nella lista dei tester (può richiedere alcune ore).</li><li>Sul telefono, tocca il badge qui sotto con lo <strong>stesso account Google</strong> che hai registrato.</li><li>Tocca <strong>\"Diventa un tester\"</strong> (a volte appare in inglese: \"Become a tester\").</li><li>Tocca <strong>\"Scarica su Google Play\"</strong> e poi <strong>\"Installa\"</strong>.</li>",
      step2Help: "Se Google Play dice che l'app non è disponibile, non sei ancora nella lista o hai effettuato l'accesso con un altro account Google: torna al Passo 1.",
      ok: "Iscrizione ricevuta! Aggiungerò la tua e-mail alla lista dei tester; poi basta seguire il Passo 2 e toccare il badge Google Play qui sotto.",
      dup: "Questa e-mail è già registrata.", erro: "Impossibile registrarsi. Controlla l'e-mail e riprova.", gmail: "Usa un indirizzo @gmail.com: il test su Google Play funziona solo con l'account Google del telefono.",
      iosTitle: "iPhone e iPad (iOS)",
      iosP1: 'Versione nativa per iOS 17 o successivo, in fase di test: mappa (standard, scura, satellite e ibrida), APRS-IS, stazioni, messaggi con conferma, beacon GPS con tracker e TNC KISS via <strong>Bluetooth LE</strong>. I TNC Bluetooth classico (SPP), USB e modem audio non funzionano su iPhone.',
      iosP2: 'Apple non consente di installare app scaricate da siti web, come l\'APK Android. La versione iOS sarà distribuita tramite <strong>TestFlight</strong> (beta gratuita di Apple) e il link di installazione apparirà qui appena il test sarà aperto.',
      creditsTitle: "Collaboratori e sostenitori",
      creditsText: "Grazie a chi prova, suggerisce miglioramenti e sostiene PT2VHF APRS Client. Collaboratori: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK e PY6TL</strong>. Sostenitore: <strong>PY4XV</strong>."
    },
    zh: {
      videoTitle: "观看应用演示", videoIntro: "PT2VHF APRS Client Android 版导览：地图、电台、消息、信标以及与电台的连接。", videoLink: "在 YouTube 上观看", videoFrameTitle: "PT2VHF APRS Client Android 版介绍视频",
      badge: "zh-cn", badgeAlt: "在 Google Play 上获取",
      heroNotice: '新消息：今后应用名称为 <strong>PT2VHF APRS Client</strong>，新的 Android 版本将只通过 <strong>Google Play</strong> 发布。请在下方报名，抢先测试。',
      playTitle: "已在 Google Play 上架（封闭测试）",
      playIntro: "PT2VHF APRS Client Android 版现在只通过 <strong>Google Play</strong> 分发，并由商店自动更新。应用正处于封闭测试：如果你的邮箱已在测试人员名单中，点按徽章，成为测试人员并从 Play 商店安装。如果还不在名单中，请在下方登记。已在使用 APK 的用户可以直接覆盖安装商店版本，设置不会丢失。",
      playNote: "安装或加入测试遇到问题？请通过<a href=\"/contato\">联系表单</a>或电子邮件 <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a> 联系我。",
      testersTitle: "我想测试新版本",
      testersIntro: "Google Play 要求在向所有人发布应用之前进行封闭测试。留下你的邮箱（最好是你在 Play 上使用的 Google 账号邮箱），我会把你加入测试人员名单。",
      emailLabel: "Google 账号电子邮件", callLabel: "呼号（可选）", submit: "我想测试",
      privacyNote: '您的电子邮件仅用于 Google Play 测试。请参阅<a href="/privacidade">隐私政策</a>。',
      step1N: "第 1 步", step1Title: "登记你的 Google 账号邮箱",
      step2N: "第 2 步", step2Title: "加入测试并从 Google Play 安装",
      step2List: "<li>等待确认你的邮箱已加入测试人员名单（可能需要几个小时）。</li><li>在手机上，用你登记的<strong>同一个 Google 账号</strong>点按下方徽章。</li><li>点按<strong>“成为测试人员”</strong>（有时显示为英文：\"Become a tester\"）。</li><li>点按<strong>“在 Google Play 下载”</strong>，然后点按<strong>“安装”</strong>。</li>",
      step2Help: "如果 Google Play 提示应用不可用，说明你还不在名单中，或登录的是另一个 Google 账号：请回到第 1 步。",
      ok: "已收到登记！我会把你的邮箱加入测试人员名单；之后按第 2 步点按下方的 Google Play 徽章即可。",
      dup: "该电子邮件已报名。", erro: "报名失败。请检查电子邮件后重试。", gmail: "请使用 @gmail.com 邮箱：Google Play 测试只能使用手机上的 Google 账号。",
      iosTitle: "iPhone 和 iPad（iOS）",
      iosP1: '适用于 iOS 17 或更高版本的原生应用，测试中：地图（标准、深色、卫星和混合）、APRS-IS、电台、带确认的消息、带轨迹的 GPS 信标，以及通过 <strong>Bluetooth LE</strong> 连接的 KISS TNC。经典蓝牙（SPP）、USB 和音频调制解调器 TNC 无法在 iPhone 上使用。',
      iosP2: 'Apple 不允许安装从网站下载的应用（例如 Android APK）。iOS 版本将通过 <strong>TestFlight</strong>（Apple 免费测试计划）发布，测试开放后安装链接将显示在这里。',
      creditsTitle: "贡献者与支持者",
      creditsText: "感谢所有测试、提出改进建议和支持 PT2VHF APRS Client 的朋友。贡献者：<strong>PU2PYC、PP5AU、PU2MUS、PP5PK 和 PY6TL</strong>。支持者：<strong>PY4XV</strong>。"
    },
    pl: {
      videoTitle: "Zobacz aplikację w działaniu", videoIntro: "Przegląd PT2VHF APRS Client na Androida: mapa, stacje, wiadomości, beacon i połączenie z radiem.", videoLink: "Obejrzyj w YouTube", videoFrameTitle: "Film prezentujący PT2VHF APRS Client na Androida",
      badge: "pl", badgeAlt: "Pobierz z Google Play",
      heroNotice: 'Nowość: od teraz aplikacja nazywa się <strong>PT2VHF APRS Client</strong>, a nowe wersje na Androida będą dystrybuowane wyłącznie przez <strong>Google Play</strong>. Zapisz się poniżej, aby testować je jako pierwszy.',
      playTitle: "Dostępna w Google Play (test zamknięty)",
      playIntro: "PT2VHF APRS Client na Androida jest teraz dystrybuowany wyłącznie przez <strong>Google Play</strong>, z automatycznymi aktualizacjami ze sklepu. Aplikacja jest w teście zamkniętym: jeśli Twój e-mail jest już na liście testerów, stuknij plakietkę, zostań testerem i zainstaluj ją ze Sklepu Play. Jeśli nie, zapisz się poniżej. Jeśli już używasz APK, wersja ze sklepu zainstaluje się na nim i zachowa Twoje ustawienia.",
      playNote: "Problem z instalacją lub dołączeniem do testu? Skontaktuj się ze mną przez <a href=\"/contato\">formularz kontaktowy</a> lub e-mailem: <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Chcę testować nowe wersje",
      testersIntro: "Google Play wymaga testu zamkniętego przed udostępnieniem aplikacji wszystkim. Zostaw swój e-mail (najlepiej ten z konta Google używanego w Play), a dodam Cię do listy testerów.",
      emailLabel: "E-mail konta Google", callLabel: "Znak wywoławczy (opcjonalnie)", submit: "Chcę testować",
      privacyNote: 'Twój e-mail służy wyłącznie do testu w Google Play. Zobacz <a href="/privacidade">politykę prywatności</a>.',
      step1N: "Krok 1", step1Title: "Zapisz się, podając e-mail konta Google",
      step2N: "Krok 2", step2Title: "Dołącz do testu i zainstaluj z Google Play",
      step2List: "<li>Poczekaj na potwierdzenie, że Twój e-mail jest na liście testerów (może to potrwać kilka godzin).</li><li>Na telefonie stuknij plakietkę poniżej, korzystając z <strong>tego samego konta Google</strong>, którym się zapisałeś.</li><li>Stuknij <strong>„Zostań testerem”</strong>.</li><li>Stuknij <strong>„Pobierz z Google Play”</strong>, a następnie <strong>„Zainstaluj”</strong>.</li>",
      step2Help: "Jeśli Google Play informuje, że aplikacja jest niedostępna, nie ma Cię jeszcze na liście albo jesteś zalogowany na inne konto Google: wróć do Kroku 1.",
      ok: "Zgłoszenie przyjęte! Dodam Twój e-mail do listy testerów; potem wystarczy wykonać Krok 2 i stuknąć plakietkę Google Play poniżej.",
      dup: "Ten e-mail jest już zarejestrowany.", erro: "Nie udało się Cię zapisać. Sprawdź e-mail i spróbuj ponownie.", gmail: "Użyj adresu @gmail.com: test w Google Play działa tylko z kontem Google z telefonu.",
      iosTitle: "iPhone i iPad (iOS)",
      iosP1: 'Natywna wersja dla iOS 17 lub nowszego, w fazie testów: mapa (standardowa, ciemna, satelitarna i hybrydowa), APRS-IS, stacje, wiadomości z potwierdzeniem, beacon GPS z trackerem i KISS TNC przez <strong>Bluetooth LE</strong>. TNC na klasyczny Bluetooth (SPP), USB i modem audio nie działają na iPhonie.',
      iosP2: 'Apple nie pozwala instalować aplikacji pobranych ze stron internetowych, tak jak APK na Androida. Wersja iOS będzie dystrybuowana przez <strong>TestFlight</strong> (darmowy program beta Apple), a link do instalacji pojawi się tutaj, gdy tylko test się rozpocznie.',
      creditsTitle: "Współtwórcy i wspierający",
      creditsText: "Dziękuję wszystkim, którzy testują, proponują ulepszenia i wspierają PT2VHF APRS Client. Współtwórcy: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK i PY6TL</strong>. Wspierający: <strong>PY4XV</strong>."
    },
    ms: {
      videoTitle: "Lihat aplikasi beraksi", videoIntro: "Lawatan PT2VHF APRS Client untuk Android: peta, stesen, mesej, beacon dan sambungan radio.", videoLink: "Tonton di YouTube", videoFrameTitle: "Video pengenalan PT2VHF APRS Client untuk Android",
      badge: "ms", badgeAlt: "Dapatkan di Google Play",
      heroNotice: 'Baharu: mulai sekarang aplikasi ini dinamakan <strong>PT2VHF APRS Client</strong> dan versi Android baharu hanya akan diedarkan melalui <strong>Google Play</strong>. Daftar di bawah untuk mengujinya terlebih dahulu.',
      playTitle: "Tersedia di Google Play (ujian tertutup)",
      playIntro: "PT2VHF APRS Client untuk Android kini hanya diedarkan melalui <strong>Google Play</strong>, dengan kemas kini automatik daripada gedung. Aplikasi ini dalam ujian tertutup: jika e-mel anda sudah ada dalam senarai penguji, ketik lencana, jadi penguji dan pasang dari Play Store. Jika belum, daftar di bawah. Jika anda sudah menggunakan APK, versi gedung dipasang di atasnya dan mengekalkan tetapan anda.",
      playNote: "Ada masalah memasang atau menyertai ujian? Hubungi saya melalui <a href=\"/contato\">borang hubungan</a> atau melalui e-mel di <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Saya mahu menguji versi baharu",
      testersIntro: "Google Play memerlukan ujian tertutup sebelum aplikasi dikeluarkan kepada semua. Tinggalkan e-mel anda (sebaik-baiknya e-mel akaun Google yang anda gunakan di Play) dan saya akan menambah anda ke senarai penguji.",
      emailLabel: "E-mel akaun Google", callLabel: "Tanda panggilan (pilihan)", submit: "Saya mahu menguji",
      privacyNote: 'E-mel anda hanya digunakan untuk ujian Google Play. Lihat <a href="/privacidade">dasar privasi</a>.',
      step1N: "Langkah 1", step1Title: "Daftar dengan e-mel akaun Google anda",
      step2N: "Langkah 2", step2Title: "Sertai ujian dan pasang dari Google Play",
      step2List: "<li>Tunggu pengesahan bahawa e-mel anda ada dalam senarai penguji (mungkin mengambil masa beberapa jam).</li><li>Pada telefon anda, ketik lencana di bawah menggunakan <strong>akaun Google yang sama</strong> yang anda gunakan semasa mendaftar.</li><li>Ketik <strong>\"Jadi penguji\"</strong>.</li><li>Ketik <strong>\"Muat turun di Google Play\"</strong> dan kemudian <strong>\"Pasang\"</strong>.</li>",
      step2Help: "Jika Google Play menyatakan aplikasi tidak tersedia, anda belum berada dalam senarai atau anda log masuk dengan akaun Google lain: kembali ke Langkah 1.",
      ok: "Pendaftaran diterima! Saya akan menambah e-mel anda ke senarai penguji; kemudian ikuti Langkah 2 dan ketik lencana Google Play di bawah.",
      dup: "E-mel ini sudah didaftarkan.", erro: "Tidak dapat mendaftarkan anda. Semak e-mel dan cuba lagi.", gmail: "Gunakan alamat @gmail.com: ujian Google Play hanya berfungsi dengan akaun Google pada telefon anda.",
      iosTitle: "iPhone dan iPad (iOS)",
      iosP1: 'Versi asli untuk iOS 17 atau lebih baharu, dalam ujian: peta (standard, gelap, satelit dan hibrid), APRS-IS, stesen, mesej dengan pengakuan, beacon GPS dengan penjejak dan TNC KISS melalui <strong>Bluetooth LE</strong>. TNC Bluetooth Klasik (SPP), USB dan modem audio tidak berfungsi pada iPhone.',
      iosP2: 'Apple tidak membenarkan pemasangan aplikasi yang dimuat turun dari laman web, seperti APK Android. Versi iOS akan diedarkan melalui <strong>TestFlight</strong> (program beta percuma Apple) dan pautan pemasangan akan muncul di sini sebaik sahaja ujian dibuka.',
      creditsTitle: "Penyumbang dan penyokong",
      creditsText: "Terima kasih kepada semua yang menguji, mencadangkan penambahbaikan dan menyokong PT2VHF APRS Client. Penyumbang: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK dan PY6TL</strong>. Penyokong: <strong>PY4XV</strong>."
    },
    hu: {
      videoTitle: "Nézd meg az alkalmazást működés közben", videoIntro: "Bemutató a PT2VHF APRS Client Android-alkalmazásról: térkép, állomások, üzenetek, beacon és rádiókapcsolat.", videoLink: "Megtekintés a YouTube-on", videoFrameTitle: "A PT2VHF APRS Client Android bemutatóvideója",
      badge: "hu", badgeAlt: "Szerezd be a Google Playen",
      heroNotice: 'Újdonság: mostantól az alkalmazás neve <strong>PT2VHF APRS Client</strong>, és az új Android-verziók kizárólag a <strong>Google Playen</strong> keresztül lesznek elérhetők. Jelentkezz alább, hogy elsőként tesztelhesd őket.',
      playTitle: "Elérhető a Google Playen (zárt teszt)",
      playIntro: "A PT2VHF APRS Client for Android mostantól kizárólag a <strong>Google Playen</strong> keresztül érhető el, automatikus frissítésekkel az áruházból. Az alkalmazás zárt tesztben van: ha az e-mail-címed már szerepel a tesztelői listán, koppints a jelvényre, légy tesztelő, és telepítsd a Play Áruházból. Ha nem, jelentkezz alább. Ha már az APK-t használod, az áruházi verzió fölé települ, és megtartja a beállításaidat.",
      playNote: "Problémád van a telepítéssel vagy a teszthez való csatlakozással? Írj nekem a <a href=\"/contato\">kapcsolatfelvételi űrlapon</a> vagy e-mailben: <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Tesztelni szeretném az új verziókat",
      testersIntro: "A Google Play zárt tesztet ír elő, mielőtt az alkalmazás mindenki számára megjelenhet. Add meg az e-mail-címedet (lehetőleg annak a Google-fióknak a címét, amelyet a Playen használsz), és felveszlek a tesztelők listájára.",
      emailLabel: "Google-fiók e-mail-címe", callLabel: "Hívójel (nem kötelező)", submit: "Tesztelni szeretnék",
      privacyNote: 'Az e-mail-címedet kizárólag a Google Play-teszthez használjuk. Lásd az <a href="/privacidade">adatvédelmi irányelveket</a>.',
      step1N: "1. lépés", step1Title: "Jelentkezz a Google-fiókod e-mail-címével",
      step2N: "2. lépés", step2Title: "Csatlakozz a teszthez, és telepítsd a Google Playről",
      step2List: "<li>Várd meg a visszaigazolást, hogy az e-mail-címed felkerült a tesztelői listára (ez néhány órát is igénybe vehet).</li><li>A telefonodon koppints az alábbi jelvényre <strong>ugyanazzal a Google-fiókkal</strong>, amellyel jelentkeztél.</li><li>Koppints a <strong>„Tesztelő leszek”</strong> gombra.</li><li>Koppints a <strong>„Letöltés a Google Playen”</strong>, majd a <strong>„Telepítés”</strong> gombra.</li>",
      step2Help: "Ha a Google Play szerint az alkalmazás nem érhető el, akkor még nem vagy a listán, vagy másik Google-fiókkal vagy bejelentkezve: térj vissza az 1. lépéshez.",
      ok: "Jelentkezés rögzítve! Felveszem az e-mail-címedet a tesztelői listára; utána csak kövesd a 2. lépést, és koppints az alábbi Google Play-jelvényre.",
      dup: "Ez az e-mail-cím már regisztrálva van.", erro: "Nem sikerült a jelentkezés. Ellenőrizd az e-mail-címet, és próbáld újra.", gmail: "Használj @gmail.com címet: a Google Play-teszt csak a telefonon lévő Google-fiókkal működik.",
      iosTitle: "iPhone és iPad (iOS)",
      iosP1: 'Natív verzió iOS 17 vagy újabb rendszerre, tesztelés alatt: térkép (normál, sötét, műholdas és hibrid), APRS-IS, állomások, nyugtázott üzenetek, GPS-beacon trackerrel és KISS TNC <strong>Bluetooth LE-n</strong> keresztül. A klasszikus Bluetooth (SPP), az USB és a hangmodemes TNC-k nem működnek iPhone-on.',
      iosP2: 'Az Apple nem engedi weboldalakról letöltött alkalmazások telepítését, mint amilyen az Android APK. Az iOS-verzió a <strong>TestFlighton</strong> (az Apple ingyenes bétaprogramja) keresztül lesz elérhető, és a telepítési link itt jelenik meg, amint a teszt elindul.',
      creditsTitle: "Közreműködők és támogatók",
      creditsText: "Köszönet mindenkinek, aki teszteli, fejlesztési javaslatokkal segíti és támogatja a PT2VHF APRS Clientet. Közreműködők: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK és PY6TL</strong>. Támogató: <strong>PY4XV</strong>."
    },
    tr: {
      videoTitle: "Uygulamayı iş başında görün", videoIntro: "Android için PT2VHF APRS Client turu: harita, istasyonlar, mesajlar, beacon ve telsiz bağlantısı.", videoLink: "YouTube'da izle", videoFrameTitle: "Android için PT2VHF APRS Client tanıtım videosu",
      badge: "tr", badgeAlt: "Google Play'den edinin",
      heroNotice: 'Yeni: bundan sonra uygulamanın adı <strong>PT2VHF APRS Client</strong> ve yeni Android sürümleri yalnızca <strong>Google Play</strong> üzerinden dağıtılacak. İlk deneyenlerden olmak için aşağıdan kaydolun.',
      playTitle: "Google Play'de mevcut (kapalı test)",
      playIntro: "Android için PT2VHF APRS Client artık yalnızca <strong>Google Play</strong> üzerinden, mağazadan otomatik güncellemelerle dağıtılıyor. Uygulama kapalı testte: e-postanız zaten test kullanıcıları listesindeyse rozete dokunun, test kullanıcısı olun ve Play Store'dan yükleyin. Değilse aşağıdan kaydolun. Zaten APK kullanıyorsanız mağaza sürümü onun üzerine kurulur ve ayarlarınızı korur.",
      playNote: "Kurulumda veya teste katılımda sorun mu yaşıyorsunuz? Bana <a href=\"/contato\">iletişim formu</a> üzerinden veya <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a> adresine e-postayla ulaşın.",
      testersTitle: "Yeni sürümleri test etmek istiyorum",
      testersIntro: "Google Play, uygulamayı herkese sunmadan önce kapalı test şartı koyuyor. E-postanızı (tercihen Play'de kullandığınız Google hesabınınkini) bırakın, sizi test kullanıcıları listesine ekleyeyim.",
      emailLabel: "Google hesabı e-postası", callLabel: "Çağrı işareti (isteğe bağlı)", submit: "Test etmek istiyorum",
      privacyNote: 'E-postanız yalnızca Google Play testi için kullanılır. Bkz. <a href="/privacidade">gizlilik politikası</a>.',
      step1N: "Adım 1", step1Title: "Google hesabı e-postanızla kaydolun",
      step2N: "Adım 2", step2Title: "Teste katılın ve Google Play'den yükleyin",
      step2List: "<li>E-postanızın test kullanıcıları listesinde olduğuna dair onayı bekleyin (birkaç saat sürebilir).</li><li>Telefonunuzda, kaydolduğunuz <strong>aynı Google hesabıyla</strong> aşağıdaki rozete dokunun.</li><li><strong>\"Test kullanıcısı ol\"</strong>a dokunun.</li><li><strong>\"Google Play'den indirin\"</strong>e, ardından <strong>\"Yükle\"</strong>ye dokunun.</li>",
      step2Help: "Google Play uygulamanın kullanılamadığını söylüyorsa henüz listede değilsiniz ya da başka bir Google hesabıyla oturum açmışsınız: Adım 1'e geri dönün.",
      ok: "Kaydınız alındı! E-postanızı test kullanıcıları listesine ekleyeceğim; ardından Adım 2'yi izleyip aşağıdaki Google Play rozetine dokunmanız yeterli.",
      dup: "Bu e-posta zaten kayıtlı.", erro: "Kayıt yapılamadı. E-postayı kontrol edip tekrar deneyin.", gmail: "Lütfen @gmail.com adresi kullanın: Google Play testi yalnızca telefondaki Google hesabıyla çalışır.",
      iosTitle: "iPhone ve iPad (iOS)",
      iosP1: 'iOS 17 veya daha yenisi için test aşamasındaki yerel sürüm: harita (standart, koyu, uydu ve karma), APRS-IS, istasyonlar, onaylı mesajlar, izleyicili GPS beacon ve <strong>Bluetooth LE</strong> üzerinden KISS TNC. Klasik Bluetooth (SPP), USB ve ses modemli TNC\'ler iPhone\'da çalışmaz.',
      iosP2: 'Apple, Android APK\'sı gibi web sitelerinden indirilen uygulamaların kurulmasına izin vermiyor. iOS sürümü <strong>TestFlight</strong> (Apple\'ın ücretsiz beta programı) üzerinden dağıtılacak ve kurulum bağlantısı test açılır açılmaz burada görünecek.',
      creditsTitle: "Katkıda bulunanlar ve destekçiler",
      creditsText: "PT2VHF APRS Client'ı test eden, iyileştirme öneren ve destekleyen herkese teşekkürler. Katkıda bulunanlar: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK ve PY6TL</strong>. Destekçi: <strong>PY4XV</strong>."
    },
    cs: {
      videoTitle: "Podívejte se na aplikaci v akci", videoIntro: "Prohlídka PT2VHF APRS Client pro Android: mapa, stanice, zprávy, maják a připojení k rádiu.", videoLink: "Sledovat na YouTube", videoFrameTitle: "Představení PT2VHF APRS Client pro Android",
      badge: "cs", badgeAlt: "Stáhnout na Google Play",
      heroNotice: 'Novinka: od nynějška se aplikace jmenuje <strong>PT2VHF APRS Client</strong> a nové verze pro Android budou distribuovány pouze přes <strong>Google Play</strong>. Přihlaste se níže a testujte je jako první.',
      playTitle: "K dispozici na Google Play (uzavřený test)",
      playIntro: "PT2VHF APRS Client pro Android je nyní distribuován pouze přes <strong>Google Play</strong>, s automatickými aktualizacemi z obchodu. Aplikace je v uzavřeném testu: pokud je váš e-mail již na seznamu testerů, klepněte na odznak, staňte se testerem a nainstalujte ji z Obchodu Play. Pokud ne, přihlaste se níže. Pokud už používáte APK, verze z obchodu se nainstaluje přes ni a zachová vaše nastavení.",
      playNote: "Máte potíže s instalací nebo připojením k testu? Kontaktujte mě přes <a href=\"/contato\">kontaktní formulář</a> nebo e-mailem na <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Chci testovat nové verze",
      testersIntro: "Google Play vyžaduje uzavřený test před zpřístupněním aplikace všem. Zanechte svůj e-mail (nejlépe ten od účtu Google, který používáte na Play) a přidám vás na seznam testerů.",
      emailLabel: "E-mail účtu Google", callLabel: "Volací znak (nepovinné)", submit: "Chci testovat",
      privacyNote: 'Váš e-mail se používá pouze pro test na Google Play. Viz <a href="/privacidade">zásady ochrany soukromí</a>.',
      step1N: "Krok 1", step1Title: "Přihlaste se e-mailem svého účtu Google",
      step2N: "Krok 2", step2Title: "Připojte se k testu a nainstalujte z Google Play",
      step2List: "<li>Počkejte na potvrzení, že je váš e-mail na seznamu testerů (může to trvat několik hodin).</li><li>V telefonu klepněte na odznak níže a použijte <strong>stejný účet Google</strong>, kterým jste se přihlásili.</li><li>Klepněte na <strong>„Stát se testerem“</strong>.</li><li>Klepněte na <strong>„Stáhnout na Google Play“</strong> a poté na <strong>„Instalovat“</strong>.</li>",
      step2Help: "Pokud Google Play hlásí, že aplikace není dostupná, ještě nejste na seznamu nebo jste přihlášeni jiným účtem Google: vraťte se ke Kroku 1.",
      ok: "Přihláška přijata! Přidám váš e-mail na seznam testerů; pak stačí postupovat podle Kroku 2 a klepnout na odznak Google Play níže.",
      dup: "Tento e-mail je již zaregistrován.", erro: "Přihlášení se nezdařilo. Zkontrolujte e-mail a zkuste to znovu.", gmail: "Použijte adresu @gmail.com: test v Google Play funguje jen s účtem Google v telefonu.",
      iosTitle: "iPhone a iPad (iOS)",
      iosP1: 'Nativní verze pro iOS 17 nebo novější, ve fázi testování: mapa (standardní, tmavá, satelitní a hybridní), APRS-IS, stanice, zprávy s potvrzením, GPS beacon s trackerem a KISS TNC přes <strong>Bluetooth LE</strong>. Klasický Bluetooth (SPP), USB a TNC se zvukovým modemem na iPhonu nefungují.',
      iosP2: 'Apple neumožňuje instalovat aplikace stažené z webových stránek, jako je APK pro Android. Verze pro iOS bude distribuována přes <strong>TestFlight</strong> (bezplatný betaprogram Apple) a odkaz k instalaci se zde objeví, jakmile test začne.',
      creditsTitle: "Přispěvatelé a podporovatelé",
      creditsText: "Díky všem, kdo testují, navrhují vylepšení a podporují PT2VHF APRS Client. Přispěvatelé: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK a PY6TL</strong>. Podporovatel: <strong>PY4XV</strong>."
    },
    id: {
      videoTitle: "Lihat aplikasi beraksi", videoIntro: "Tur PT2VHF APRS Client untuk Android: peta, stasiun, pesan, beacon, dan koneksi radio.", videoLink: "Tonton di YouTube", videoFrameTitle: "Video pengenalan PT2VHF APRS Client untuk Android",
      badge: "id", badgeAlt: "Dapatkan di Google Play",
      heroNotice: 'Baru: mulai sekarang aplikasi ini bernama <strong>PT2VHF APRS Client</strong> dan versi Android baru hanya akan didistribusikan melalui <strong>Google Play</strong>. Daftar di bawah untuk mengujinya lebih dulu.',
      playTitle: "Tersedia di Google Play (uji tertutup)",
      playIntro: "PT2VHF APRS Client untuk Android kini hanya didistribusikan melalui <strong>Google Play</strong>, dengan pembaruan otomatis dari toko. Aplikasi ini sedang dalam uji tertutup: jika e-mail Anda sudah ada di daftar penguji, ketuk lencana, jadilah penguji, lalu pasang dari Play Store. Jika belum, daftar di bawah. Jika Anda sudah menggunakan APK, versi dari toko akan terpasang di atasnya dan mempertahankan pengaturan Anda.",
      playNote: "Ada kendala saat memasang atau bergabung dalam uji coba? Hubungi saya melalui <a href=\"/contato\">formulir kontak</a> atau melalui e-mail di <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>.",
      testersTitle: "Saya ingin menguji versi baru",
      testersIntro: "Google Play mewajibkan uji tertutup sebelum aplikasi dirilis untuk semua orang. Tinggalkan e-mail Anda (sebaiknya e-mail akun Google yang Anda gunakan di Play) dan saya akan menambahkan Anda ke daftar penguji.",
      emailLabel: "E-mail akun Google", callLabel: "Tanda panggil (opsional)", submit: "Saya ingin menguji",
      privacyNote: 'E-mail Anda hanya digunakan untuk uji coba Google Play. Lihat <a href="/privacidade">kebijakan privasi</a>.',
      step1N: "Langkah 1", step1Title: "Daftar dengan e-mail akun Google Anda",
      step2N: "Langkah 2", step2Title: "Ikuti uji coba dan pasang dari Google Play",
      step2List: "<li>Tunggu konfirmasi bahwa e-mail Anda sudah ada di daftar penguji (mungkin perlu beberapa jam).</li><li>Di ponsel Anda, ketuk lencana di bawah menggunakan <strong>akun Google yang sama</strong> dengan yang Anda daftarkan.</li><li>Ketuk <strong>\"Menjadi penguji\"</strong>.</li><li>Ketuk <strong>\"Download di Google Play\"</strong> lalu <strong>\"Instal\"</strong>.</li>",
      step2Help: "Jika Google Play menyatakan aplikasi tidak tersedia, berarti Anda belum ada di daftar atau Anda masuk dengan akun Google lain: kembali ke Langkah 1.",
      ok: "Pendaftaran diterima! Saya akan menambahkan e-mail Anda ke daftar penguji; setelah itu cukup ikuti Langkah 2 dan ketuk lencana Google Play di bawah.",
      dup: "E-mail ini sudah terdaftar.", erro: "Pendaftaran gagal. Periksa e-mail lalu coba lagi.", gmail: "Gunakan alamat @gmail.com: uji Google Play hanya berfungsi dengan akun Google di ponsel Anda.",
      iosTitle: "iPhone dan iPad (iOS)",
      iosP1: 'Versi native untuk iOS 17 atau yang lebih baru, dalam tahap pengujian: peta (standar, gelap, satelit, dan hibrida), APRS-IS, stasiun, pesan dengan konfirmasi, beacon GPS dengan tracker, dan TNC KISS melalui <strong>Bluetooth LE</strong>. TNC Bluetooth Klasik (SPP), USB, dan modem audio tidak berfungsi di iPhone.',
      iosP2: 'Apple tidak mengizinkan pemasangan aplikasi yang diunduh dari situs web, seperti APK Android. Versi iOS akan didistribusikan melalui <strong>TestFlight</strong> (program beta gratis dari Apple) dan tautan instalasi akan muncul di sini segera setelah uji coba dibuka.',
      creditsTitle: "Kontributor dan pendukung",
      creditsText: "Terima kasih kepada semua yang menguji, menyarankan perbaikan, dan mendukung PT2VHF APRS Client. Kontributor: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK, dan PY6TL</strong>. Pendukung: <strong>PY4XV</strong>."
    },
    th: {
      videoTitle: "ชมแอปขณะใช้งานจริง", videoIntro: "พาชม PT2VHF APRS Client สำหรับ Android: แผนที่ สถานี ข้อความ บีคอน และการเชื่อมต่อกับวิทยุ", videoLink: "ดูบน YouTube", videoFrameTitle: "วิดีโอแนะนำ PT2VHF APRS Client สำหรับ Android",
      badge: "th", badgeAlt: "ดาวน์โหลดจาก Google Play",
      heroNotice: 'ใหม่: นับจากนี้แอปใช้ชื่อ <strong>PT2VHF APRS Client</strong> และ Android เวอร์ชันใหม่จะเผยแพร่ผ่าน <strong>Google Play</strong> เท่านั้น ลงทะเบียนด้านล่างเพื่อทดสอบก่อนใคร',
      playTitle: "มีให้ใช้บน Google Play (ทดสอบแบบปิด)",
      playIntro: "PT2VHF APRS Client สำหรับ Android เผยแพร่ผ่าน <strong>Google Play</strong> เท่านั้นแล้ว พร้อมการอัปเดตอัตโนมัติจากสโตร์ แอปอยู่ในการทดสอบแบบปิด: หากอีเมลของคุณอยู่ในรายชื่อผู้ทดสอบแล้ว ให้แตะตราสัญลักษณ์ สมัครเป็นผู้ทดสอบ แล้วติดตั้งจาก Play Store หากยังไม่อยู่ ให้ลงทะเบียนด้านล่าง หากคุณใช้ APK อยู่แล้ว เวอร์ชันจากสโตร์จะติดตั้งทับและเก็บการตั้งค่าของคุณไว้",
      playNote: "มีปัญหาในการติดตั้งหรือเข้าร่วมการทดสอบ? ติดต่อผมทาง<a href=\"/contato\">แบบฟอร์มติดต่อ</a>หรือทางอีเมลที่ <a href=\"mailto:alexpmr@gmail.com\">alexpmr@gmail.com</a>",
      testersTitle: "ฉันต้องการทดสอบเวอร์ชันใหม่",
      testersIntro: "Google Play กำหนดให้มีการทดสอบแบบปิดก่อนเปิดให้ทุกคนใช้แอป ฝากอีเมลของคุณ (ควรเป็นอีเมลบัญชี Google ที่ใช้บน Play) แล้วผมจะเพิ่มคุณเข้ารายชื่อผู้ทดสอบ",
      emailLabel: "อีเมลบัญชี Google", callLabel: "สัญญาณเรียกขาน (ไม่บังคับ)", submit: "ฉันต้องการทดสอบ",
      privacyNote: 'อีเมลของคุณใช้เฉพาะสำหรับการทดสอบบน Google Play ดู<a href="/privacidade">นโยบายความเป็นส่วนตัว</a>',
      step1N: "ขั้นตอนที่ 1", step1Title: "ลงทะเบียนด้วยอีเมลบัญชี Google ของคุณ",
      step2N: "ขั้นตอนที่ 2", step2Title: "เข้าร่วมการทดสอบและติดตั้งจาก Google Play",
      step2List: "<li>รอการยืนยันว่าอีเมลของคุณอยู่ในรายชื่อผู้ทดสอบแล้ว (อาจใช้เวลาสองสามชั่วโมง)</li><li>บนโทรศัพท์ ให้แตะตราสัญลักษณ์ด้านล่างโดยใช้<strong>บัญชี Google เดียวกัน</strong>กับที่ลงทะเบียน</li><li>แตะ <strong>\"เป็นผู้ทดสอบ\"</strong></li><li>แตะ <strong>\"ดาวน์โหลดจาก Google Play\"</strong> แล้วแตะ <strong>\"ติดตั้ง\"</strong></li>",
      step2Help: "หาก Google Play แจ้งว่าแอปไม่พร้อมใช้งาน แสดงว่าคุณยังไม่อยู่ในรายชื่อหรือลงชื่อเข้าใช้ด้วยบัญชี Google อื่น: กลับไปที่ขั้นตอนที่ 1",
      ok: "ได้รับการลงทะเบียนแล้ว! ผมจะเพิ่มอีเมลของคุณเข้ารายชื่อผู้ทดสอบ จากนั้นทำตามขั้นตอนที่ 2 และแตะตราสัญลักษณ์ Google Play ด้านล่าง",
      dup: "อีเมลนี้ลงทะเบียนไว้แล้ว", erro: "ไม่สามารถลงทะเบียนได้ โปรดตรวจสอบอีเมลแล้วลองอีกครั้ง", gmail: "โปรดใช้อีเมล @gmail.com: การทดสอบบน Google Play ใช้ได้เฉพาะกับบัญชี Google ในโทรศัพท์",
      iosTitle: "iPhone และ iPad (iOS)",
      iosP1: 'เวอร์ชันเนทีฟสำหรับ iOS 17 ขึ้นไป อยู่ระหว่างทดสอบ: แผนที่ (มาตรฐาน สีเข้ม ดาวเทียม และไฮบริด) APRS-IS สถานี ข้อความพร้อมการตอบรับ GPS beacon พร้อม tracker และ KISS TNC ผ่าน <strong>Bluetooth LE</strong> TNC แบบ Bluetooth Classic (SPP), USB และโมเด็มเสียงใช้ไม่ได้บน iPhone',
      iosP2: 'Apple ไม่อนุญาตให้ติดตั้งแอปที่ดาวน์โหลดจากเว็บไซต์ เช่น APK ของ Android เวอร์ชัน iOS จะเผยแพร่ผ่าน <strong>TestFlight</strong> (โปรแกรมเบต้าฟรีของ Apple) และลิงก์ติดตั้งจะปรากฏที่นี่ทันทีที่เปิดการทดสอบ',
      creditsTitle: "ผู้ร่วมพัฒนาและผู้สนับสนุน",
      creditsText: "ขอบคุณทุกท่านที่ทดสอบ เสนอแนะการปรับปรุง และสนับสนุน PT2VHF APRS Client ผู้ร่วมพัฒนา: <strong>PU2PYC, PP5AU, PU2MUS, PP5PK และ PY6TL</strong> ผู้สนับสนุน: <strong>PY4XV</strong>"
    }
  };

  function lang() {
    var code = (document.documentElement.lang || "pt").toLowerCase().split("-")[0];
    return T[code] ? code : "pt";
  }
  function apply() {
    var code = lang(), d = T[code];
    Array.prototype.forEach.call(document.querySelectorAll("[data-gp-i18n]"), function (el) {
      var key = el.getAttribute("data-gp-i18n");
      if (d[key]) el.innerHTML = d[key];
    });
    Array.prototype.forEach.call(document.querySelectorAll("img.gp-badge-img"), function (img) {
      img.src = PLAY + d.badge + "_badge_web_generic.png";
      // Sem selo no idioma (o Google não publica todos): volta para o selo em inglês.
      img.onerror = function () { img.onerror = null; img.src = PLAY + "en_badge_web_generic.png"; };
      img.alt = d.badgeAlt;
    });
    // Link do teste no idioma da página (hl do Google Play).
    var HL = { pt: "pt-BR", en: "en", es: "es", fr: "fr", de: "de", it: "it", zh: "zh-CN", pl: "pl", ms: "ms", hu: "hu", tr: "tr", cs: "cs", id: "id", th: "th" };
    Array.prototype.forEach.call(document.querySelectorAll('a.gp-badge[href*="/apps/testing/"]'), function (a) {
      a.href = a.href.split("?")[0] + "?hl=" + (HL[code] || "pt-BR"); // mantém o pacote de cada app
    });
    var vf = document.querySelector(".app-video-frame iframe");
    if (vf && d.videoFrameTitle) vf.title = d.videoFrameTitle;
    var langInput = document.querySelector('.testers-form input[name="lang"]');
    if (langInput) langInput.value = code;
    var st = new URLSearchParams(location.search).get("testers");
    var el = document.getElementById("testers-status");
    if (st && d[st] && el && (st === "ok" || st === "dup" || st === "erro" || st === "gmail")) { el.textContent = d[st]; el.hidden = false; }
    // Só @gmail.com: o teste do Google Play precisa da conta Google do celular (testers.php recusa os outros).
    var em = document.querySelector('.testers-form input[name="email"]');
    if (em && !em.dataset.gmail) {
      em.dataset.gmail = "1";
      em.addEventListener("input", function () {
        var v = em.value.trim().toLowerCase();
        em.setCustomValidity(v && v.indexOf("@") > 0 && !/@(gmail|googlemail)\.com$/.test(v) ? T[lang()].gmail : "");
      });
    }
  }
  apply();
  if (window.MutationObserver) {
    new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
})();
