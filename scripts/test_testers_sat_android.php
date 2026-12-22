<?php
/**
 * Cadastro de testadores do PT2VHF Sat Tool for Android (testers.php + testers_lib.php), sem rede e sem SMTP:
 * o mail() do PHP grava cada mensagem num arquivo (sendmail_path falso).
 * - indicativo opcional; e-mail vai para testers-sat-android.csv; volta para /sat#testadores;
 * - antes do teste abrir no Google Play: o inscrito recebe só a confirmação;
 * - com o teste aberto: o inscrito recebe só a confirmação (as instruções saem depois, pela rotina);
 *   o texto das instruções traz "Tornar-se testador" e a loja do pacote com.pt2vhf.sattool.
 * Uso: php scripts/test_testers_sat_android.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) { fwrite(STDERR, "FALHOU: $message\n"); exit(1); }
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-testers-sat-' . getmypid();
$public = $tmp . '/public_html';
$private = $tmp . '/pt2vhf-private-data';
$box = $tmp . '/mails';
foreach (array($public, $private, $box) as $d) check(@mkdir($d, 0700, true) || is_dir($d), "Criar $d");
foreach (array('testers.php', 'testers_lib.php', 'mail_lib.php', 'sonde_apk_lib.php') as $f) copy($root . '/' . $f, $public . '/' . $f);
$sendmail = $tmp . '/sendmail.sh';
file_put_contents($sendmail, "#!/bin/sh\ncat > \"$box/\$(date +%s%N).eml\"\n");
chmod($sendmail, 0700);

$port = random_int(30001, 50000);
$proc = proc_open(array(PHP_BINARY, '-d', 'sendmail_path=' . $sendmail, '-S', '127.0.0.1:' . $port, '-t', $public),
    array(0 => array('pipe', 'r'), 1 => array('file', $tmp . '/web.log', 'w'), 2 => array('file', $tmp . '/web.log', 'a')), $pipes);
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);

function post(int $port, array $data): string {
    $ctx = stream_context_create(array('http' => array('method' => 'POST', 'follow_location' => 0, 'ignore_errors' => true,
        'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => http_build_query($data))));
    @file_get_contents("http://127.0.0.1:$port/testers.php", false, $ctx);
    foreach ($http_response_header ?? array() as $h) if (stripos($h, 'Location:') === 0) return trim(substr($h, 9));
    return '';
}
function mails(string $box): array {
    $files = glob($box . '/*.eml') ?: array();
    sort($files);
    return array_map(static fn($f) => (string)file_get_contents($f), $files);
}

try {
    $csv = $private . '/testers-sat-android.csv';
    $live = strpos((string)file_get_contents($public . '/testers_lib.php'), 'const PT2VHF_SAT_ANDROID_PLAY_LIVE = true;') !== false;
    // 1) e-mail inválido: erro, nada gravado
    $loc = post($port, array('product' => 'sat-android', 'email' => 'nao-e-email', 'lang' => 'pt'));
    check($loc === '/sat?testers=erro#testadores', "E-mail inválido deveria dar erro, veio $loc");
    check(!is_file($csv), 'E-mail inválido não grava');

    // 2) cadastro válido sem indicativo (opcional): grava e responde na hora
    $loc = post($port, array('product' => 'sat-android', 'email' => 'Tester@Gmail.com', 'call' => 'py2abc', 'lang' => 'pt'));
    check($loc === '/sat?testers=ok#testadores', "Cadastro deveria dar ok, veio $loc");
    $rows = array_values(array_filter(explode("\n", (string)file_get_contents($csv))));
    check(count($rows) === 1 && strpos($rows[0], 'tester@gmail.com,PY2ABC,') === 0, 'Linha no CSV: ' . ($rows[0] ?? ''));
    usleep(300000);
    $m = mails($box);
    check(count($m) === 2, 'Aviso ao mantenedor + resposta ao inscrito, vieram ' . count($m));
    $all = implode("\n----\n", $m);
    $has = static fn(string $x): bool => strpos($all, $x) !== false || strpos($all, base64_encode($x)) !== false;
    if ($live) {
        // Teste aberto: o inscrito recebe só a confirmação; as instruções saem depois de incluído na Play Console.
        check($has('PT2VHF Sat Tool for Android: cadastro recebido'), 'Confirmação ao inscrito');
        check(!$has('PT2VHF Sat Tool for Android: como testar no Google Play'), 'Instruções não saem na inscrição');
        check(strpos($all, 'Incluir na Play Console: com.pt2vhf.sattool') !== false, 'Aviso ao mantenedor diz para incluir na Play Console');
    } else {
        check($has('PT2VHF Sat Tool for Android: cadastro recebido'), 'Confirmação ao inscrito');
        check(strpos($all, 'PT2VHF_SAT_ANDROID_PLAY_LIVE') !== false, 'Aviso ao mantenedor diz qual chave ligar');
    }

    // 3) repetido: dup; inglês funciona
    $loc = post($port, array('product' => 'sat-android', 'email' => 'tester@gmail.com', 'lang' => 'pt'));
    check($loc === '/sat?testers=dup#testadores', "Repetido deveria dar dup, veio $loc");
    $loc = post($port, array('product' => 'sat-android', 'email' => 'other@gmail.com', 'lang' => 'en'));
    check($loc === '/sat?testers=ok#testadores', "Sem indicativo deveria dar ok, veio $loc");

    // 4) com o teste aberto: instruções com o pacote do Sat Tool
    array_map('unlink', glob($box . '/*.eml') ?: array());
    $code = 'require ' . var_export($public . '/testers_lib.php', true) . ';'
        . '$app = PT2VHF_TESTERS_APPS["sat-android"]; $app["instructions"] = true;'
        . 'exit(pt2vhf_testers_mail($app, "tester@example.com", "PY2ABC", "pt") ? 0 : 1);';
    exec(escapeshellarg(PHP_BINARY) . ' -d sendmail_path=' . escapeshellarg($sendmail) . ' -r ' . escapeshellarg($code), $out, $rc);
    check($rc === 0, "Envio das instruções, código $rc");
    $m = mails($box);
    foreach (array('https://play.google.com/apps/testing/com.pt2vhf.sattool?hl=pt-BR',
                   'https://play.google.com/store/apps/details?id=com.pt2vhf.sattool', 'https://www.pt2vhf.com/sat') as $x)
        check(strpos($m[0] ?? '', $x) !== false, "Instruções sem: $x");
    echo "ok\n";
} finally {
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
