<?php
/**
 * PT2VHF — configuração e textos do cadastro de testadores dos apps Android no teste fechado do Google Play.
 * Usado por testers.php (formulário) e testers_export.php (envio das instruções aos pendentes).
 * Não é servido diretamente (.htaccess devolve 404).
 */
declare(strict_types=1);
require_once __DIR__ . '/mail_lib.php';
require_once __DIR__ . '/sonde_apk_lib.php';

const PT2VHF_TESTERS_PER_IP_DAY = 5;
const PT2VHF_TESTERS_MAX = 5000;
const PT2VHF_TESTERS_BCC = 'alexpmr@gmail.com';
// Repetidoras: teste fechado aberto no Google Play desde 14/12/2026. O inscrito recebe só a confirmação; as instruções
// saem depois que o mantenedor o inclui na Play Console (testers_export.php, POST send=1), pedido do Alex em 15/12/2026.
const PT2VHF_REPETIDORAS_PLAY_LIVE = true;
// Sat Tool for Android: teste fechado aberto no Google Play (com.pt2vhf.sattool, faixa Alpha) desde 22/12/2026. O inscrito
// recebe só a confirmação; uma rotina do Claude inclui o e-mail na lista de testadores da Play Console e só então manda as
// instruções pelo Gmail do mantenedor (Alex, 22/12/2026).
const PT2VHF_SAT_ANDROID_PLAY_LIVE = true;
// Mesh Mapper: teste interno aberto a quem se inscreve no site desde 25/12/2026.
const PT2VHF_MESHMAPPER_PLAY_LIVE = true;
// Mesh Analyzer para Android: teste interno aberto no Google Play desde 25/12/2026.
const PT2VHF_MESHANALYZER_PLAY_LIVE = true;
const PT2VHF_TESTERS_APPS = array(
    'aprs-android' => array('name' => 'PT2VHF APRS Client', 'package' => 'com.pt2vhf.aprs', 'csv' => 'testers-aprs-android.csv',
        'page' => '/aprs', 'anchor' => 'google-play', 'apk_over' => true),
    'speed' => array('name' => 'PT2VHF Speed Alert', 'package' => 'com.pt2vhf.speedalert', 'csv' => 'testers-speed.csv',
        'page' => '/speed', 'anchor' => 'testadores', 'apk_over' => false),
    // Sonde Finder: teste fechado aprovado no Google Play (28/11/2026). Mesmo fluxo dos demais: o mantenedor inclui o
    // e-mail na lista de testadores e o inscrito recebe as instruções do Play ("Tornar-se testador"), sem o APK do site.
    'sonde' => array('name' => 'PT2VHF Sonde Finder', 'package' => 'com.pt2vhf.sondefinder', 'csv' => 'testers-sonde.csv',
        'page' => '/sonde', 'anchor' => 'testadores', 'apk_over' => false),
    // Repetidoras: mesmo fluxo manual dos demais (o inscrito é incluído na lista de e-mails da Play Console a cada
    // pedido), com indicativo obrigatório. Enquanto o app não estiver no Google Play (PT2VHF_REPETIDORAS_PLAY_LIVE =
    // false), o inscrito recebe só a confirmação; ao abrir o teste, inclua os pendentes na Play Console, mude para true
    // e envie as instruções a eles com testers_export.php (POST send=1, mesma chave).
    'repetidoras' => array('name' => 'PT2VHF Repetidoras', 'package' => 'com.pt2vhf.repetidoras', 'csv' => 'testers-repetidoras.csv',
        'page' => '/repetidoras', 'anchor' => 'testadores', 'apk_over' => false, 'call_required' => true,
        'instructions' => PT2VHF_REPETIDORAS_PLAY_LIVE, 'instructions_on_signup' => false, 'received_mail' => false, 'gmail_only' => true),
    'sat-android' => array('name' => 'PT2VHF Sat Tool for Android', 'package' => 'com.pt2vhf.sattool', 'csv' => 'testers-sat-android.csv',
        'page' => '/sat', 'anchor' => 'testadores', 'apk_over' => false,
        'instructions' => PT2VHF_SAT_ANDROID_PLAY_LIVE, 'live_flag' => 'PT2VHF_SAT_ANDROID_PLAY_LIVE',
        'instructions_on_signup' => false),
    // SDR Tool para Android: o inscrito não recebe e-mail automático. Uma rotina do Claude inclui o e-mail na lista de
    // testadores da Play Console e só então responde com as instruções, pelo Gmail do mantenedor (Alex, 22/12/2026).
    'sdr-android' => array('name' => 'PT2VHF SDR Tool for Android', 'package' => 'com.pt2vhf.sdr', 'csv' => 'testers-sdr-android.csv',
        'page' => '/sdr', 'anchor' => 'testadores', 'apk_over' => false,
        'instructions_on_signup' => false, 'received_mail' => false),
    // Mesh Mapper: por enquanto só no teste interno do Google Play. O inscrito recebe a confirmação; uma rotina do Claude inclui
    // o e-mail na lista de testadores da Play Console e só então manda as instruções pelo Gmail do mantenedor (Alex, 25/12/2026).
    // 'optin' é o link do teste interno; tirar quando o teste fechado abrir, para voltar ao link comum. O envio manual de
    // testers_export.php (send=1) não sabe quem a rotina já atendeu: usar só se ela parar, marcando antes os atendidos (done=).
    'meshmapper' => array('name' => 'PT2VHF Mesh Mapper', 'package' => 'com.pt2vhf.meshmapper', 'csv' => 'testers-meshmapper.csv',
        'page' => '/meshmapper', 'anchor' => 'testadores', 'apk_over' => false,
        'person' => true, // pede o nome no lugar do indicativo, para os e-mails chamarem a pessoa pelo nome (Alex, 25/12/2026)
        'instructions' => PT2VHF_MESHMAPPER_PLAY_LIVE, 'live_flag' => 'PT2VHF_MESHMAPPER_PLAY_LIVE',
        'optin' => 'https://play.google.com/apps/internaltest/4700969407077516790',
        'instructions_on_signup' => false, 'routine' => true),
    // Mesh Analyzer para Android: mesmo fluxo do Mesh Mapper (confirmação do site; a rotina do Claude inclui o e-mail na
    // Play Console e só então manda as instruções). O formulário fica na página do programa de PC, /mesh (Alex, 25/12/2026).
    // 'optin' é o link do teste interno; tirar quando o teste fechado abrir.
    'meshanalyzer' => array('name' => 'PT2VHF Mesh Analyzer', 'package' => 'com.pt2vhf.meshanalyzer', 'csv' => 'testers-meshanalyzer.csv',
        'page' => '/mesh', 'anchor' => 'testadores', 'apk_over' => false, 'person' => true,
        'instructions' => PT2VHF_MESHANALYZER_PLAY_LIVE, 'live_flag' => 'PT2VHF_MESHANALYZER_PLAY_LIVE',
        'optin' => 'https://play.google.com/apps/internaltest/4700384346132851656',
        'instructions_on_signup' => false, 'routine' => true),
);

