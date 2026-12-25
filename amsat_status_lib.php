<?php
/**
 * PT2VHF — cópia em cache do status dos satélites da AMSAT (https://status.amsat.org).
 *
 * A AMSAT pede que apps com muitos usuários consultem a API de um servidor próprio e sirvam
 * os usuários a partir dessa cópia, sem consultar mais que a cada 5 minutos. Este arquivo
 * guarda summary.php (24 h a cada 10 min; 30 dias a cada 1 h) e catalog.php (a cada 6 h) fora do public_html
 * e junta os dois numa lista por satélite/modo com o NORAD, o status do relato mais recente
 * e a hora dele. Usado por amsat-status.php (SAT Tool for Android; o SAT Tool de Windows pode ler o mesmo).
 * Campos por entrada: name, display, norad, keys, mode, status, last, counts (24 h) e, com hours_long=720,
 * active30 (último Heard/Crew Active em 30 dias, UTC, ou null) e heard30 (quantos relatos assim).
 *
 * Dados da AMSAT sob CC BY 4.0: "Satellite status data: AMSAT, https://status.amsat.org".
 * Os relatos individuais (indicativo, grid) não são copiados: só as contagens agregadas.
 * PHP 7.4+.
 */
declare(strict_types=1);

const PT2VHF_AMSAT_API = 'https://status.amsat.org/api/v1';
const PT2VHF_AMSAT_SUMMARY_TTL = 600;      // 10 min (a AMSAT pede no mínimo 5)
const PT2VHF_AMSAT_CATALOG_TTL = 21600;    // 6 h (o NORAD é sincronizado 1x por dia)
const PT2VHF_AMSAT_RETRY_AFTER_FAIL = 300; // depois de uma falha, espera 5 min antes de tentar de novo
const PT2VHF_AMSAT_HOURS = 24;
const PT2VHF_AMSAT_LONG_HOURS = 720;     // 30 dias: satélites confirmados em uso (Ouvido ou Tripulação ativa)
const PT2VHF_AMSAT_LONG_TTL = 3600;       // 1 h
const PT2VHF_AMSAT_USER_AGENT = 'PT2VHF-Site/1.0 (+https://www.pt2vhf.com; cache for PT2VHF SAT Tool)';
const PT2VHF_AMSAT_ATTRIBUTION = 'Satellite status data: AMSAT, https://status.amsat.org';
const PT2VHF_AMSAT_STATUSES = array('Heard', 'Telemetry Only', 'Not Heard', 'Crew Active');

function pt2vhf_amsat_dir(): string {
    $env = getenv('PT2VHF_AMSAT_DIR');
    return is_string($env) && $env !== '' ? rtrim($env, '/') : dirname(__DIR__) . '/pt2vhf-private-data';
}

/** Chave de comparação de nomes, como a AMSAT casa o catálogo com o feed GP: sem modo, traços, espaços, zeros à esquerda e caixa. */
function pt2vhf_amsat_key(string $name): string {
    $k = strtoupper($name);
    $k = (string)preg_replace('~[^A-Z0-9]~', '', $k);
    // Zeros à esquerda de cada grupo de dígitos: AO07 = AO7.
    $k = (string)preg_replace_callback('~[0-9]+~', function ($m) { $v = ltrim($m[0], '0'); return $v === '' ? '0' : $v; }, $k);
    return $k;
}

/** Chaves de um nome: a parte principal e a alternativa entre parênteses (UmKA 1 (RS40S) -> UMKA1, RS40S). */
function pt2vhf_amsat_keys(string $name): array {
    $base = $name;
    $p = strpos($base, '_[');
    if ($p !== false) $base = substr($base, 0, $p);
    $keys = array();
    if (preg_match('~^(.*?)\(([^)]*)\)~', $base, $m)) {
        $keys[] = pt2vhf_amsat_key($m[1]);
        $keys[] = pt2vhf_amsat_key($m[2]);
    } else {
        $keys[] = pt2vhf_amsat_key($base);
    }
    return array_values(array_unique(array_filter($keys, function ($k) { return $k !== ''; })));
}

function pt2vhf_amsat_mode(string $name): string {
    return preg_match('~_\[([^\]]*)\]$~', $name, $m) ? str_replace('_', ' ', $m[1]) : '';
}

