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
// Repetidoras: o app ainda não existe na Play Console (14/12/2026). true quando o teste fechado estiver aberto.
const PT2VHF_REPETIDORAS_PLAY_LIVE = false;
const PT2VHF_TESTERS_APPS = array(
    'aprs-android' => array('name' => 'PT2VHF APRS Client', 'package' => 'com.pt2vhf.aprs', 'csv' => 'testers-aprs-android.csv',
        'page' => '/aprs-android', 'anchor' => 'google-play', 'apk_over' => true),
    'speed' => array('name' => 'PT2VHF Speed Alert', 'package' => 'com.pt2vhf.speedalert', 'csv' => 'testers-speed.csv',
        'page' => '/speed', 'anchor' => 'testadores', 'apk_over' => false),
    // Sonde Finder: teste fechado aprovado no Google Play (28/11/2026). Mesmo fluxo dos demais: o mantenedor inclui o
    // e-mail na lista de testadores e o inscrito recebe as instruções do Play ("Tornar-se testador"), sem o APK do site.
    'sonde' => array('name' => 'PT2VHF Sonde Finder', 'package' => 'com.pt2vhf.sondefinder', 'csv' => 'testers-sonde.csv',
        'page' => '/sonde', 'anchor' => 'testadores', 'apk_over' => false),
    // Repetidoras: inclusão automática. A lista de testadores do teste fechado na Play Console é o Google Group
    // 'group' (aberto: qualquer conta Google entra sozinha), então ninguém precisa incluir e-mails à mão. O e-mail de
    // resposta já traz os 3 passos (entrar no grupo, "Tornar-se testador", instalar) e a inscrição fica atendida.
    // Indicativo obrigatório. Enquanto o app não estiver no Google Play (PT2VHF_REPETIDORAS_PLAY_LIVE = false), o
    // inscrito recebe só a confirmação; ao abrir o teste, mude para true e envie as instruções aos pendentes com
    // testers_export.php (POST send=1, mesma chave).
    'repetidoras' => array('name' => 'PT2VHF Repetidoras', 'package' => 'com.pt2vhf.repetidoras', 'csv' => 'testers-repetidoras.csv',
        'page' => '/repetidoras', 'anchor' => 'testadores', 'apk_over' => false, 'call_required' => true,
        'group' => 'pt2vhf-repetidoras-testers', 'instructions' => PT2VHF_REPETIDORAS_PLAY_LIVE),
);

/** Endereço do Google Group que serve de lista de testadores do app, ou '' quando o app usa lista de e-mails. */
function pt2vhf_testers_group_url(array $app): string {
    return !empty($app['group']) ? 'https://groups.google.com/g/' . $app['group'] : '';
}

/** Arquivo CSV de inscrições do app, em pt2vhf-private-data (fora de public_html). */
function pt2vhf_testers_csv_path(array $app): string {
    return pt2vhf_mail_private_dir() . '/' . $app['csv'];
}

