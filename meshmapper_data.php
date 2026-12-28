<?php
/**
 * PT2VHF Mesh Mapper — células do mapa de cobertura, só totais públicos.
 * GET ?bbox=<oeste,sul,leste,norte>&z=<zoom> devolve {"cells":[[lat,lon,rssi,snr]],"heat":[faixa],"silent":[[lat,lon]],"back":[[lat,lon]],"truncated":bool}.
 * "heat" segue a ordem de "cells": de 1 (cobertura menos confirmada) a 4 (mais confirmada e com sinal melhor), em todo o período, mesmo com from e to.
 * "silent" (nada ouvido) só existe para as versões do app que ainda o mostram. "back" repete as células em que a rede também ouviu o rádio de quem passou.
 * Com noise=1 cada célula ganha um 5º valor, o ruído de fundo estimado em dBm (ou null); sem isso não, porque o app instalado espera 4 números.
 * Sem bbox devolve os totais e a área com dados: {"cells":n,"samples":n,"last":"AAAA-MM-DD","bounds":[o,s,l,n],
 * "silent":n,"back":n,"contributors":n (o mesmo em qualquer filtro),"presets":[...],"hops":bool,"noise":bool}. preset=<LONG_FAST...> e signal=direct|repeated filtram a cobertura.
 * outcomes=1 devolve só {"outcomes":[[dia UTC, versão do app, resultado, quantos]]}: "uploads" e "refused_*" contam envios; "accepted",
 * "duplicate" e "rejected_*" contam medições. Serve para saber se os envios chegam e por que são recusados.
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
$filter = meshmapper_filter($_GET);
if ($filter === null) meshmapper_json(400, array('error' => 'filter'));
try {
    $db = meshmapper_db();
    if (isset($_GET['outcomes'])) $out = array('outcomes' => meshmapper_outcomes($db));
    elseif ($box === null) $out = meshmapper_totals($db, $filter);
    else {
        $cells = meshmapper_cells($db, $box[0], $box[1], $box[2], $box[3], (int)($_GET['z'] ?? 4), $filter);
        if (!isset($_GET['noise'])) $cells['heard'] = array_map(static fn(array $c): array => array_slice($c, 0, 4), $cells['heard']);
        $over = count($cells['heard']) + count($cells['silent']) > MESHMAPPER_MAX_CELLS;
        $out = array('cells' => $cells['heard'], 'heat' => $cells['heat'], 'silent' => $cells['silent'], 'back' => $cells['back'], 'truncated' => $over);
    }
} catch (Throwable $e) {
    error_log('meshmapper data: ' . $e->getMessage());
    meshmapper_json(503, array('error' => 'unavailable'));
}
meshmapper_json(200, $out, 'public, max-age=10');
