<?php
/**
 * PT2VHF Mesh Mapper: envio da cobertura (meshmapper_upload.php) e leitura do mapa (meshmapper_data.php).
 * Uso: php scripts/test_meshmapper.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-meshmapper-' . getmypid();
$public = $tmp . '/public_html';
$private = $tmp . '/pt2vhf-private-data';
mkdir($public, 0700, true);
foreach (array('mail_lib.php', 'meshmapper_lib.php', 'meshmapper_upload.php', 'meshmapper_data.php') as $f) copy("$root/$f", "$public/$f");
$port = random_int(30001, 50000);
putenv('PHP_CLI_SERVER_WORKERS=6'); // lotes simultâneos de verdade
$proc = proc_open(array(PHP_BINARY, '-S', "127.0.0.1:$port", '-t', $public),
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
const APP = '3f2b8c1e-7d44-4a5b-9c1d-0123456789ab';
const OUTRO = '3f2b8c1e-7d44-4a5b-9c1d-0123456789ac';
function batch(array $samples, string $id = APP): string {
    return json_encode(array('schema' => 1, 'install_id' => $id, 'app_version' => '0.1.0', 'samples' => $samples));
}
function sample(array $x = array()): array {
    global $t0;
    return $x + array('t' => $t0, 'lat' => -15.7942, 'lon' => -47.8822, 'acc' => 8, 'rssi' => -90, 'snr' => 6);
}
function send(array $samples, string $id = APP): array {
    [$c, , $b] = req('/meshmapper_upload.php', batch($samples, $id));
    check($c === 200, "Envio deu HTTP $c: $b");
    $r = json_decode($b, true);
    return array($r['accepted'], $r['duplicate'], $r['rejected']);
}

$fail = null;
try {
    // ontem às 00:30 UTC: a hora anterior cai em outro dia, e a última recepção tem que ser a mais nova, não a última enviada
    $t0 = (intdiv(time(), 86400) - 1) * 86400 + 1800;
    // mapa vazio
    $tot = json_decode(req('/meshmapper_data.php')[2], true);
    check($tot === array('cells' => 0, 'samples' => 0, 'last' => null, 'bounds' => null), 'Totais vazios');

    // envio: reenvio e aparelho parado não contam de novo no mesmo dia; outro aparelho, outro dia ou outra célula contam
    check(send(array(sample())) === array(1, 0, 0), 'Primeira amostra');
    check(send(array(sample(), sample(array('t' => $t0 + 1 - $t0 % 3600 + intdiv($t0 % 3600, 2))))) === array(0, 2, 0), 'Reenvio e mesmo dia');
    check(send(array(sample(array('snr' => -4, 'rssi' => -110))), OUTRO) === array(1, 0, 0), 'Outro aparelho');
    check(send(array(sample(array('t' => $t0 - 3600)), sample(array('lat' => -15.7842)))) === array(2, 0, 0), 'Outro dia e outra célula');
    $bad = array(sample(array('t' => time() - 31 * 86400)), sample(array('t' => time() + 3600)), sample(array('acc' => 150)), sample(array('lat' => 0, 'lon' => 0)),
        sample(array('rssi' => 0)), sample(array('snr' => null)), sample(array('lat' => '-15.7')), sample(array('lat' => 95)), 'x');
    check(send($bad) === array(0, 0, count($bad)), 'Amostras inválidas');

    // malformado = 4xx definitivo
    foreach (array('{', '[]', batch(array()), batch(array(sample()), 'x'), batch(array_fill(0, 201, sample())), str_replace('"schema":1', '"schema":2', batch(array(sample())))) as $b)
        check(req('/meshmapper_upload.php', $b)[0] === 400, 'Deveria dar 400: ' . substr($b, 0, 60));
    check(req('/meshmapper_upload.php', str_repeat(' ', 65537))[0] === 413, 'Corpo grande');
    check(req('/meshmapper_upload.php')[0] === 405, 'GET no envio');

    // leitura: médias, limites da área e agrupamento por zoom
    $cells = json_decode(req('/meshmapper_data.php?z=15&bbox=-48,-16,-47.7,-15.5')[2], true)['cells'];
    check(count($cells) === 2, 'Duas células no zoom 15');
    check($cells[0] === array(-15.7945, -47.8825, -96.7, 2.7), 'Célula, só com o sinal: ' . json_encode($cells[0]));
    $wide = json_decode(req('/meshmapper_data.php?z=4&bbox=-180,-90,180,90')[2], true)['cells'];
    check(count($wide) === 1 && $wide[0][2] == -95 && $wide[0][3] == 3.5, 'Agrupado no zoom 4');
    check(json_decode(req('/meshmapper_data.php?z=15&bbox=10,10,11,11')[2], true)['cells'] === array(), 'Fora da área');
    foreach (array('1,2,3', 'a,b,c,d', '5,5,1,1') as $b) check(req("/meshmapper_data.php?bbox=$b")[0] === 400, "bbox $b");
    $tot = json_decode(req('/meshmapper_data.php')[2], true);
    check($tot['cells'] === 2 && $tot['last'] === gmdate('Y-m-d', $t0) && $tot['samples'] === 4 && $tot['bounds'][0] === -47.883, 'Totais');

    // lotes simultâneos: nenhum se perde
    $mh = array();
    for ($i = 0; $i < 24; $i++) {
        $s = stream_socket_client("tcp://127.0.0.1:$port");
        $b = batch(array(sample(array('lat' => 10 + $i / 100, 'lon' => 20))));
        fwrite($s, "POST /meshmapper_upload.php HTTP/1.0\r\nContent-Type: application/json\r\nContent-Length: " . strlen($b) . "\r\n\r\n$b");
        $mh[] = $s;
    }
    foreach ($mh as $s) check(strpos((string)stream_get_contents($s), '"accepted":1') !== false, 'Lote simultâneo');
    check(json_decode(req('/meshmapper_data.php')[2], true)['cells'] === 26, 'Células depois dos lotes simultâneos');

    // privacidade: o banco não guarda o identificador do aparelho nem a posição exata
    $raw = (string)file_get_contents("$private/meshmapper.sqlite");
    check(strpos($raw, APP) === false && strpos($raw, '127.0.0.1') === false, 'Identificador ou IP em claro no banco');

    // só JSON declarado (outro site não envia pelo navegador do visitante)
    foreach (array('text/plain', 'application/x-www-form-urlencoded', 'application/jsonx') as $type)
        check(req('/meshmapper_upload.php', batch(array(sample())), $type)[0] === 415, "Tipo $type");
    check(req('/meshmapper_upload.php', batch(array(sample())), 'application/json; charset=utf-8')[0] === 200, 'JSON com charset');

    // parada de emergência
    touch("$private/meshmapper-parado");
    check(req('/meshmapper_upload.php', batch(array(sample())))[0] === 503, 'Envio parado');
    unlink("$private/meshmapper-parado");

    // cópia do dia: de antes da primeira gravação, com só as 7 mais novas
    $today = "$private/meshmapper-" . gmdate('Ymd') . '.sqlite';
    check(is_file($today) && (fileperms($today) & 0777) === 0600, 'Cópia do dia');
    check((int)(new PDO("sqlite:$today"))->query('SELECT COUNT(*) FROM cells')->fetchColumn() === 0, 'A cópia é anterior aos envios');
    unlink($today);
    for ($i = 1; $i <= 9; $i++) touch("$private/meshmapper-2026010$i.sqlite");
    send(array(sample()));
    check(count(glob("$private/meshmapper-*.sqlite")) === 7 && is_file($today) && !is_file("$private/meshmapper-20260103.sqlite"), 'Sete cópias');
    check((int)(new PDO("sqlite:$today"))->query('SELECT COUNT(*) FROM cells')->fetchColumn() === 26, 'Cópia íntegra');

    // limites do dia: 429 sem gravar nada do lote
    require_once "$public/meshmapper_lib.php";
    $db = meshmapper_db();
    $now = time();
    $quota = static function (string $what, int $n) use ($db, $now): void {
        $day = intdiv($now, 86400);
        $db->prepare('INSERT OR REPLACE INTO quota (h, day, n) VALUES (?, ?, ?)')
            ->execute(array(substr(hash_hmac('sha256', "$day|$what", meshmapper_secret($db)), 0, 32), $day, $n));
    };
    $cells = static fn(): int => (int)$db->query('SELECT COUNT(*) FROM cells')->fetchColumn();
    $two = array(sample(array('lat' => 30)), sample(array('lat' => 31)));
    $before = $cells();
    foreach (array('aceitas|' . APP => MESHMAPPER_INSTALL_PER_DAY, 'aceitas' => MESHMAPPER_TOTAL_PER_DAY) as $what => $max) {
        $quota($what, $max - 1);
        check(req('/meshmapper_upload.php', batch($two))[0] === 429 && $cells() === $before, "Limite $what");
        $quota($what, 0);
    }
    check(send($two) === array(2, 0, 0), 'O lote recusado pelo limite entra inteiro depois');
    $quota('instalacoes|7f000001', MESHMAPPER_IP_INSTALLS);
    check(req('/meshmapper_upload.php', batch(array(sample()), substr(APP, 0, -2) . 'ff'))[0] === 429, 'Instalações demais no IP');
    check(send(array(sample())) === array(0, 1, 0), 'Instalação já conhecida continua');
    $quota('ip|7f000001', MESHMAPPER_IP_PER_DAY);
    check(req('/meshmapper_upload.php', batch(array(sample())))[0] === 429, 'Limite por IP');
    check(meshmapper_net('2001:db8:1:2::1') === meshmapper_net('2001:db8:1:2:ffff::9'), 'IPv6 no mesmo /64');
    check(meshmapper_net('2001:db8:1:3::1') !== meshmapper_net('2001:db8:1:2::1'), 'IPv6 em outro /64');
    check(meshmapper_net('::ffff:10.0.0.1') === meshmapper_net('10.0.0.1'), 'IPv4 mapeado');
    echo "ok\n";
} catch (Throwable $e) {
    $fail = $e->getMessage();
    fwrite(STDERR, "FALHOU: $fail\n");
} finally {
    exec('pkill -P ' . (int)proc_get_status($proc)['pid']); // os workers não caem junto com o processo principal
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
exit($fail === null ? 0 : 1);
