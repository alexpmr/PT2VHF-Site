<?php
/**
 * PT2VHF Mesh Mapper — células do mapa de cobertura, só totais públicos.
 * GET ?bbox=<oeste,sul,leste,norte>&z=<zoom> devolve {"cells":[[lat,lon,rssi,snr]],"truncated":bool}.
 * Sem bbox devolve os totais e a área com dados: {"cells":n,"samples":n,"last":"AAAA-MM-DD","bounds":[o,s,l,n]}.
 * from e to (AAAA-MM-DD, opcionais) limitam o período, inclusive. O menor intervalo é um dia, de propósito: horas
 * mostrariam por onde alguém andou.
 */
declare(strict_types=1);
require_once __DIR__ . '/meshmapper_lib.php';

if (!in_array($_SERVER['REQUEST_METHOD'] ?? '', array('GET', 'HEAD'), true)) {
    header('Allow: GET');
    meshmapper_json(405, array('error' => 'method'));
}
$box = null;
if (isset($_GET['bbox'])) {
    $p = is_string($_GET['bbox']) ? explode(',', $_GET['bbox']) : array();
    if (count($p) !== 4 || count(array_filter($p, 'is_numeric')) !== 4) meshmapper_json(400, array('error' => 'bbox'));
    $box = array(max(-180.0, min(179.999, (float)$p[0])), max(-90.0, min(89.999, (float)$p[1])),
        max(-180.0, min(179.999, (float)$p[2])), max(-90.0, min(89.999, (float)$p[3])));
    if ($box[0] > $box[2] || $box[1] > $box[3]) meshmapper_json(400, array('error' => 'bbox'));
}
$from = meshmapper_day($_GET['from'] ?? null, 0);
$to = meshmapper_day($_GET['to'] ?? null, 1 << 30);
if ($from === null || $to === null || $from > $to) meshmapper_json(400, array('error' => 'period'));
try {
    $db = meshmapper_db();
    if ($box === null) $out = meshmapper_totals($db, $from, $to);
    else {
        $cells = meshmapper_cells($db, $box[0], $box[1], $box[2], $box[3], (int)($_GET['z'] ?? 4), $from, $to);
        $out = array('cells' => array_slice($cells, 0, MESHMAPPER_MAX_CELLS), 'truncated' => count($cells) > MESHMAPPER_MAX_CELLS);
    }
} catch (Throwable $e) {
    error_log('meshmapper data: ' . $e->getMessage());
    meshmapper_json(503, array('error' => 'unavailable'));
}
meshmapper_json(200, $out, 'public, max-age=10');