/**
 * Nome de pessoa limpo, ou '' se inválido. Só palavras que começam com letra (cabe um indicativo), hífen, apóstrofo e ponto de abreviação: o nome vai no
 * e-mail de confirmação, que não pode servir para mandar links ou recados a terceiros, e no CSV, que usa vírgulas.
 */
function pt2vhf_testers_person($raw): string {
    if (!is_string($raw)) return '';
    $name = trim((string)preg_replace('/\s+/u', ' ', $raw));
    return preg_match("/^(?=.{1,60}$)\p{L}[\p{L}\p{M}\p{N}'’-]*\.?(?: \p{L}[\p{L}\p{M}\p{N}'’-]*\.?){0,7}$/uD", $name) ? $name : '';
}

/** Confirmação de recebimento, sem links do Play (teste ainda não liberado); com 'apk', inclui o APK provisório. */
function pt2vhf_testers_received_mail(array $app, string $email, string $lang, string $person = ''): bool {
    $hi = $person !== '' ? ' ' . $person : '';
    $name = $app['name'];
    $page = 'https://www.pt2vhf.com' . $app['page'];
    $apk = !empty($app['apk']) ? pt2vhf_sonde_apk_text($lang) : '';
    if ($lang === 'pt') {
        $subject = "$name: cadastro recebido";
        $body = "Olá$hi,\n\nRecebemos o seu cadastro para testar o $name no Google Play.\n\n"
            . "Assim que este e-mail for incluído no teste fechado, você recebe outra mensagem com o link e os passos para instalar.\n\n"
            . $apk
            . "73,\nPT2VHF\n$page\n\n"
            . "Você recebeu esta mensagem porque cadastrou este e-mail em www.pt2vhf.com. Para sair da lista, responda pedindo a exclusão.\n";
    } elseif ($lang === 'es') {
        $subject = "$name: registro recibido";
        $body = "Hola$hi,\n\nRecibimos tu registro para probar $name en Google Play.\n\n"
            . "Cuando este correo se incluya en la prueba cerrada, recibirás otro mensaje con el enlace y los pasos para instalar.\n\n"
            . $apk
            . "73,\nPT2VHF\n$page\n\n"
            . "Recibiste este mensaje porque registraste este correo en www.pt2vhf.com. Para salir de la lista, responde pidiendo la baja.\n";
    } else {
        $subject = "$name: sign-up received";
        $body = "Hello$hi,\n\nWe received your sign-up to test $name on Google Play.\n\n"
            . "As soon as this e-mail is added to the closed test, you will get another message with the link and the steps to install.\n\n"
            . $apk
            . "73,\nPT2VHF\n$page\n\n"
            . "You received this message because this e-mail was registered at www.pt2vhf.com. To leave the list, reply asking for removal.\n";
    }
    return pt2vhf_send_mail($email, $subject, $body, PT2VHF_TESTERS_BCC, 'PT2VHF');
}

