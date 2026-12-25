<?php
/**
 * PT2VHF — cadastro de testadores dos apps Android no teste fechado do Google Play
 * (PT2VHF APRS Client, PT2VHF Speed Alert, PT2VHF Sonde Finder, PT2VHF Repetidoras, PT2VHF Sat Tool for Android, PT2VHF SDR Tool for Android e PT2VHF Mesh Mapper). Configuração e textos em testers_lib.php.
 *
 * Recebe por POST: email, call (opcional; nos apps com 'person', o campo é name, obrigatório, e ocupa o lugar do indicativo), lang (opcional), product ("aprs-android", "speed", "sonde", "repetidoras", "sat-android", "sdr-android" ou "meshmapper"; sem product =
 * aprs-android, como nas versões anteriores) e website (armadilha anti-robô).
 * Grava em pt2vhf-private-data/testers-<product>.csv (fora de public_html, preservado em deploys), uma linha por
 * e-mail, no formato que a Play Console aceita para a lista de testadores (primeira coluna = e-mail).
 * E-mail repetido no mesmo app não é gravado de novo.
 * Nenhum IP é gravado: o limite por IP usa HMAC com chave diária, como em stations_lib.php.
 * Cadastro novo gera um aviso por e-mail ao mantenedor (que inclui o inscrito na lista de testadores da Play Console;
 * pendentes em testers_export.php?app=<product>) e uma confirmação ao inscrito com as instruções do teste.
 * Resposta: redireciona de volta para a página do app com ?testers=ok|dup|erro#<âncora>,
 * ou JSON {status} quando o pedido aceita application/json.
 */
declare(strict_types=1);
require_once __DIR__ . '/testers_lib.php';

$product = is_string($_POST['product'] ?? null) ? $_POST['product'] : 'aprs-android';
$app = PT2VHF_TESTERS_APPS[$product] ?? null;

function pt2vhf_testers_reply(string $status, ?array $app): void {
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    if (strpos($accept, 'application/json') !== false) {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(array('status' => $status));
    } else {
        $app = $app ?? PT2VHF_TESTERS_APPS['aprs-android'];
        // Sonde Finder: o download só aparece depois do formulário (a página do app não tem o link do APK).
        if (!empty($app['apk']) && PT2VHF_SONDE_APK_ACTIVE && ($status === 'ok' || $status === 'dup') && empty($GLOBALS['pt2vhf_robot'])) {
            $t = pt2vhf_sonde_dl_token();
            if ($t !== '') {
                $lang = strtolower(substr(trim((string)($_POST['lang'] ?? 'pt')), 0, 2));
                header('Location: /sonde-baixar.php?t=' . rawurlencode($t) . '&lang=' . rawurlencode($lang), true, 303);
                exit;
            }
        }
        header('Location: ' . $app['page'] . '?testers=' . rawurlencode($status) . '#' . $app['anchor'], true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit;
}
if ($app === null) pt2vhf_testers_reply('erro', null);
if (trim((string)($_POST['website'] ?? '')) !== '') { $GLOBALS['pt2vhf_robot'] = true; pt2vhf_testers_reply('ok', $app); } // robô: finge sucesso, sem download

$email = strtolower(trim((string)($_POST['email'] ?? '')));
if ($email === '' || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) pt2vhf_testers_reply('erro', $app);
// Só @gmail.com: o teste do Play precisa da conta Google do celular (pedido do Alex, 15/12, todos os apps).
// Um app que não use o Play pode desligar com 'gmail_only' => false.
if (($app['gmail_only'] ?? true) && !preg_match('/@(gmail|googlemail)\.com$/D', $email)) pt2vhf_testers_reply('gmail', $app);
// Campo repetido (só o Mesh Mapper tem): pega erro de digitação. Ausente = página antiga ainda no cache do visitante.
if (isset($_POST['email2']) && strtolower(trim((string)$_POST['email2'])) !== $email) pt2vhf_testers_reply('erro', $app);
$call = strtoupper(trim((string)($_POST['call'] ?? '')));
if ($call !== '' && !preg_match('~^[A-Z0-9/]{3,16}(-[0-9]{1,2})?$~D', $call)) $call = '';
if ($call === '' && !empty($app['call_required'])) pt2vhf_testers_reply('erro', $app);
if (!empty($app['person'])) {
    $call = pt2vhf_testers_person($_POST['name'] ?? null);
    if ($call === '') pt2vhf_testers_reply('erro', $app);
}
$lang = strtolower(substr(trim((string)($_POST['lang'] ?? 'pt')), 0, 2));

$dir = dirname(__DIR__) . '/pt2vhf-private-data';
if (!is_dir($dir) && !@mkdir($dir, 0700, true)) pt2vhf_testers_reply('erro', $app);
$path = $dir . '/' . $app['csv'];
$limitsPath = $dir . '/testers-limits.json';

$fh = @fopen($path, 'c+');
if (!$fh) pt2vhf_testers_reply('erro', $app);
try {
    if (!flock($fh, LOCK_EX)) pt2vhf_testers_reply('erro', $app);

    // Limite por IP (HMAC com chave que muda a cada dia UTC; nada de IP em claro), somando os dois apps.
    $today = gmdate('Y-m-d');
    $limits = json_decode((string)@file_get_contents($limitsPath), true);
    if (!is_array($limits) || ($limits['day'] ?? '') !== $today) {
        $limits = array('day' => $today, 'key' => bin2hex(random_bytes(16)), 'ip' => array());
    }
    $ipKey = substr(hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? ''), $limits['key']), 0, 16);
    if (($limits['ip'][$ipKey] ?? 0) >= PT2VHF_TESTERS_PER_IP_DAY) pt2vhf_testers_reply('erro', $app);

    $rows = array();
    $contents = stream_get_contents($fh);
    foreach (preg_split('/\r?\n/', (string)$contents) as $line) {
        $first = strtolower(trim(explode(',', $line)[0]));
        if ($first !== '') $rows[$first] = true;
    }
    if (isset($rows[$email])) pt2vhf_testers_reply('dup', $app);
    if (count($rows) >= PT2VHF_TESTERS_MAX) pt2vhf_testers_reply('erro', $app);

    fseek($fh, 0, SEEK_END);
    // Formato aceito pela Play Console: e-mail na primeira coluna. Indicativo (ou nome) e data ajudam o mantenedor.
    fwrite($fh, $email . ',' . $call . ',' . gmdate('Y-m-d\TH:i:s\Z') . "\n");
    fflush($fh);

    $limits['ip'][$ipKey] = ($limits['ip'][$ipKey] ?? 0) + 1;
    @file_put_contents($limitsPath, json_encode($limits), LOCK_EX);
} finally {
    flock($fh, LOCK_UN);
    fclose($fh);
}
pt2vhf_testers_notify_admin($product, $app, $email, $call, $lang); // aviso ao mantenedor para incluir na Play Console
// confirmação ao inscrito; falha de envio não desfaz o cadastro
if (($app['instructions'] ?? true) && ($app['instructions_on_signup'] ?? true)) pt2vhf_testers_mail($app, $email, $call, $lang);
elseif ($app['received_mail'] ?? true) pt2vhf_testers_received_mail($app, $email, $lang, !empty($app['person']) ? $call : '');
// 'received_mail' => false: o inscrito só recebe as instruções, depois de incluído na Play Console
pt2vhf_testers_reply('ok', $app);
