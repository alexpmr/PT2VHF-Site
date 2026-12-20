<?php
/**
 * PT2VHF — registro das estações (indicativos) que usam os aplicativos.
 *
 * O aplicativo envia somente o indicativo na consulta de versão:
 *   update.php?product=sat&call=PY2XYZ   (SAT Tool)
 *   update.php?product=aprs&call=PY2XYZ  (APRS Client desktop, a partir da v2.0.0)
 *   update.php?product=aprs-android&call=PY2XYZ
 *   update.php?product=repetidoras&call=PY2XYZ   (cadastro do indicativo no primeiro uso)
 *   update.php?product=sat-android&call=PY2XYZ   (Sat Tool for Android; o e-mail vai à parte, em register.php)
 * Guardamos indicativo, país (pelo prefixo DXCC) e datas da primeira/última
 * consulta. Nenhum endereço IP é gravado: o limite por IP usa um hash HMAC
 * com chave aleatória que é descartada (junto com os hashes) a cada dia UTC.
 * Os registros são permanentes: uma estação vista uma única vez fica na lista.
 * Arquivo de dados fora de public_html, preservado em novos deploys.
 * Qualquer falha aqui é silenciosa: a resposta do update.php não muda.
 */
declare(strict_types=1);

const PT2VHF_STATION_PRODUCTS = array('sat', 'aprs-android', 'aprs', 'repetidoras', 'sat-android');
// Listas só de leitura que juntam produtos (página única /aprs: PC + Android). Nada é gravado com estas chaves.
const PT2VHF_STATION_GROUPS = array('aprs-all' => array('aprs', 'aprs-android'), 'sat-all' => array('sat', 'sat-android'));
const PT2VHF_STATION_NEW_PER_IP_DAY = 10;   // indicativos novos por IP por dia
const PT2VHF_STATION_NEW_PER_DAY = 300;     // indicativos novos por dia, total
const PT2VHF_STATION_MAX = 50000;           // teto de registros por produto

function pt2vhf_station_file(): string {
    return dirname(__DIR__) . '/pt2vhf-private-data/stations.json';
}

/** Normaliza e valida; devolve null se não parecer um indicativo. */
function pt2vhf_station_normalize($raw): ?string {
    if (!is_string($raw)) return null;
    $call = strtoupper(trim($raw));
    // SSID APRS (-9, -10...) não faz parte do indicativo: PY2XYZ-9 conta como PY2XYZ.
    $call = (string)preg_replace('~-[A-Z0-9]{1,2}$~D', '', $call);
    if ($call === '' || strlen($call) > 16) return null;
    if (!preg_match('~^(?=.*[0-9])(?=.*[A-Z])[A-Z0-9]{1,8}(?:/[A-Z0-9]{1,8}){0,2}$~D', $call)) return null;
    $base = pt2vhf_station_base($call);
    if (in_array($base, array('NOCALL', 'N0CALL', 'MYCALL', 'CALLSIGN', 'TEST', 'PY0XXX'), true)) return null;
    // TEST1, TEST2...: contas de teste (TEST1 é o acesso do revisor do Google Play); não são estações (Alex, 15/12/2026).
    if (preg_match('~^TEST[0-9]*$~D', $base)) return null;
    return $call;
}

/** Parte do indicativo sem os sufixos /P, /M, /QRP etc. (a mais longa). */
function pt2vhf_station_base(string $call): string {
    $parts = explode('/', $call);
    usort($parts, function ($a, $b) { return strlen($b) - strlen($a); });
    return $parts[0];
}

/** Parte que define o país: CT/PY2XYZ/P -> CT; W1AW/KH6 -> KH6; PY2XYZ/P -> PY2XYZ. */
function pt2vhf_station_country_part(string $call): string {
    $suffixes = array('P', 'M', 'MM', 'AM', 'QRP', 'QRPP', 'A', 'B', 'R', 'LH', 'J', 'E', 'T');
    $parts = array_values(array_filter(explode('/', $call), function ($p) use ($suffixes) {
        return !in_array($p, $suffixes, true) && !preg_match('/^[0-9]$/D', $p);
    }));
    if (!$parts) return explode('/', $call)[0];
    usort($parts, function ($a, $b) { return strlen($a) - strlen($b); });
    return $parts[0];
}

