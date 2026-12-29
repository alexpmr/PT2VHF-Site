<?php
/**
 * PT2VHF Mesh Mapper — recebe a cobertura do app Android. POST com JSON:
 * {"schema":1,"install_id":"<UUID v4 aleatório>","app_version":"0.1.0",
 *  "samples":[{"t":<época em s, UTC>,"lat":-15.79,"lon":-47.88,"acc":<m>,"rssi":-97,"snr":5.25}]}  (1 a 200 amostras)
 * Opcional: "client":"mesh-android" ou "mesh-pc" quando quem envia é o PT2VHF Mesh Analyzer (o rótulo da versão leva o prefixo).
 * Opcionais em cada amostra: "preset" (configuração do rádio, como LONG_FAST) e "hops" (0 = ouvido direto de quem
 * transmitiu; 1 ou mais = repetido por RF). "heard_back":true, só com hops de 1 em diante: o pacote ouvido era o sinal de
 * teste do próprio rádio, repetido por alguém, ou seja, a rede ouviu o rádio ali. Sem sinal ouvido no lugar: "silent":true, sem rssi nem snr.
 * 200 {"ok":true,"accepted":n,"duplicate":n,"rejected":n}: o app tira o lote da fila.
 * 400 e 413: lote malformado, o app descarta. 429 e 5xx: o app guarda e tenta de novo; reenviar não conta duas vezes.
 * Limites por dia e o que fazer em caso de abuso: meshmapper_lib.php.
 */
declare(strict_types=1);
require_once __DIR__ . '/meshmapper_lib.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    meshmapper_json(405, array('ok' => false, 'error' => 'method'));
}
// Só JSON declarado: assim outro site não consegue fazer o navegador dos visitantes dele enviar para cá.
if (!preg_match('~^application/json\s*(;|$)~i', (string)($_SERVER['CONTENT_TYPE'] ?? ''))) {
    meshmapper_refused('type');
    meshmapper_json(415, array('ok' => false, 'error' => 'type'));
}
if (is_file(pt2vhf_mail_private_dir() . '/meshmapper-parado')) {
    header('Retry-After: 3600');
    meshmapper_json(503, array('ok' => false, 'error' => 'paused'));
}
$raw = (string)file_get_contents('php://input', false, null, 0, MESHMAPPER_MAX_BODY + 1);
if (strlen($raw) > MESHMAPPER_MAX_BODY) {
    meshmapper_refused('size');
    meshmapper_json(413, array('ok' => false, 'error' => 'size'));
}
$in = json_decode($raw, true, 8);
$install = is_array($in) && is_string($in['install_id'] ?? null) ? strtolower($in['install_id']) : '';
$samples = is_array($in) ? ($in['samples'] ?? null) : null;
$client = is_array($in) && is_string($in['client'] ?? null) ? $in['client'] : null;
$app = meshmapper_app(is_array($in) ? ($in['app_version'] ?? null) : null, $client);
if (!is_array($in) || ($in['schema'] ?? null) !== 1
    || !preg_match('/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/D', $install)
    || !is_array($samples) || !$samples || count($samples) > MESHMAPPER_MAX_SAMPLES) {
    meshmapper_refused('format', $app);
    meshmapper_json(400, array('ok' => false, 'error' => 'format'));
}
try {
    $r = meshmapper_store(meshmapper_db(), $install, is_string($in['app_version'] ?? null) ? $in['app_version'] : '', $samples, (string)($_SERVER['REMOTE_ADDR'] ?? ''), time(), $client);
} catch (Throwable $e) {
    error_log('meshmapper upload: ' . $e->getMessage());
    header('Retry-After: 300');
    meshmapper_json(503, array('ok' => false, 'error' => 'unavailable'));
}
if ($r === null) {
    meshmapper_refused('limit', $app);
    header('Retry-After: 3600');
    meshmapper_json(429, array('ok' => false, 'error' => 'limit'));
}
meshmapper_json(200, array('ok' => true) + $r);
