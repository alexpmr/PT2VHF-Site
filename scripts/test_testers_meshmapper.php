<?php
/**
 * Testadores do PT2VHF Mesh Mapper em testers.php, sem rede e sem SMTP (mail() grava em arquivo).
 * Uso: php scripts/test_testers_meshmapper.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-meshmapper-' . getmypid();
$public = $tmp . '/public_html';
$private = $tmp . '/pt2vhf-private-data';
$box = $tmp . '/mails';
foreach (array($public, $box) as $d) mkdir($d, 0700, true);
foreach (array('testers.php', 'testers_lib.php', 'mail_lib.php', 'sonde_apk_lib.php') as $f) copy("$root/$f", "$public/$f");
file_put_contents("$tmp/sendmail.sh", "#!/bin/sh\ncat > \"$box/\$(date +%s%N).eml\"\n");
chmod("$tmp/sendmail.sh", 0700);
$port = random_int(30001, 50000);
$proc = proc_open(array(PHP_BINARY, '-d', "sendmail_path=$tmp/sendmail.sh", '-S', "127.0.0.1:$port", '-t', $public),
    array(0 => array('pipe', 'r'), 1 => array('file', "$tmp/web.log", 'w'), 2 => array('file', "$tmp/web.log", 'a')), $pipes);
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);

/** [código HTTP, cabeçalho Location, corpo] */
function req(string $path, ?string $body = null, string $type = 'application/json'): array {
    global $port;
    $o = array('method' => $body === null ? 'GET' : 'POST', 'follow_location' => 0, 'ignore_errors' => true);
    if ($body !== null) { $o['header'] = "Content-Type: $type\r\n"; $o['content'] = $body; }
    $res = (string)@file_get_contents("http://127.0.0.1:$port$path", false, stream_context_create(array('http' => $o)));
    $loc = '';
    foreach ($http_response_header ?? array() as $h) if (stripos($h, 'Location:') === 0) $loc = trim(substr($h, 9));
    preg_match('~ (\d{3})~', $http_response_header[0] ?? '', $m);
    return array((int)($m[1] ?? 0), $loc, $res);
}

$fail = null;
try {
    $form = static fn(array $d) => req('/testers.php', http_build_query($d + array('name' => 'Ana', 'product' => 'meshmapper', 'lang' => 'pt')), 'application/x-www-form-urlencoded')[1];
    check($form(array('email' => 'a@yahoo.com')) === '/meshmapper?testers=gmail#testadores', 'Fora do Gmail');
    check($form(array('email' => 'robo@gmail.com', 'website' => 'x')) === '/meshmapper?testers=ok#testadores', 'Robô');
    check($form(array('email' => 'ana@gmail.com', 'email2' => 'anna@gmail.com')) === '/meshmapper?testers=erro#testadores', 'E-mails diferentes');
    check(!is_file("$private/testers-meshmapper.csv"), 'Recusado e robô não gravam');
    check($form(array('email' => 'Tester@Gmail.com', 'email2' => ' tester@gmail.com ', 'name' => "  José  d'Ávila Jr. ")) === '/meshmapper?testers=ok#testadores', 'Cadastro');
    check(strpos((string)file_get_contents("$private/testers-meshmapper.csv"), "tester@gmail.com,José d'Ávila Jr.,") === 0, 'Linha no CSV');
    foreach (array('', ' ', 'a,b', '=1+1', 'www.golpe.com', 'Ganhe em golpe.com', 'x@y', "Ana\r\nBcc: x", '123', str_repeat('a', 61)) as $bad)
        check($form(array('email' => 'outro@gmail.com', 'name' => $bad)) === '/meshmapper?testers=erro#testadores', "Nome recusado: $bad");
    check($form(array('email' => 'tester@gmail.com')) === '/meshmapper?testers=dup#testadores', 'Repetido');
    check(strpos((string)file_get_contents("$private/testers-meshmapper.csv"), 'outro@') === false, 'Nome recusado não grava');
    check($form(array('email' => 'th@gmail.com', 'name' => 'สมชาย PT2VHF')) === '/meshmapper?testers=ok#testadores', 'Outro alfabeto e indicativo');
    usleep(300000);
    $mails = implode("\n=====\n", array_map('file_get_contents', glob("$box/*.eml")));
    check(count(glob("$box/*.eml")) === 4, 'Aviso ao mantenedor e confirmação a cada inscrito');
    $texts = $mails . implode("\n", array_map(static fn($m) => (string)base64_decode(preg_replace('/\s+/', '', (string)substr($m, (int)strpos($m, "\n\n")))), array_map(static fn($f) => str_replace("\r", '', (string)file_get_contents($f)), glob("$box/*.eml"))));
    check(strpos($texts, "Olá José d'Ávila Jr.,") !== false, 'Confirmação chama pelo nome');
    check(strpos($texts, "Nome: José d'Ávila Jr.") !== false && strpos($texts, 'Indicativo') === false, 'Aviso com o nome');
    check(strpos($texts, 'play.google.com') === false, 'Sem link do Play antes de a pessoa entrar na lista');
    echo "ok\n";
} catch (Throwable $e) {
    $fail = $e->getMessage();
    fwrite(STDERR, "FALHOU: $fail\n");
} finally {
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
exit($fail === null ? 0 : 1);
