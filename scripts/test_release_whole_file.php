<?php
/**
 * Integração PHP: instalador inteiro baixado do GitHub Release pelo deploy (sem partes no Git).
 * Para Sat Tool (atualizador recusa redirecionamento) o download.php entrega o arquivo com HTTP 200,
 * conta uma vez (site e OTA), HEAD/Range não contam e o update.php anuncia a versão.
 * Arquivo de tamanho diferente do manifesto não é servido. Ambiente isolado em /tmp.
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$tmp = sys_get_temp_dir() . '/pt2vhf-whole-test-' . getmypid();
$public = $tmp . '/public_html';
$downloads = $public . '/downloads/sat-tool';
check(@mkdir($downloads, 0700, true) || is_dir($downloads), 'Criar fixture');
foreach (array('download.php', 'prop_parts.php', 'update.php', 'stations_lib.php', 'stations_prefixes.php', 'installs_lib.php') as $f) copy(__DIR__ . '/../' . $f, $public . '/' . $f);
$name = 'PT2VHF-Sat-Tool-v9.9.9-Win11-x64-Setup.exe';
$other = 'PT2VHF-Sat-Tool-v9.9.9-Win11-x64-Portable.exe';
$contents = 'MZ' . random_bytes(51000000);
file_put_contents($downloads . '/' . $name, $contents);
file_put_contents($downloads . '/' . $other, substr($contents, 1)); // tamanho errado: não pode ser servido
$entry = function (string $n, string $cat, string $key) use ($contents) {
    return array('category' => $cat, 'counterKey' => $key, 'platform' => 'windows-x64', 'name' => $n,
        'size' => strlen($contents), 'sha256' => hash('sha256', $contents), 'url' => 'https://www.pt2vhf.com/downloads/sat-tool/' . $n);
};
file_put_contents($public . '/updates.json', json_encode(array('schema' => 1, 'products' => array('sat' => array(
    'version' => '9.9.9', 'date' => '2026-12-14', 'page' => 'https://www.pt2vhf.com/sat', 'notes' => 'teste',
    'files' => array($entry($name, 'windows-installer', 'win-setup-x64'), $entry($other, 'windows-portable', 'win-portable-x64')))))));
$port = random_int(20000, 50000);
$base = 'http://127.0.0.1:' . $port;
$log = $tmp . '/server.log';
$proc = proc_open(escapeshellarg(PHP_BINARY) . ' -S 127.0.0.1:' . $port . ' -t ' . escapeshellarg($public), array(0 => array('pipe', 'r'), 1 => array('file', $log, 'w'), 2 => array('file', $log, 'a')), $pipes);
check(is_resource($proc), 'Servidor PHP não iniciou');
fclose($pipes[0]);
function request(string $url, string $method = 'GET', string $agent = 'teste', string $extra = ''): array {
    $ctx = stream_context_create(array('http' => array('method' => $method, 'ignore_errors' => true, 'follow_location' => 0, 'timeout' => 30,
        'header' => "User-Agent: " . $agent . "\r\n" . $extra)));
    $body = @file_get_contents($url, false, $ctx);
    $headers = $http_response_header ?? array();
    $status = preg_match('/^HTTP\/\S+\s+(\d{3})/', $headers[0] ?? '', $m) ? (int)$m[1] : 0;
    return array($status, (string)$body, $headers);
}
try {
    $status = 0;
    for ($i = 0; $i < 40 && $status !== 200; ++$i) { usleep(100000); [$status] = request($base . '/download.php?mode=stats'); }
    $count = function () use ($base) { [, $json] = request($base . '/download.php?mode=stats'); return json_decode($json, true)['counts']['sat']['win-setup-x64'] ?? null; };
    check($count() === 0, 'Contador inicial zero');
    $url = $base . '/download.php?product=sat&file=' . rawurlencode($name);
    [$status, $body, $headers] = request($url);
    check($status === 200 && $body === $contents, 'Arquivo inteiro entregue com HTTP 200, byte a byte');
    foreach ($headers as $h) check(stripos($h, 'Location:') !== 0, 'Sem redirecionamento');
    check($count() === 1, 'Download do site contado');
    [$status] = request($url, 'HEAD');
    check($status === 200 && $count() === 1, 'HEAD não contabilizado');
    [$status, $body] = request($url, 'GET', 'teste', "Range: bytes=100-199\r\n");
    check($status === 206 && $body === substr($contents, 100, 100) && $count() === 1, 'Range parcial sem contagem');
    [$status, $body] = request($url, 'GET', 'PT2VHF-Sat-Tool/1.10.1');
    check($status === 200 && strlen($body) === strlen($contents) && $count() === 2, 'Download OTA contado uma vez');
    [$status] = request($base . '/download.php?product=sat&file=' . rawurlencode($other));
    check($status === 404, 'Arquivo com tamanho diferente do manifesto não é servido');
    [$status, $json] = request($base . '/update.php?product=sat&platform=windows-x64');
    $update = json_decode($json, true);
    check($status === 200 && ($update['status'] ?? '') === 'available' && count($update['files'] ?? array()) === 1
        && ($update['files'][0]['name'] ?? '') === $name, 'update.php anuncia só o arquivo íntegro');
    echo "OK: instalador inteiro do Release servido com HTTP 200, site +1, OTA +1, HEAD/Range +0, tamanho errado 404, update.php.\n";
} finally {
    proc_terminate($proc);
    proc_close($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