/** GET simples na API da AMSAT. Devolve o JSON decodificado ou null. */
function pt2vhf_amsat_http_get(string $url): ?array {
    $body = null;
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(
            CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15, CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_USERAGENT => PT2VHF_AMSAT_USER_AGENT, CURLOPT_HTTPHEADER => array('Accept: application/json'),
        ));
        $r = curl_exec($ch);
        $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if (is_string($r) && $code === 200) $body = $r;
    } else {
        $ctx = stream_context_create(array('http' => array('timeout' => 15, 'user_agent' => PT2VHF_AMSAT_USER_AGENT,
            'header' => "Accept: application/json\r\n", 'ignore_errors' => false)));
        $r = @file_get_contents($url, false, $ctx);
        if (is_string($r)) $body = $r;
    }
    if ($body === null) return null;
    $j = json_decode($body, true);
    return is_array($j) && isset($j['data']) && is_array($j['data']) ? $j : null;
}

/**
 * Junta catalog.php e summary.php. Cada satélite/modo do catálogo vira uma entrada; status e last
 * vêm do relato mais recente nas últimas 24 h (null quando não há relato).
 */
function pt2vhf_amsat_merge(array $catalog, array $summary, ?array $summary30 = null): array {
    // Último relato "Heard" ou "Crew Active" de cada satélite/modo nos últimos 30 dias.
    $active = array();
    foreach (($summary30['data'] ?? array()) as $row) {
        if (!is_array($row) || !isset($row['name'], $row['report'])) continue;
        if (!in_array((string)$row['report'], array('Heard', 'Crew Active'), true)) continue;
        $n = (string)$row['name'];
        $t = (string)($row['latest_observation_time'] ?? ($row['latest_reported_time'] ?? ''));
        if ($t === '') continue;
        if (!isset($active[$n]) || strcmp($t, $active[$n]['t']) > 0) $active[$n]['t'] = $t;
        $active[$n]['c'] = ($active[$n]['c'] ?? 0) + (int)($row['report_count'] ?? 0);
    }
    $byName = array();
    foreach ($summary['data'] as $row) {
        if (!is_array($row) || !isset($row['name'], $row['report'])) continue;
        $name = (string)$row['name'];
        $rep = (string)$row['report'];
        if (!in_array($rep, PT2VHF_AMSAT_STATUSES, true)) continue;
        $t = (string)($row['latest_observation_time'] ?? ($row['latest_reported_time'] ?? ''));
        $byName[$name]['counts'][$rep] = (int)($row['report_count'] ?? 0);
        $byName[$name]['last_by'][$rep] = $t;
        $byName[$name]['display'] = (string)($row['satellite_display_name'] ?? $name);
    }
    $out = array();
    $seen = array();
    $has30 = is_array($summary30);
    $add = function (string $name, string $display, $norad) use (&$out, &$seen, $byName, $active, $has30) {
        if (isset($seen[$name])) return;
        $seen[$name] = true;
        $s = $byName[$name] ?? array();
        $status = null; $last = null;
        foreach (($s['last_by'] ?? array()) as $rep => $t) {
            if ($last === null || strcmp($t, $last) > 0) { $last = $t; $status = $rep; }
        }
        $out[] = array(
            'name' => $name,
            'display' => $display,
            'norad' => is_int($norad) && $norad > 0 ? $norad : null,
            'keys' => pt2vhf_amsat_keys($name),
            'mode' => pt2vhf_amsat_mode($name),
            'status' => $status,
            'last' => $last,
            'counts' => (object)($s['counts'] ?? array()),
        );
        if ($has30) {
            $out[count($out) - 1]['active30'] = $active[$name]['t'] ?? null;
            $out[count($out) - 1]['heard30'] = $active[$name]['c'] ?? 0;
        }
    };
    foreach ($catalog['data'] as $c) {
        if (!is_array($c) || !isset($c['name'])) continue;
        $add((string)$c['name'], (string)($c['display_name'] ?? $c['name']), $c['norad_cat_id'] ?? null);
    }
    // Satélite com relato que ainda não está no catálogo em cache: entra sem NORAD.
    foreach ($byName as $name => $s) $add((string)$name, (string)$s['display'], null);
    foreach ($active as $name => $a) $add((string)$name, str_replace('_', ' ', (string)$name), null);
    return $out;
}

