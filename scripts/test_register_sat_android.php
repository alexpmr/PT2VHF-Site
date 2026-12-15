<?php
/**
 * Integração do Sat Tool for Android com o site: indicativo público por update.php?product=sat-android&call=
 * (lista stations.php) e indicativo + e-mail privados por POST register.php. Ambiente isolado em /tmp.
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$tmp = sys_get_temp_dir() . '/pt2vhf-register-test-' . getmypid();
$public = $tmp . '/public_html';
check(@mkdir($public, 0700, true) || is_dir($public), 'Criar fixture');
foreach (array('update.php', 'prop_parts.php', 'stations_lib.php', 'stations_prefixes.php', 'stations.php', 'installs_lib.php', 'updates.json', 'register.php') as $f) {
    copy(__DIR__ . '/../' . $f, $public . '/' . $f);
}
$users = $tmp . '/pt2vhf-private-data/users.json';
$stations = $tmp . '/pt2vhf-private-data/stations.json';
$port = random_int(20000, 50000);
$base = 'http://127.0.0.1:' . $port;
$log = $tmp . '/server.log';
$cmd = escapeshellarg(PHP_BINARY) . ' -S 127.0.0.1:' . $port . ' -t ' . escapeshellarg($public);
$proc = proc_open($cmd, array(0=>array('pipe','r'),1=>array('file',$log,'w'),2=>array('file',$log,'a')), $pipes);
check(is_resource($proc), 'Servidor PHP não iniciou');
fclose($pipes[0]);
function req(string $url, ?array $post = null): array {
    $opts = array('ignore_errors' => true, 'follow_location' => 0);
    if ($post !== null) {
        $opts['method'] = 'POST';
        $opts['header'] = "Content-Type: application/x-www-form-urlencoded\r\n";
        $opts['content'] = http_build_query($post);
    }
    $body = @file_get_contents($url, false, stream_context_create(array('http' => $opts)));
    $status = isset($http_response_header[0]) ? (int)explode(' ', $http_response_header[0])[1] : 0;
    return array($status, (string)$body);
}
try {
    for ($i = 0; $i < 50; $i++) { if (@fsockopen('127.0.0.1', $port)) break; usleep(100000); }

    // Indicativo público, mesmo contrato dos outros apps.
    req($base . '/update.php?product=sat-android&call=py2abc');
    [$ss, $summary] = req($base . '/stations.php?product=sat-android');
    $j = json_decode($summary, true);
    check($ss === 200 && ($j['total'] ?? null) === 1, 'stations.php deveria listar 1 estação: ' . $summary);
    check(strpos((string)@file_get_contents($stations), '@') === false, 'E-mail não pode ir para o registro público');

    // E-mail privado.
    [$s, $b] = req($base . '/register.php');
    check($s === 405, 'GET deveria dar 405');
    [$s, $b] = req($base . '/register.php', array('product' => 'mesh', 'call' => 'PY2ABC', 'email' => 'a@example.com'));
    check($s === 400, 'Produto sem cadastro deveria dar 400');
    [$s, $b] = req($base . '/register.php', array('product' => 'sat-android', 'call' => 'N0CALL', 'email' => 'a@example.com'));
    check($s === 400, 'Indicativo inválido deveria dar 400');
    [$s, $b] = req($base . '/register.php', array('product' => 'sat-android', 'call' => 'PY2ABC', 'email' => 'nao-e-email'));
    check($s === 400, 'E-mail inválido deveria dar 400');
    [$s, $b] = req($base . '/register.php', array('product' => 'sat-android', 'call' => 'py2abc', 'email' => 'Fulano@Example.com', 'lang' => 'pt'));
    check($s === 200 && json_decode($b, true)['status'] === 'ok', 'Cadastro novo deveria dar ok: ' . $b);
    [$s, $b] = req($base . '/register.php', array('product' => 'sat-android', 'call' => 'PY2ABC', 'email' => 'fulano@example.com'));
    check($s === 200 && json_decode($b, true)['status'] === 'dup', 'Mesmo e-mail deveria dar dup: ' . $b);
    [$s, $b] = req($base . '/register.php', array('product' => 'sat-android', 'call' => 'PY2ABC', 'email' => 'novo@example.com'));
    check($s === 200 && json_decode($b, true)['status'] === 'ok', 'Troca de e-mail deveria dar ok: ' . $b);
    $d = json_decode((string)file_get_contents($users), true);
    $row = $d['products']['sat-android']['PY2ABC'] ?? null;
    check(is_array($row) && $row['email'] === 'novo@example.com' && $row['lang'] === 'pt', 'Registro privado incorreto');
    check(strpos((string)file_get_contents($users), '127.0.0.1') === false, 'IP não pode ser gravado');
    [, $pub] = req($base . '/stations.php?product=sat-android');
    check(strpos($pub, 'example.com') === false, 'E-mail não pode aparecer no resumo público');

    // Limite por IP: 10 cadastros novos ou alterados por dia (2 já usados).
    for ($i = 0; $i < 8; $i++) req($base . '/register.php', array('product' => 'sat-android', 'call' => 'PY2AB' . chr(65 + $i), 'email' => "x$i@example.com"));
    [$s] = req($base . '/register.php', array('product' => 'sat-android', 'call' => 'PY2ZZZ', 'email' => 'z@example.com'));
    check($s === 429, 'Deveria limitar por IP (429), veio ' . $s);
    echo "OK: register.php e stations do Sat Tool for Android\n";
} finally {
    proc_terminate($proc);
    proc_close($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
