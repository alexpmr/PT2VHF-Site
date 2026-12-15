<?php
/**
 * Cadastro de testadores do PT2VHF Repetidoras (testers.php + testers_lib.php), sem rede e sem SMTP:
 * o mail() do PHP grava cada mensagem num arquivo (sendmail_path falso).
 * - indicativo obrigatório; e-mail e indicativo vão para testers-repetidoras.csv;
 * - antes do teste abrir no Google Play: o inscrito recebe só a confirmação e a inscrição fica pendente;
 * - com o teste aberto: o e-mail traz o link "Tornar-se testador" e a loja; inclusão manual na Play Console, como nos demais.
 * Uso: php scripts/test_testers_repetidoras.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) { fwrite(STDERR, "FALHOU: $message\n"); exit(1); }
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-testers-rep-' . getmypid();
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
    $csv = $private . '/testers-repetidoras.csv';
    // 1) sem indicativo: erro, nada gravado
    $loc = post($port, array('product' => 'repetidoras', 'email' => 'tester@gmail.com', 'call' => '', 'lang' => 'pt'));
    check($loc === '/repetidoras?testers=erro#testadores', "Sem indicativo deveria dar erro, veio $loc");
    check(!is_file($csv) || trim((string)file_get_contents($csv)) === '', 'Sem indicativo não grava');

    // 1b) e-mail que não é do Gmail: recusado, nada gravado (o teste do Play precisa de conta Google)
    $loc = post($port, array('product' => 'repetidoras', 'email' => 'tester@yahoo.com.br', 'call' => 'PY2ABC', 'lang' => 'pt'));
    check($loc === '/repetidoras?testers=gmail#testadores', "E-mail fora do Gmail deveria dar gmail, veio $loc");
    check(!is_file($csv) || trim((string)file_get_contents($csv)) === '', 'E-mail fora do Gmail não grava');

    // 2) cadastro válido: inscrição pendente e mensagem ao inscrito
    $loc = post($port, array('product' => 'repetidoras', 'email' => 'Tester@Gmail.com', 'call' => 'py2abc', 'lang' => 'pt'));
    check($loc === '/repetidoras?testers=ok#testadores', "Cadastro deveria dar ok, veio $loc");
    $rows = array_values(array_filter(explode("\n", (string)file_get_contents($csv))));
    check(count($rows) === 1, 'Uma linha no CSV');
    $cols = explode(',', $rows[0]);
    check($cols[0] === 'tester@gmail.com' && $cols[1] === 'PY2ABC' && count($cols) === 3, 'Linha pendente com e-mail e indicativo: ' . $rows[0]);
    usleep(300000);
    $m = mails($box);
    check(count($m) === 1, 'Só o aviso ao mantenedor (Alex, 15/12: o inscrito recebe só as instruções), vieram ' . count($m));
    $all = implode("\n----\n", $m);
    // O inscrito não recebe "cadastro recebido": as instruções saem depois da inclusão na Play Console.
    $live = strpos((string)file_get_contents($public . '/testers_lib.php'), 'const PT2VHF_REPETIDORAS_PLAY_LIVE = true;') !== false;
    foreach (array('PT2VHF Repetidoras: cadastro recebido') as $assunto)
        check(strpos($all, $assunto) === false && strpos($all, base64_encode($assunto)) === false, "Sem mensagem ao inscrito: $assunto");
    $instr = 'PT2VHF Repetidoras: como testar no Google Play';
    check(strpos($all, $instr) === false && strpos($all, base64_encode($instr)) === false, 'Instruções não saem na inscrição');
    check(strpos($all, $live ? 'Incluir na Play Console' : 'PT2VHF_REPETIDORAS_PLAY_LIVE') !== false, 'Aviso ao mantenedor diz o próximo passo');
    check(strpos($all, 'POST send=1') !== false, 'Aviso ao mantenedor lembra de enviar as instruções depois');

    // 3) repetido: dup
    $loc = post($port, array('product' => 'repetidoras', 'email' => 'tester@gmail.com', 'call' => 'PY2ABC', 'lang' => 'pt'));
    check($loc === '/repetidoras?testers=dup#testadores', "Repetido deveria dar dup, veio $loc");

    // 4) teste aberto: instruções do Play (em outro processo, com o sendmail falso)
    $send = static function (string $product, bool $live) use ($public, $sendmail, $box): array {
        array_map('unlink', glob($box . '/*.eml') ?: array());
        $code = 'require ' . var_export($public . '/testers_lib.php', true) . ';'
            . '$app = PT2VHF_TESTERS_APPS[' . var_export($product, true) . '];'
            . ($live ? '$app["instructions"] = true;' : '')
            . 'if ($app["package"] === "com.pt2vhf.repetidoras" && empty($app["call_required"])) exit(2);'
            . 'exit(pt2vhf_testers_mail($app, "tester@example.com", "PY2ABC", "pt") ? 0 : 1);';
        exec(escapeshellarg(PHP_BINARY) . ' -d sendmail_path=' . escapeshellarg($sendmail) . ' -r ' . escapeshellarg($code), $out, $rc);
        check($rc === 0, "Envio das instruções ($product), código $rc");
        return mails($box);
    };
    $m = $send('repetidoras', true);
    check(count($m) === 1, 'Uma mensagem de instruções');
    foreach (array('https://play.google.com/apps/testing/com.pt2vhf.repetidoras?hl=pt-BR',
                   'https://play.google.com/store/apps/details?id=com.pt2vhf.repetidoras', 'Vamos incluir este e-mail', 'PY2ABC') as $x) {
        check(strpos($m[0], $x) !== false, "Instruções sem: $x");
    }
    // o Sonde Finder continua igual
    $m = $send('sonde', false);
    check(strpos($m[0] ?? '', 'PT2VHF Sonde Finder: como testar') !== false, 'Sonde Finder mantém as instruções');
    echo "ok\n";
} finally {
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