function pt2vhf_amsat_read(string $file): ?array {
    $raw = @file_get_contents($file);
    if (!is_string($raw)) return null;
    $j = json_decode($raw, true);
    return is_array($j) ? $j : null;
}

function pt2vhf_amsat_write(string $file, array $data): void {
    $tmp = $file . '.tmp' . getmypid();
    if (@file_put_contents($tmp, json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) !== false) @rename($tmp, $file);
    else @unlink($tmp);
}

/**
 * Estado atual (do cache, atualizando quando vencido). $fetch(url) -> ?array permite testar sem rede.
 * Devolve o documento servido aos apps, ou null se nunca houve dado.
 */
function pt2vhf_amsat_status(?callable $fetch = null, ?int $now = null): ?array {
    $fetch = $fetch ?? 'pt2vhf_amsat_http_get';
    $now = $now ?? time();
    $dir = pt2vhf_amsat_dir();
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $file = $dir . '/amsat-status.json';
    $state = pt2vhf_amsat_read($file) ?? array();
    $fresh = isset($state['fetched']) && $now - (int)$state['fetched'] < PT2VHF_AMSAT_SUMMARY_TTL;
    $waiting = isset($state['failed']) && $now - (int)$state['failed'] < PT2VHF_AMSAT_RETRY_AFTER_FAIL;
    if (!$fresh && !$waiting) {
        // Só um processo consulta a AMSAT por vez; os outros servem o cache que houver.
        $lock = @fopen($dir . '/amsat-status.lock', 'c');
        if ($lock && flock($lock, LOCK_EX | LOCK_NB)) {
            $state = pt2vhf_amsat_read($file) ?? array();
            if (!isset($state['fetched']) || $now - (int)$state['fetched'] >= PT2VHF_AMSAT_SUMMARY_TTL) {
                $catalog = $state['catalog'] ?? null;
                if (!is_array($catalog) || $now - (int)($state['catalog_fetched'] ?? 0) >= PT2VHF_AMSAT_CATALOG_TTL) {
                    $c = $fetch(PT2VHF_AMSAT_API . '/catalog.php');
                    if (is_array($c)) { $catalog = array('data' => $c['data']); $state['catalog'] = $catalog; $state['catalog_fetched'] = $now; }
                }
                $summary30 = $state['summary30'] ?? null;
                if (!is_array($summary30) || $now - (int)($state['summary30_fetched'] ?? 0) >= PT2VHF_AMSAT_LONG_TTL) {
                    $l = $fetch(PT2VHF_AMSAT_API . '/summary.php?hours=' . PT2VHF_AMSAT_LONG_HOURS);
                    if (is_array($l)) { $summary30 = array('data' => $l['data']); $state['summary30'] = $summary30; $state['summary30_fetched'] = $now; }
                }
                $summary = $fetch(PT2VHF_AMSAT_API . '/summary.php?hours=' . PT2VHF_AMSAT_HOURS);
                if (is_array($summary) && is_array($catalog)) {
                    $state['satellites'] = pt2vhf_amsat_merge($catalog, $summary, is_array($summary30) ? $summary30 : null);
                    $state['fetched'] = $now;
                    unset($state['failed']);
                } else {
                    $state['failed'] = $now;
                }
                pt2vhf_amsat_write($file, $state);
            }
            flock($lock, LOCK_UN);
        }
        if ($lock) fclose($lock);
    }
    if (!isset($state['satellites'], $state['fetched'])) return null;
    $age = $now - (int)$state['fetched'];
    return array(
        'schema' => 1,
        'source' => 'https://status.amsat.org',
        'attribution' => PT2VHF_AMSAT_ATTRIBUTION,
        'license' => 'CC BY 4.0',
        'hours' => PT2VHF_AMSAT_HOURS,
        'hours_long' => isset($state['summary30']) ? PT2VHF_AMSAT_LONG_HOURS : null,
        'updated' => gmdate('Y-m-d\TH:i:s\Z', (int)$state['fetched']),
        'stale' => $age > 3 * PT2VHF_AMSAT_SUMMARY_TTL,
        'satellites' => $state['satellites'],
    );
}
