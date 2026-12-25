<?php
/**
 * GET /amsat-status.php — status dos satélites da AMSAT nas últimas 24 h, em cache (10 min).
 * Usado pelo SAT Tool for Android no selo de cada passagem. Ver amsat_status_lib.php.
 * Satellite status data: AMSAT, https://status.amsat.org (CC BY 4.0).
 */
declare(strict_types=1);
require_once __DIR__ . '/amsat_status_lib.php';
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Access-Control-Allow-Origin: *');
header('Referrer-Policy: no-referrer');
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    http_response_code(405);
    echo json_encode(array('error' => 'Somente GET e permitido'));
    exit;
}
try { $doc = pt2vhf_amsat_status(); } catch (Throwable $e) { $doc = null; }
if ($doc === null) {
    header('Cache-Control: no-store');
    header('Retry-After: 300');
    http_response_code(503);
    echo json_encode(array('error' => 'Status AMSAT indisponivel', 'attribution' => PT2VHF_AMSAT_ATTRIBUTION));
    exit;
}
header('Cache-Control: public, max-age=300');
echo json_encode($doc, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