function pt2vhf_testers_mail(array $app, string $email, string $call, string $lang): bool {
    $hi = $call !== '' ? ' ' . $call : '';
    $name = $app['name'];
    $hl = ['pt' => 'pt-BR', 'en' => 'en', 'es' => 'es', 'fr' => 'fr', 'de' => 'de', 'it' => 'it', 'zh' => 'zh-CN', 'pl' => 'pl', 'ms' => 'ms', 'hu' => 'hu', 'tr' => 'tr', 'cs' => 'cs', 'id' => 'id', 'th' => 'th'];
    $optin = $app['optin'] ?? 'https://play.google.com/apps/testing/' . $app['package'] . '?hl=' . ($hl[$lang] ?? 'en');
    $store = 'https://play.google.com/store/apps/details?id=' . $app['package'];
    $page = 'https://www.pt2vhf.com' . $app['page'];
    if ($lang === 'pt') {
        $subject = "$name: como testar no Google Play";
        $apk = $app['apk_over'] ? "Se você já usa o APK do site, a versão do Google Play instala por cima, sem perder as configurações.\n\n"
                                : "Se você instalou o APK do site, talvez seja preciso desinstalá-lo antes de instalar pela Play Store.\n\n";
        $body = "Olá$hi,\n\nObrigado por se cadastrar para testar o $name no Google Play.\n\n"
            . "Como participar:\n"
            . "1. Vamos incluir este e-mail na lista de testadores do Google Play (em até 1 dia).\n"
            . "2. No celular Android, abra o link abaixo e toque em \"Become a tester\" (a página do Play aparece em inglês):\n   $optin\n"
            . "3. Instale o app pela página da loja:\n   $store\n\n"
            . "Os links funcionam assim que o seu e-mail estiver na lista de testadores.\n" . $apk
            . "Para o app ser publicado, o Google pede que os testadores fiquem no teste por pelo menos 14 dias.\n"
            . "Use o app normalmente e mande sugestões ou problemas respondendo a este e-mail.\n\n"
            . "73,\nPT2VHF\n$page\n\n"
            . "Você recebeu esta mensagem porque cadastrou este e-mail em www.pt2vhf.com. Para sair da lista, responda pedindo a exclusão.\n";
    } elseif ($lang === 'es') {
        $subject = "$name: cómo probar en Google Play";
        $apk = $app['apk_over'] ? "Si ya usas el APK del sitio, la versión de Google Play se instala encima sin perder la configuración.\n\n"
                                : "Si instalaste el APK del sitio, quizá debas desinstalarlo antes de instalar desde Play Store.\n\n";
        $body = "Hola$hi,\n\nGracias por registrarte para probar $name en Google Play.\n\n"
            . "Cómo participar:\n"
            . "1. Incluiremos este correo en la lista de testers de Google Play (en hasta 1 día).\n"
            . "2. En el teléfono Android, abre el enlace y toca \"Become a tester\" (la página de Play aparece en inglés):\n   $optin\n"
            . "3. Instala la app desde la página de la tienda:\n   $store\n\n"
            . "Los enlaces funcionan cuando tu correo esté en la lista de testers.\n" . $apk
            . "Para publicar la app, Google pide que los testers permanezcan en la prueba al menos 14 días.\n"
            . "Usa la app con normalidad y envía sugerencias o problemas respondiendo a este correo.\n\n"
            . "73,\nPT2VHF\n$page\n\n"
            . "Recibiste este mensaje porque registraste este correo en www.pt2vhf.com. Para salir de la lista, responde pidiendo la baja.\n";
    } else {
        $subject = "$name: how to test on Google Play";
        $apk = $app['apk_over'] ? "If you already use the APK from the website, the Google Play version installs over it and keeps your settings.\n\n"
                                : "If you installed the APK from the website, you may need to uninstall it before installing from Play Store.\n\n";
        $body = "Hello$hi,\n\nThank you for signing up to test $name on Google Play.\n\n"
            . "How to join:\n"
            . "1. We will add this e-mail to the Google Play testers list (within 1 day).\n"
            . "2. On your Android phone, open the link below and tap \"Become a tester\":\n   $optin\n"
            . "3. Install the app from the store page:\n   $store\n\n"
            . "The links work once your e-mail is on the testers list.\n" . $apk
            . "To publish the app, Google asks testers to stay in the test for at least 14 days.\n"
            . "Use the app normally and send suggestions or problems by replying to this e-mail.\n\n"
            . "73,\nPT2VHF\n$page\n\n"
            . "You received this message because this e-mail was registered at www.pt2vhf.com. To leave the list, reply asking for removal.\n";
    }
    return pt2vhf_send_mail($email, $subject, $body, PT2VHF_TESTERS_BCC, 'PT2VHF');
}

