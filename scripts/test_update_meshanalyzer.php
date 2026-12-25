<?php
/**
 * Mesh Analyzer para Android em update.php?product=meshanalyzer: sem versão no Google Play não anuncia nada; com
 * "play" no catálogo, repassa version, code e url. O Mesh Analyzer de PC (product=mesh) não muda. Isolado em /tmp.
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-meshanalyzer-test-' . getmypid();
$public = $tmp . '/public_html';
check(@mkdir($public, 0700, true) || is_dir($public), 'Criar fixture');
foreach (array('update.php', 'prop_parts.php', 'stations_lib.php', 'stations_prefixes.php', 'installs_lib.php', 'updates.json') as $f) {
    copy($root . '/' . $f, $public . '/' . $f);
}
$port = random_int(20000, 50000);
$cmd = 'exec ' . escapeshellarg(PHP_BINARY) . ' -S 127.0.0.1:' . $port . ' -t ' . escapeshellarg($public);
$proc = proc_open($cmd, array(0=>array('pipe','r'),1=>array('file',$tmp . '/server.log','w'),2=>array('file',$tmp . '/server.log','a')), $pipes);
check(is_resource($proc), 'Servidor PHP não iniciou');
fclose($pipes[0]);
function update(int $port, string $product): array {
    $body = @file_get_contents("http://127.0.0.1:$port/update.php?product=$product", false,
        stream_context_create(array('http' => array('ignore_errors' => true))));
    $status = isset($http_response_header[0]) ? (int)explode(' ', $http_response_header[0])[1] : 0;
    return array($status, json_decode((string)$body, true));
}
try {
    for ($i = 0; $i < 50; $i++) { if (@fsockopen('127.0.0.1', $port)) break; usleep(100000); }
    $catalog = json_decode((string)file_get_contents($public . '/updates.json'), true);

    // Os dois estados são montados aqui, para o teste continuar válido depois da primeira versão no Play.
    unset($catalog['products']['meshanalyzer']['play']);
    file_put_contents($public . '/updates.json', json_encode($catalog));
    [$s, $j] = update($port, 'meshanalyzer');
    check($s === 200 && ($j['product'] ?? '') === 'meshanalyzer' && ($j['status'] ?? '') === 'unpublished',
        'Sem versão no Play deveria responder 200 e unpublished');
    check(!array_key_exists('play', $j) && $j['files'] === array(), 'Sem versão no Play não pode anunciar nada');

    $play = array('version' => '0.1.0', 'code' => 1, 'url' => 'https://play.google.com/store/apps/details?id=com.pt2vhf.meshanalyzer');
    $catalog['products']['meshanalyzer']['play'] = $play;
    file_put_contents($public . '/updates.json', json_encode($catalog));
    [$s, $j] = update($port, 'meshanalyzer');
    check($s === 200 && ($j['play'] ?? null) === $play, 'Deveria repassar a versão do Play');

    [$s, $j] = update($port, 'mesh');
    check($s === 200 && ($j['product'] ?? '') === 'mesh' && !array_key_exists('play', $j), 'O Mesh Analyzer de PC não pode mudar');
    echo "OK: Mesh Analyzer para Android em update.php\n";
} finally {
    proc_terminate($proc);
    proc_close($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
