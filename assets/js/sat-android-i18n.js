/* PT2VHF Sat Tool for Android: textos da página em português e inglês (demais idiomas usam o inglês).
   O main.js troca <html lang> sem recarregar; reaplicamos quando ele muda. */
(function () {
  var T = {
    pt: {
      lead: "O rastreador de satélites de radioamador no bolso: passagens, Doppler ao vivo, mapa e apontamento de antena com a câmera do celular.",
      notice: "Em teste fechado no <strong>Google Play</strong>. Cadastre-se abaixo e receba por e-mail as instruções para instalar.",
      ctaTest: "Quero testar", ctaShots: "Ver as telas", splashAlt: "Tela de abertura do PT2VHF Sat Tool for Android",
      featTitle: "Recursos",
      featIntro: "Versão para celular do PT2VHF SAT Tool, com motor orbital SGP4/SDP4 próprio e dados do CelesTrak e do SatNOGS.",
      f1t: "Passagens", f1: "Próximas passagens dos favoritos em 48 h, com contagem regressiva, elevação máxima, direção AOS → LOS, passagem visível a olho nu e qualidade de 1 a 5 estrelas.",
      f2t: "Doppler ao vivo", f2: "Frequências de subida e descida corrigidas a cada segundo, com os transmissores do SatNOGS DB, inclusive transponders lineares e invertidos.",
      f3t: "Rastreamento", f3: "Azimute, elevação, distância, velocidade radial, altitude, ponto subsatélite, iluminação e gráfico polar da passagem.",
      f4t: "Apontamento com câmera", f4: "Bússola, GPS e sensores mostram quanto girar e subir a antena. Na realidade aumentada, a câmera mostra o satélite, a trilha e o horizonte.",
      f5t: "Mapa", f5: "OpenStreetMap com a posição dos favoritos, o traço no solo e a área de cobertura, sem depender do Google Play Services.",
      f6t: "Modos e filtros", f6: "Escolha o modo de cada satélite (FM, SSB/linear, CW, APRS, digital, SSTV) e filtre satélites e passagens por modo e categoria.",
      f7t: "SSTV da ISS", f7: "Recepção pelo microfone com decodificador próprio (PD50 a PD240, Robot 36, Martin, Scottie) e detecção automática pelo VIS.",
      f8t: "Alarmes e log", f8: "Aviso antes do AOS dos favoritos. Log de QSOs com exportação ADIF para LoTW e envio ao logbook do QRZ.com.",
      shotsTitle: "Telas do app", shotsIntro: "Deslize para ver mais. Toque numa tela para ampliar.",
      testTitle: "Seja testador",
      testIntro: "O PT2VHF Sat Tool for Android é distribuído pelo <strong>Google Play</strong>, com atualização automática pela loja. Antes de liberar o app para todos, o Google exige um teste fechado. Deixe o e-mail da sua conta Google: você recebe a confirmação na hora e, assim que eu incluir você na lista de testadores, o link do teste e o passo a passo para instalar.",
      s1n: "Passo 1", s1t: "Cadastre o e-mail da sua conta Google",
      emailLabel: "E-mail da conta Google", callLabel: "Indicativo (opcional)", submit: "Quero testar",
      privacy: 'Seu e-mail é usado só para a lista de testadores e para enviar as instruções. Veja a <a href="/privacidade">política de privacidade</a>.',
      s2n: "Passo 2", s2t: "Entre no teste e instale pelo Google Play",
      s2list: '<li>Espere o e-mail avisando que você entrou na lista de testadores (pode levar até 1 dia).</li><li>No celular, abra o link do teste que chegou por e-mail usando a <strong>mesma conta Google</strong> que você cadastrou.</li><li>Toque em <strong>"Torne-se um testador"</strong> (às vezes aparece em inglês: "Become a tester").</li><li>Toque em <strong>"Baixe no Google Play"</strong> e depois em <strong>"Instalar"</strong>.</li><li>Abra o app, informe o seu indicativo e permita a localização e as notificações.</li>',
      s2help: 'Se o Google Play disser que o app não está disponível, você ainda não está na lista ou entrou com outra conta Google. Algum problema? Fale comigo pelo <a href="/contato">formulário de contato</a>.',
      reqTitle: "Requisitos",
      newsTitle: "Versão atual: 0.5.3",
      newsList: "<li>Versão do app na tela de abertura.</li><li>Aviso de versão nova pelo Google Play assim que o app abre.</li><li>Nome curto <strong>SAT</strong> embaixo do ícone do celular (0.5.2).</li><li>Voltar na tela inicial pergunta e fecha o app de vez; os alarmes de passagem continuam valendo (0.5.2).</li>",
      nextTitle: "Próxima versão: 0.8.0 (em análise no Google Play)",
      nextList: '<li><strong>Satélites em uso (30 dias)</strong>: filtro <strong>Em uso (30 d)</strong> e marca "Em uso · há 3 d" nos satélites que a AMSAT confirmou como ouvidos nos últimos 30 dias (0.8.0).</li><li><strong>Escutar com RTL-SDR</strong>: com um dongle RTL-SDR no celular (cabo OTG e app gratuito SDR driver) ou um servidor rtl_tcp, o app sintoniza o downlink do satélite e corrige o Doppler durante toda a passagem. FM, USB, LSB, CW e AM, squelch, ganho, ppm, bias-T, ajuste fino e espectro com waterfall. Modo Demonstração sem hardware.</li><li><strong>Passagem encerrada sai do painel</strong>: no LOS a passagem some da lista na hora, e o satélite volta na próxima passagem dele.</li><li><strong>Status AMSAT em cada passagem</strong>: selo Ouvido, Só telemetria, Não ouvido ou Tripulação ativa, com a idade do último relato (sugestão de 2E0LXY).</li><li>Opção, desligada por padrão, para esconder satélites só "Não ouvido" nas últimas 24 h e não tocar alarme para eles.</li><li>Botão <strong>Relatar à AMSAT</strong> no rastreio, para enviar o que você ouviu na passagem.</li><li>Dados: AMSAT, <a href="https://status.amsat.org">status.amsat.org</a> (CC BY 4.0).</li>',
      reqList: "<li>Android 8.0 ou mais novo</li><li>Internet para baixar os elementos orbitais e as frequências (depois o cálculo das passagens funciona sem internet)</li><li>GPS ou localização manual (padrão: Brasília)</li><li>Bússola e acelerômetro para o apontamento; câmera traseira para a realidade aumentada</li><li>Interface em português e inglês, conforme o idioma do celular</li>",
      ok: "Cadastro recebido! Confira o seu e-mail (e a caixa de spam): o link do teste e as instruções de instalação chegam por lá.",
      dup: "Este e-mail já estava cadastrado. Você recebe as instruções assim que entrar na lista de testadores.",
      erro: "Não foi possível concluir o cadastro. Confira o e-mail e tente de novo, ou use o formulário de contato.",
      gmail: "Use um e-mail @gmail.com: o teste no Google Play só funciona com a conta Google do celular.",
      cap: { "01-abertura": "Abertura", "02-passagens": "Passagens", "03-rastreamento": "Rastreamento e Doppler", "04-modo": "Modo de operação", "05-satelites": "Satélites e filtros", "06-mapa": "Mapa", "07-ajustes": "Ajustes" }
    },
    en: {
      lead: "The amateur satellite tracker in your pocket: passes, live Doppler, map and antenna pointing with your phone's camera.",
      notice: "In closed testing on <strong>Google Play</strong>. Sign up below and get the install instructions by e-mail.",
      ctaTest: "I want to test", ctaShots: "See the screens", splashAlt: "PT2VHF Sat Tool for Android splash screen",
      featTitle: "Features",
      featIntro: "The phone version of PT2VHF SAT Tool, with its own SGP4/SDP4 orbital engine and data from CelesTrak and SatNOGS.",
      f1t: "Passes", f1: "Upcoming passes of your favourites over 48 h, with countdown, max elevation, AOS → LOS direction, naked-eye visibility and a 1 to 5 star quality rating.",
      f2t: "Live Doppler", f2: "Uplink and downlink frequencies corrected every second from SatNOGS DB transmitters, including linear and inverting transponders.",
      f3t: "Tracking", f3: "Azimuth, elevation, range, range rate, altitude, sub-satellite point, illumination and a polar plot of the pass.",
      f4t: "Camera pointing", f4: "Compass, GPS and sensors show how far to turn and raise the antenna. In augmented reality the camera shows the satellite, its track and the horizon.",
      f5t: "Map", f5: "OpenStreetMap with your favourites, ground track and footprint, without Google Play Services.",
      f6t: "Modes and filters", f6: "Pick each satellite's mode (FM, SSB/linear, CW, APRS, digital, SSTV) and filter satellites and passes by mode and category.",
      f7t: "ISS SSTV", f7: "Reception through the microphone with a built-in decoder (PD50 to PD240, Robot 36, Martin, Scottie) and automatic VIS detection.",
      f8t: "Alarms and log", f8: "Alerts before AOS of your favourites. QSO log with ADIF export for LoTW and upload to the QRZ.com logbook.",
      shotsTitle: "App screens", shotsIntro: "Swipe to see more. Tap a screen to enlarge it.",
      testTitle: "Become a tester",
      testIntro: "PT2VHF Sat Tool for Android is distributed through <strong>Google Play</strong>, with automatic updates from the store. Google requires a closed test before an app opens to everyone. Leave your Google account e-mail: you get a confirmation right away and, as soon as I add you to the testers list, the test link and step-by-step install instructions.",
      s1n: "Step 1", s1t: "Sign up with your Google account e-mail",
      emailLabel: "Google account e-mail", callLabel: "Callsign (optional)", submit: "I want to test",
      privacy: 'Your e-mail is only used for the testers list and to send the instructions. See the <a href="/privacidade">privacy policy</a>.',
      s2n: "Step 2", s2t: "Join the test and install from Google Play",
      s2list: '<li>Wait for the e-mail saying you were added to the testers list (this can take up to 1 day).</li><li>On your phone, open the test link from the e-mail with the <strong>same Google account</strong> you signed up with.</li><li>Tap <strong>"Become a tester"</strong>.</li><li>Tap <strong>"Download it on Google Play"</strong>, then <strong>"Install"</strong>.</li><li>Open the app, enter your callsign and allow location and notifications.</li>',
      s2help: 'If Google Play says the app is not available, you are not on the list yet or you used another Google account. Any trouble? Reach me through the <a href="/contato">contact form</a>.',
      reqTitle: "Requirements",
      newsTitle: "Current version: 0.5.3",
      newsList: "<li>App version on the splash screen.</li><li>New-version notice from Google Play as soon as the app opens.</li><li>Short <strong>SAT</strong> name under the phone icon (0.5.2).</li><li>Back on the first screen asks and closes the app for good; pass alarms keep working (0.5.2).</li>",
      nextTitle: "Next version: 0.8.0 (in Google Play review)",
      nextList: '<li><strong>Satellites in use (30 days)</strong>: <strong>In use (30 d)</strong> filter and "In use · 3 d ago" mark on satellites AMSAT confirmed heard in the last 30 days (0.8.0).</li><li><strong>Listen with RTL-SDR</strong>: with an RTL-SDR dongle on the phone (OTG cable and the free SDR driver app) or an rtl_tcp server, the app tunes the satellite downlink and corrects the Doppler shift through the whole pass. FM, USB, LSB, CW and AM, squelch, gain, ppm, bias-T, fine tuning and a spectrum with waterfall. Demo mode without hardware.</li><li><strong>Finished passes leave the list</strong>: at LOS the pass disappears right away, and the satellite comes back with its next pass.</li><li><strong>AMSAT status in every pass</strong>: Heard, Telemetry only, Not heard or Crew active badge, with the age of the last report (suggested by 2E0LXY).</li><li>Option, off by default, to hide satellites only "Not heard" in the last 24 h and skip their alarms.</li><li><strong>Report to AMSAT</strong> button on the tracking screen, to send what you heard during the pass.</li><li>Data: AMSAT, <a href="https://status.amsat.org">status.amsat.org</a> (CC BY 4.0).</li>',
      reqList: "<li>Android 8.0 or newer</li><li>Internet to download orbital elements and frequencies (pass prediction then works offline)</li><li>GPS or manual location (default: Brasília)</li><li>Compass and accelerometer for pointing; rear camera for augmented reality</li><li>Portuguese and English interface, following the phone language</li>",
      ok: "Thanks for signing up! Check your e-mail (and spam folder): the test link and install instructions arrive there.",
      dup: "This e-mail was already signed up. You will get the instructions once you are on the testers list.",
      erro: "We could not complete the sign-up. Check the e-mail and try again, or use the contact form.",
      gmail: "Please use a @gmail.com address: the Google Play test only works with the Google account on your phone.",
      cap: { "01-abertura": "Splash", "02-passagens": "Passes", "03-rastreamento": "Tracking and Doppler", "04-modo": "Operating mode", "05-satelites": "Satellites and filters", "06-mapa": "Map", "07-ajustes": "Settings" }
    }
  };
  function lang() { return (document.documentElement.lang || "pt").toLowerCase().split("-")[0] === "pt" ? "pt" : "en"; }
  function apply() {
    var code = lang(), d = T[code];
    Array.prototype.forEach.call(document.querySelectorAll("[data-sat-i18n]"), function (el) {
      var k = el.getAttribute("data-sat-i18n"); if (d[k]) el.innerHTML = d[k];
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-sat-i18n-alt]"), function (el) {
      var k = el.getAttribute("data-sat-i18n-alt"); if (d[k]) el.alt = d[k];
    });
    Array.prototype.forEach.call(document.querySelectorAll("#shots figure[data-shot]"), function (f) {
      var c = d.cap[f.getAttribute("data-shot")]; if (!c) return;
      f.querySelector("figcaption").textContent = c; f.querySelector("img").alt = c;
    });
    var li = document.querySelector('.testers-form input[name="lang"]'); if (li) li.value = code;
    var st = new URLSearchParams(location.search).get("testers"), el = document.getElementById("testers-status");
    if (el && (st === "ok" || st === "dup" || st === "erro" || st === "gmail")) { el.textContent = d[st]; el.hidden = false; el.classList.toggle("err", st === "erro" || st === "gmail"); }
  }
  apply();
  // Só @gmail.com: o teste do Google Play precisa da conta Google do celular.
  var em = document.querySelector('.testers-form input[name="email"]');
  if (em) em.addEventListener("input", function () {
    var v = em.value.trim().toLowerCase();
    em.setCustomValidity(v && v.indexOf("@") > 0 && !/@(gmail|googlemail)\.com$/.test(v) ? T[lang()].gmail : "");
  });
  if (window.MutationObserver) new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // Ampliar a tela tocada.
  document.addEventListener("click", function (e) {
    var img = e.target.closest && e.target.closest("#shots img");
    var open = document.querySelector(".shot-view");
    if (open) { open.remove(); return; }
    if (!img) return;
    var v = document.createElement("div"); v.className = "shot-view";
    var big = document.createElement("img"); big.src = img.src; big.alt = img.alt; v.appendChild(big);
    document.body.appendChild(v);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { var o = document.querySelector(".shot-view"); if (o) o.remove(); } });
})();