/** [ISO 3166-1, entidade DXCC] pelo prefixo mais longo, ou null. */
function pt2vhf_station_country(string $call): ?array {
    static $table = null;
    if ($table === null) $table = require __DIR__ . '/stations_prefixes.php';
    $part = pt2vhf_station_country_part($call);
    for ($n = min(strlen($part), 6); $n >= 1; $n--) {
        $prefix = substr($part, 0, $n);
        if (isset($table[$prefix])) return $table[$prefix];
    }
    return null;
}

function pt2vhf_station_empty(): array {
    return array('schema' => 1, 'products' => array(), 'limits' => array());
}

function pt2vhf_station_decode($contents): ?array {
    if (!is_string($contents) || trim($contents) === '') return pt2vhf_station_empty();
    $data = json_decode($contents, true);
    if (!is_array($data) || ($data['schema'] ?? null) !== 1 || !is_array($data['products'] ?? null)) return null;
    if (!is_array($data['limits'] ?? null)) $data['limits'] = array();
    return $data;
}

/**
 * Chamado pelo update.php. Uma gravação por indicativo por dia: as consultas
 * de 15 em 15 minutos só atualizam a data da última consulta.
 */
function pt2vhf_station_seen(string $product, $rawCall, string $ip): void {
    if (!in_array($product, PT2VHF_STATION_PRODUCTS, true)) return;
    $call = pt2vhf_station_normalize($rawCall);
    if ($call === null) return;
    $today = gmdate('Y-m-d');
    $path = pt2vhf_station_file();

    // Caminho rápido: já visto hoje, nada a gravar.
    $existing = @file_get_contents($path);
    if (is_string($existing) && $existing !== '') {
        $data = pt2vhf_station_decode($existing);
        if ($data !== null && (($data['products'][$product][$call]['last'] ?? '') === $today)) return;
    }

    $dir = dirname($path);
    if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) return;
    $fh = @fopen($path, 'c+');
    if ($fh === false) return;
    try {
        if (!flock($fh, LOCK_EX)) return;
        $original = stream_get_contents($fh);
        $data = pt2vhf_station_decode($original);
        if ($data === null) return; // arquivo inválido: nunca sobrescrever
        pt2vhf_station_backup($dir, $original, $today);
        if (!is_array($data['products'][$product] ?? null)) $data['products'][$product] = array();
        $list =& $data['products'][$product];

        if (isset($list[$call])) {
            if (($list[$call]['last'] ?? '') === $today) return;
            $list[$call]['last'] = $today;
        } else {
            $country = pt2vhf_station_country($call);
            if ($country === null) return;
            $limits =& $data['limits'];
            if (($limits['day'] ?? '') !== $today || !is_string($limits['key'] ?? null)) {
                $limits = array('day' => $today, 'key' => bin2hex(random_bytes(32)), 'total' => 0, 'ip' => array());
            }
            $ipKey = substr(hash_hmac('sha256', $ip, $limits['key']), 0, 16);
            if (($limits['ip'][$ipKey] ?? 0) >= PT2VHF_STATION_NEW_PER_IP_DAY) return;
            if (($limits['total'] ?? 0) >= PT2VHF_STATION_NEW_PER_DAY) return;
            if (count($list) >= PT2VHF_STATION_MAX) return;
            $limits['ip'][$ipKey] = ($limits['ip'][$ipKey] ?? 0) + 1;
            $limits['total'] = ($limits['total'] ?? 0) + 1;
            unset($limits);
            $list[$call] = array('cc' => $country[0], 'entity' => $country[1], 'first' => $today, 'last' => $today);
        }

        unset($list);
        $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        if (!is_string($json)) return;
        rewind($fh);
        ftruncate($fh, 0);
        fwrite($fh, $json);
        fflush($fh);
    } finally {
        @flock($fh, LOCK_UN);
        fclose($fh);
    }
}

