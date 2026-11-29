<?php
/**
 * Integração PHP do CW Decoder com o catálogo e as partes REAIS do repositório:
 * update.php anuncia a versão no formato que o app consulta (windows-x64/installer),
 * download.php remonta o instalador byte a byte (SHA-256 do updates.json), conta site e OTA
 * uma vez, HEAD/Range sem contagem, parte avulsa 404 e os demais produtos continuam respondendo.
 * Ambiente isolado em /tmp (o contador real nunca é tocado).
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$repo = dirname(__DIR__);
$catalog = json_decode((string)file_get_contents($repo . '/updates.json'), true);
$cw = $catalog['products']['cw'] ?? null;
check(is_array($cw) && count($cw['files'] ?? array()) === 1, 'updates.json: produto cw com um instalador');
$file = $cw['files'][0];
$name = (string)$file['name'];
$ht = (string)file_get_contents($repo . '/.htaccess');
check(strpos($ht, 'RewriteRule ^cw/?$ cw.html') !== false, '.htaccess: rota /cw');
check(strpos($ht, 'download.php?product=cw&file=$1') !== false, '.htaccess: links diretos (OTA) do cw passam pelo download.php');
check(strpos($ht, 'downloads/cw-decoder/.*\\.part') !== false, '.htaccess: partes avulsas bloqueadas');
check($file['url'] === 'https://www.pt2vhf.com/downloads/cw-decoder/' . $name, 'URL oficial do instalador');

$tmp = sys_get_temp_dir() . '/pt2vhf-cw-test-' . getmypid();
$public = $tmp . '/public_html';
check(@mkdir($public . '/downloads/cw-decoder', 0700, true), 'Criar fixture');
foreach (array('download.php', 'prop_parts.php', 'update.php', 'stations_lib.php', 'stations_prefixes.php', 'installs_lib.php', 'updates.json') as $f) {
    check(copy($repo . '/' . $f, $public . '/' . $f), 'Copiar ' . $f);
}
foreach (glob($repo . '/downloads/cw-decoder/' . $name . '.part*') as $p) copy($p, $public . '/downloads/cw-decoder/' . basename($p));
$port = random_int(20000, 50000);
$base = 'http://127.0.0.1:' . $port;
$log = $tmp . '/server.log';
$proc = proc_open(escapeshellarg(PHP_BINARY) . ' -S 127.0.0.1:' . $port . ' -t ' . escapeshellarg($public), array(0 => array('pipe', 'r'), 1 => array('file', $log, 'w'), 2 => array('file', $log, 'a')), $pipes);
check(is_resource($proc), 'Servidor PHP não iniciou');
fclose($pipes[0]);
function request(string $url, string $method = 'GET', string $agent = 'teste', string $extra = ''): array {
    $ctx = stream_context_create(array('http' => array('method' => $method, 'ignore_errors' => true, 'follow_location' => 0, 'timeout' => 60,
        'header' => "User-Agent: " . $agent . "\r\n" . $extra)));
    $body = @file_get_contents($url, false, $ctx);
    $headers = $http_response_header ?? array();
    $status = preg_match('/^HTTP\/\S+\s+(\d{3})/', $headers[0] ?? '', $m) ? (int)$m[1] : 0;
    return array($status, (string)$body, $headers);
}
try {
    $status = 0;
    for ($i = 0; $i < 40 && $status !== 200; ++$i) { usleep(100000); [$status] = request($base . '/download.php?mode=stats'); }
    $count = function () use ($base) { [, $json] = request($base . '/download.php?mode=stats'); return json_decode($json, true)['counts']['cw']['win-setup-x64'] ?? 0; };
    check($count() === 0, 'Contador inicial zero');

    [$status, $json] = request($base . '/update.php?product=cw&platform=windows-x64&kind=installer', 'GET', 'PT2VHF-CW-Decoder/0.1.0-beta.3');
    $u = json_decode($json, true);
    check($status === 200 && ($u['schema'] ?? 0) === 1 && ($u['source'] ?? '') === 'https://www.pt2vhf.com' && ($u['product'] ?? '') === 'cw', 'update.php: cabeçalho do manifesto');
    check(($u['status'] ?? '') === 'available' && ($u['version'] ?? '') === $cw['version'] && count($u['files'] ?? array()) === 1, 'update.php anuncia a versão');
    $f = $u['files'][0];
    check($f['platform'] === 'windows-x64' && $f['kind'] === 'installer' && $f['name'] === $name && $f['url'] === $file['url']
        && $f['size'] === $file['size'] && $f['sha256'] === $file['sha256'], 'update.php: arquivo igual ao updates.json');

    $url = $base . '/download.php?product=cw&file=' . rawurlencode($name);
    [$status, $body] = request($url);
    check($status === 200 && strlen($body) === $file['size'] && hash('sha256', $body) === $file['sha256'], 'Instalador remontado byte a byte (SHA-256)');
    check(substr($body, 0, 2) === 'MZ', 'Instalador é um executável Windows');
    check($count() === 1, 'Download do site contado');
    [$status] = request($url, 'HEAD');
    check($status === 200 && $count() === 1, 'HEAD não contabilizado');
    [$status, $body] = request($url, 'GET', 'teste', "Range: bytes=10-19\r\n");
    check($status === 206 && strlen($body) === 10 && $count() === 1, 'Range parcial sem contagem');
    [$status, $body] = request($url, 'GET', 'PT2VHF-CW-Decoder/0.1.0-beta.3');
    check($status === 200 && strlen($body) === $file['size'] && $count() === 2, 'Download OTA contado uma vez');
    [, $json] = request($base . '/download.php?mode=stats');
    check((json_decode($json, true)['ota']['cw']['win-setup-x64'] ?? 0) === 1, 'OTA registrado à parte');
    [$status] = request($base . '/download.php?product=cw&file=' . rawurlencode($name . '.part00'));
    check($status === 404 && $count() === 2, 'Parte avulsa não é servida');
    [$status] = request($base . '/update.php?product=cw&platform=windows&kind=exe');
    check($status === 400, 'Parâmetros antigos (windows/exe) continuam inválidos');
    foreach (array('mesh', 'aprs', 'prop', 'sat', 'sdr', 'prog', 'qsl', 'aprs-android', 'speed', 'sonde') as $other) {
        [$status, $json] = request($base . '/update.php?product=' . $other);
        $m = json_decode($json, true);
        check($status === 200 && ($m['product'] ?? '') === $other, 'update.php continua respondendo: ' . $other);
    }
    echo "OK: CW Decoder {$cw['version']} anunciado (windows-x64/installer), remontado com SHA-256 do catálogo, site +1, OTA +1, HEAD/Range +0, parte avulsa 404; demais produtos respondem.\n";
} finally {
    proc_terminate($proc);
    proc_close($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