/** Confirmação de recebimento, sem links do Play (teste ainda não liberado); com 'apk', inclui o APK provisório. */
function pt2vhf_testers_received_mail(array $app, string $email, string $lang): bool {
    $name = $app['name'];
    $page = 'https://www.pt2vhf.com' . $app['page'];
    $apk = !empty($app['apk']) ? pt2vhf_sonde_apk_text($lang) : '';
    if ($lang === 'pt') {
        $subject = "$name: cadastro recebido";
        $body = "Olá,\n\nRecebemos o seu cadastro para testar o $name no Google Play.\n\n"
            . "Assim que este e-mail for incluído no teste fechado, você recebe outra mensagem com o link e os passos para instalar.\n\n"
            . $apk
            . "73,\nPT2VHF\n$page\n\n"
            . "Você recebeu esta mensagem porque cadastrou este e-mail em www.pt2vhf.com. Para sair da lista, responda pedindo a exclusão.\n";
    } elseif ($lang === 'es') {
        $subject = "$name: registro recibido";
        $body = "Hola,\n\nRecibimos tu registro para probar $name en Google Play.\n\n"
            . "Cuando este correo se incluya en la prueba cerrada, recibirás otro mensaje con el enlace y los pasos para instalar.\n\n"
            . $apk
            . "73,\nPT2VHF\n$page\n\n"
            . "Recibiste este mensaje porque registraste este correo en www.pt2vhf.com. Para salir de la lista, responde pidiendo la baja.\n";
    } else {
        $subject = "$name: sign-up received";
        $body = "Hello,\n\nWe received your sign-up to test $name on Google Play.\n\n"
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
    $optin = 'https://play.google.com/apps/testing/' . $app['package'] . '?hl=' . ($hl[$lang] ?? 'en');
    $store = 'https://play.google.com/store/apps/details?id=' . $app['package'];
    $page = 'https://www.pt2vhf.com' . $app['page'];
    $group = pt2vhf_testers_group_url($app);
    if ($lang === 'pt') {
        $subject = "$name: como testar no Google Play";
        $step1 = $group !== ''
            ? "1. Com a conta Google do seu celular, entre no grupo de testadores e toque em \"Participar do grupo\":\n   $group\n"
            : "1. Vamos incluir este e-mail na lista de testadores do Google Play (em até 1 dia).\n";
        $when = $group !== '' ? "O link do teste funciona alguns minutos depois de você entrar no grupo, com a mesma conta Google.\n"
                              : "Os links funcionam assim que o seu e-mail estiver na lista de testadores.\n";
        $apk = $app['apk_over'] ? "Se você já usa o APK do site, a versão do Google Play instala por cima, sem perder as configurações.\n\n"
                                : "Se você instalou o APK do site, talvez seja preciso desinstalá-lo antes de instalar pela Play Store.\n\n";
        $body = "Olá$hi,\n\nObrigado por se cadastrar para testar o $name no Google Play.\n\n"
            . "Como participar:\n"
            . $step1
            . "2. No celular Android, abra o link abaixo e toque em \"Tornar-se testador\":\n   $optin\n"
            . "3. Instale o app pela página da loja:\n   $store\n\n"
            . $when . $apk
            . "Para o app ser publicado, o Google pede que os testadores fiquem no teste por pelo menos 14 dias.\n"
            . "Use o app normalmente e mande sugestões ou problemas respondendo a este e-mail.\n\n"
            . "73,\nPT2VHF\n$page\n\n"
            . "Você recebeu esta mensagem porque cadastrou este e-mail em www.pt2vhf.com. Para sair da lista, responda pedindo a exclusão.\n";
    } elseif ($lang === 'es') {
        $subject = "$name: cómo probar en Google Play";
        $step1 = $group !== ''
            ? "1. Con la cuenta Google de tu teléfono, entra al grupo de testers y toca \"Unirse al grupo\":\n   $group\n"
            : "1. Incluiremos este correo en la lista de testers de Google Play (en hasta 1 día).\n";
        $when = $group !== '' ? "El enlace de la prueba funciona unos minutos después de entrar al grupo, con la misma cuenta Google.\n"
                              : "Los enlaces funcionan cuando tu correo esté en la lista de testers.\n";
        $apk = $app['apk_over'] ? "Si ya usas el APK del sitio, la versión de Google Play se instala encima sin perder la configuración.\n\n"
                                : "Si instalaste el APK del sitio, quizá debas desinstalarlo antes de instalar desde Play Store.\n\n";
        $body = "Hola$hi,\n\nGracias por registrarte para probar $name en Google Play.\n\n"
            . "Cómo participar:\n"
            . $step1
            . "2. En el teléfono Android, abre el enlace y toca \"Convertirse en tester\":\n   $optin\n"
            . "3. Instala la app desde la página de la tienda:\n   $store\n\n"
            . $when . $apk
            . "Para publicar la app, Google pide que los testers permanezcan en la prueba al menos 14 días.\n"
            . "Usa la app con normalidad y envía sugerencias o problemas respondiendo a este correo.\n\n"
            . "73,\nPT2VHF\n$page\n\n"
            . "Recibiste este mensaje porque registraste este correo en www.pt2vhf.com. Para salir de la lista, responde pidiendo la baja.\n";
    } else {
        $subject = "$name: how to test on Google Play";
        $step1 = $group !== ''
            ? "1. With the Google account on your phone, join the testers group and tap \"Join group\":\n   $group\n"
            : "1. We will add this e-mail to the Google Play testers list (within 1 day).\n";
        $when = $group !== '' ? "The test link works a few minutes after you join the group, with the same Google account.\n"
                              : "The links work once your e-mail is on the testers list.\n";
        $apk = $app['apk_over'] ? "If you already use the APK from the website, the Google Play version installs over it and keeps your settings.\n\n"
                                : "If you installed the APK from the website, you may need to uninstall it before installing from Play Store.\n\n";
        $body = "Hello$hi,\n\nThank you for signing up to test $name on Google Play.\n\n"
            . "How to join:\n"
            . $step1
            . "2. On your Android phone, open the link below and tap \"Become a tester\":\n   $optin\n"
            . "3. Install the app from the store page:\n   $store\n\n"
            . $when . $apk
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
        . 'Indicativo: ' . ($call !== '' ? $call : '(não informado)') . "\n"
        . "Idioma: $lang\n\n"
        . (!empty($app['group'])
            ? (!empty($app['instructions'])
                ? "Nada a fazer: o inscrito recebeu as instruções e entra sozinho no grupo {$app['group']}@googlegroups.com, que é a lista de testadores.\n"
                : "O app ainda não está no Google Play: o inscrito recebeu só a confirmação. Ao abrir o teste fechado, mude PT2VHF_REPETIDORAS_PLAY_LIVE para true e envie as instruções aos pendentes (testers_export.php, POST send=1).\n")
            : "Incluir na Play Console: {$app['package']} → Testes → Teste fechado → Testadores.\n")
        . "Pendentes deste app: www.pt2vhf.com/testers_export.php?app=$product (com a chave).\n";
    return pt2vhf_send_mail(PT2VHF_TESTERS_BCC, $subject, $body, $email);
}
