<?php
/**
 * Contrato da atualização automática (OTA) do PT2VHF Prop Tool, no padrão do Sat Tool v1.10.2, com o catálogo e
 * as partes REAIS do repositório: update.php anuncia instalador e portátil no formato que o app consulta
 * (User-Agent PT2VHF-Prop-Tool-updater, windows-x64, installer/portable, &call=), download.php remonta cada EXE byte
 * a byte (SHA-256 do updates.json) e conta site e OTA uma vez, HEAD/Range sem contagem, parte avulsa 404, contador
 * histórico preservado (sem zerar). Ambiente isolado em /tmp (o contador real nunca é tocado).
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$repo = dirname(__DIR__);
$catalog = json_decode((string)file_get_contents($repo . '/updates.json'), true);
$prop = $catalog['products']['prop'] ?? null;
check(is_array($prop) && preg_match('/^\d+\.\d+\.\d+$/D', (string)($prop['version'] ?? '')) === 1, 'updates.json: produto prop com versão X.Y.Z');
check(($prop['page'] ?? '') === 'https://www.pt2vhf.com/prop' && strpos((string)($prop['updateEndpoint'] ?? ''), 'https://www.pt2vhf.com/update.php?product=prop') === 0, 'updates.json: page e updateEndpoint');
$editions = array('installer' => array('windows-installer', 'win-setup-x64', 'setup'), 'portable' => array('windows-portable', 'win-portable-x64', 'portable'));
$byKind = array();
foreach ($editions as $kind => [$category, $counter, $suffix]) {
    $matches = array_values(array_filter($prop['files'] ?? array(), function ($f) use ($category) { return ($f['category'] ?? '') === $category; }));
    check(count($matches) === 1, 'updates.json: um arquivo ' . $category);
    $f = $matches[0];
    check($f['name'] === "PT2VHF-Prop-Tool-{$prop['version']}-x64-{$suffix}.exe" && $f['kind'] === $kind && $f['platform'] === 'windows-x64'
        && $f['counterKey'] === $counter, 'updates.json: nome, kind, platform e counterKey estável de ' . $kind);
    check($f['url'] === 'https://www.pt2vhf.com/downloads/prop-tool/' . $f['name'] && is_int($f['size']) && preg_match('/^[a-f0-9]{64}$/D', $f['sha256']) === 1, 'URL oficial, tamanho e SHA-256 de ' . $kind);
    $byKind[$kind] = $f;
}
$ht = (string)file_get_contents($repo . '/.htaccess');
check(strpos($ht, 'download.php?product=prop&file=$1') !== false, '.htaccess: links diretos (OTA) do prop passam pelo download.php');
check(strpos($ht, 'RewriteRule ^downloads/prop-tool/.*\\.exe\\.part(?:[0-9]{2}|s\\.json)$ - [F,L,NC]') !== false, '.htaccess: partes e sidecar bloqueados');

$tmp = sys_get_temp_dir() . '/pt2vhf-prop-ota-test-' . getmypid();
$public = $tmp . '/public_html';
check(@mkdir($public . '/downloads/prop-tool', 0700, true), 'Criar fixture');
foreach (array('download.php', 'prop_parts.php', 'update.php', 'stations_lib.php', 'stations_prefixes.php', 'installs_lib.php', 'updates.json') as $f) {
    check(copy($repo . '/' . $f, $public . '/' . $f), 'Copiar ' . $f);
}
foreach ($byKind as $f) foreach (glob($repo . '/downloads/prop-tool/' . $f['name'] . '.part*') as $p) copy($p, $public . '/downloads/prop-tool/' . basename($p));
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
    $stats = function () use ($base) { [, $json] = request($base . '/download.php?mode=stats'); return json_decode($json, true); };
    $count = function (string $key) use ($stats) { return $stats()['counts']['prop'][$key] ?? null; };
    $initial = array('win-setup-x64' => $count('win-setup-x64'), 'win-portable-x64' => $count('win-portable-x64'));
    check($initial['win-setup-x64'] === 48 && $initial['win-portable-x64'] === 23, 'Contador histórico do Prop preservado (48/23)');
    $agent = 'PT2VHF-Prop-Tool-updater';
    foreach ($editions as $kind => [$category, $counter]) {
        $file = $byKind[$kind];
        [$status, $json] = request($base . '/update.php?product=prop&platform=windows-x64&kind=' . $kind . '&call=PY2ABC', 'GET', $agent);
        $u = json_decode($json, true);
        check($status === 200 && ($u['schema'] ?? 0) === 1 && ($u['source'] ?? '') === 'https://www.pt2vhf.com' && ($u['product'] ?? '') === 'prop', "update.php ($kind): cabeçalho do manifesto");
        check(($u['status'] ?? '') === 'available' && ($u['version'] ?? '') === $prop['version'] && count($u['files'] ?? array()) === 1, "update.php ($kind) anuncia a versão com um arquivo");
        $f = $u['files'][0];
        check($f['category'] === $category && $f['kind'] === $kind && $f['platform'] === 'windows-x64' && $f['name'] === $file['name']
            && $f['url'] === $file['url'] && $f['size'] === $file['size'] && $f['sha256'] === $file['sha256'], "update.php ($kind): arquivo igual ao updates.json");
        $url = $base . '/download.php?product=prop&file=' . rawurlencode($file['name']);
        $before = $count($counter);
        [$status, $body] = request($url, 'GET', 'Mozilla/5.0');
        check($status === 200 && strlen($body) === $file['size'] && hash('sha256', $body) === $file['sha256'] && substr($body, 0, 2) === 'MZ', "EXE $kind remontado byte a byte (SHA-256)");
        check($count($counter) === $before + 1, "Download do site ($kind) contado uma vez");
        [$status] = request($url, 'HEAD', $agent);
        check($status === 200 && $count($counter) === $before + 1, "HEAD ($kind) não contabilizado");
        [$status, $body] = request($url, 'GET', $agent, "Range: bytes=10-19\r\n");
        check($status === 206 && strlen($body) === 10 && $count($counter) === $before + 1, "Range ($kind) sem contagem");
        [$status, $body] = request($url, 'GET', $agent);
        check($status === 200 && strlen($body) === $file['size'] && $count($counter) === $before + 2, "Download OTA ($kind) contado uma vez");
        check(($stats()['ota']['prop'][$counter] ?? 0) === 1, "OTA ($kind) registrado à parte");
        [$status] = request($base . '/download.php?product=prop&file=' . rawurlencode($file['name'] . '.part00'), 'GET', $agent);
        check($status === 404 && $count($counter) === $before + 2, "Parte avulsa ($kind) não é servida");
    }
    [$status] = request($base . '/update.php?product=prop', 'POST', $agent);
    check($status === 405, 'update.php só aceita GET');
    echo "OK: Prop Tool {$prop['version']} anunciado (installer e portable, UA PT2VHF-Prop-Tool-updater), EXEs remontados com SHA-256 do catálogo, site +1, OTA +1, HEAD/Range +0, parte avulsa 404, contador histórico preservado.\n";
} finally {
    proc_terminate($proc);
    proc_close($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