/**
 * Cópia diária do registro antes da primeira gravação do dia (stations-backup-AAAA-MM-DD.json, mesma pasta privada),
 * para nunca perder a lista por gravação corrompida. Guarda as 30 cópias mais recentes.
 */
function pt2vhf_station_backup(string $dir, $contents, string $today): void {
    if (!is_string($contents) || $contents === '') return;
    $file = $dir . '/stations-backup-' . $today . '.json';
    if (file_exists($file)) return;
    @file_put_contents($file, $contents, LOCK_EX);
    $old = glob($dir . '/stations-backup-*.json') ?: array();
    sort($old);
    foreach (array_slice($old, 0, max(0, count($old) - 30)) as $f) @unlink($f);
}

/** Resumo público: países (ranking) e todos os indicativos já registrados (nunca expiram). */
function pt2vhf_station_summary(string $product): ?array {
    $raw = @file_get_contents(pt2vhf_station_file());
    $data = pt2vhf_station_decode($raw === false ? '' : $raw);
    if ($data === null) return null;
    $countries = array();
    $total = 0;
    // Indicativos ativos: consultaram versão nova (update.php) nos últimos 3 dias (hoje e os 2 dias UTC anteriores).
    // Vale para todos os aplicativos (antes só o APRS Android); saem em "active" e em verde na página.
    $withActive = true;
    $activeSince = gmdate('Y-m-d', time() - 2 * 86400);
    $activeTotal = 0;
    // Grupo (ex.: aprs-all): cada indicativo aparece uma vez, com o acesso mais recente entre os produtos.
    $rows = array();
    foreach (PT2VHF_STATION_GROUPS[$product] ?? array($product) as $member) {
        foreach (($data['products'][$member] ?? array()) as $call => $row) {
            if (!is_array($row)) continue;
            $call = (string)$call;
            if (!isset($rows[$call]) || (string)($row['last'] ?? '') > (string)($rows[$call]['last'] ?? '')) $rows[$call] = $row;
        }
    }
    foreach ($rows as $call => $row) {
        if (!is_array($row) || pt2vhf_station_normalize((string)$call) === null) continue; // inclui os já gravados antes do filtro
        $cc = (string)($row['cc'] ?? '');
        $key = $cc !== '' ? $cc : (string)($row['entity'] ?? '?');
        if (!isset($countries[$key])) {
            $countries[$key] = array('cc' => $cc, 'name' => (string)($row['entity'] ?? ''), 'count' => 0, 'calls' => array());
            if ($withActive) $countries[$key]['active'] = array();
        }
        // Nome do país: a entidade principal (a com mais estações) dá o nome.
        $countries[$key]['entities'][(string)($row['entity'] ?? '')] = ($countries[$key]['entities'][(string)($row['entity'] ?? '')] ?? 0) + 1;
        $countries[$key]['count']++;
        $countries[$key]['calls'][] = (string)$call;
        if ($withActive && (string)($row['last'] ?? '') >= $activeSince) {
            $countries[$key]['active'][] = (string)$call;
            $activeTotal++;
        }
        $total++;
    }
    foreach ($countries as &$c) {
        arsort($c['entities']);
        $c['name'] = (string)array_key_first($c['entities']);
        unset($c['entities']);
        sort($c['calls'], SORT_STRING);
        if ($withActive) sort($c['active'], SORT_STRING);
    }
    unset($c);
    $countries = array_values($countries);
    usort($countries, function ($a, $b) {
        return ($b['count'] <=> $a['count']) ?: strcmp($a['name'], $b['name']);
    });
    $out = array('schema' => 1, 'product' => $product, 'total' => $total);
    if ($withActive) $out['activeTotal'] = $activeTotal;
    $out['countries'] = $countries;
    return $out;
}
