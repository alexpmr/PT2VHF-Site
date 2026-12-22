<?php
/**
 * Cadastro de testadores do PT2VHF SDR Tool for Android (testers.php + testers_lib.php), sem rede e sem SMTP:
 * o mail() do PHP grava cada mensagem num arquivo (sendmail_path falso).
 * - e-mail vai para testers-sdr-android.csv; volta para /sdr#testadores;
 * - só o mantenedor recebe aviso; as instruções seguem depois da inclusão na Play Console.
 * Uso: php scripts/test_testers_sdr_android.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) { fwrite(STDERR, "FALHOU: $message\n"); exit(1); }
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-testers-sdr-' . getmypid();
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
    $csv = $private . '/testers-sdr-android.csv';
    $loc = post($port, array('product' => 'sdr-android', 'email' => 'tester@yahoo.com', 'lang' => 'pt'));
    check($loc === '/sdr?testers=gmail#testadores', "Fora do Gmail deveria dar gmail, veio $loc");
    $loc = post($port, array('product' => 'sdr-android', 'email' => 'robo@gmail.com', 'website' => 'x', 'lang' => 'pt'));
    check($loc === '/sdr?testers=ok#testadores', "Robô recebe ok, veio $loc");
    check(!is_file($csv) && count(mails($box)) === 0, 'Recusado e robô não gravam nem avisam');

    $loc = post($port, array('product' => 'sdr-android', 'email' => 'Tester@Gmail.com', 'call' => 'py2abc', 'lang' => 'es'));
    check($loc === '/sdr?testers=ok#testadores', "Cadastro deveria dar ok, veio $loc");
    check(strpos((string)file_get_contents($csv), 'tester@gmail.com,PY2ABC,') === 0, 'Linha no CSV');
    usleep(300000);
    $m = mails($box);
    check(count($m) === 1, 'Só o aviso ao mantenedor, vieram ' . count($m));
    check((bool)preg_match('/^To: .*alexpmr@gmail\.com/mi', $m[0]), 'Aviso vai para o mantenedor');
    foreach (array('E-mail: tester@gmail.com', 'Indicativo: PY2ABC', 'Idioma: es', 'com.pt2vhf.sdr') as $x)
        check(strpos($m[0], $x) !== false, "Aviso sem: $x");

    $loc = post($port, array('product' => 'sdr-android', 'email' => 'tester@gmail.com', 'lang' => 'pt'));
    check($loc === '/sdr?testers=dup#testadores', "Repetido deveria dar dup, veio $loc");
    check(count(mails($box)) === 1, 'Repetido não avisa de novo');
    echo "ok\n";
} finally {
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