/** Avisa o mantenedor de cada inscrição nova, para ele incluir o e-mail na lista de testadores da Play Console. */
function pt2vhf_testers_notify_admin(string $product, array $app, string $email, string $call, string $lang): bool {
    $subject = '[Testador · ' . preg_replace('/^PT2VHF\s+/', '', $app['name']) . '] ' . $email . ($call !== '' ? ' — ' . $call : '');
    $body = "Nova inscrição para o teste fechado do {$app['name']} no Google Play.\n\n"
        . "E-mail: $email\n"
        . (!empty($app['person']) ? 'Nome: ' : 'Indicativo: ') . ($call !== '' ? $call : '(não informado)') . "\n"
        . "Idioma: $lang\n\n"
        . (!empty($app['routine']) ? "Uma rotina do Claude inclui o e-mail na Play Console e envia as instruções, de hora em hora.\n"
            : (($app['instructions'] ?? true)
            ? "Incluir na Play Console: {$app['package']} → Testes → Teste fechado → Testadores.\n"
              . (($app['instructions_on_signup'] ?? true) ? ''
                  : (($app['received_mail'] ?? true) ? 'O inscrito recebeu só a confirmação' : 'O inscrito ainda não recebeu e-mail')
                    . ": depois de incluí-lo, envie as instruções (testers_export.php, POST send=1).\n")
            : "O app ainda não está no Google Play: o inscrito recebeu só a confirmação. Ao abrir o teste fechado, inclua os pendentes, mude "
              . ($app['live_flag'] ?? 'PT2VHF_REPETIDORAS_PLAY_LIVE') . " para true e envie as instruções (testers_export.php, POST send=1).\n"))
        . "Pendentes deste app: www.pt2vhf.com/testers_export.php?app=$product (com a chave).\n";
    return pt2vhf_send_mail(PT2VHF_TESTERS_BCC, $subject, $body, $email);
}
