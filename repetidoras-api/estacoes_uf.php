<?php
/**
 * GET estacoes_uf.php → estações brasileiras que usam o PT2VHF Repetidoras, por estado (pedido do Alex, 16/12/2026):
 * {"total", "por_uf": [{"uf", "count", "calls": [...], "active": [...]}]}
 * As estações vêm do registro público do update.php (stations.php?product=repetidoras, só as do Brasil); a UF de cada
 * indicativo vem dos dados abertos da Anatel (anatel_radioamador: UF do titular, senão a da estação). Indicativo que
 * não está na Anatel fica em "uf": null ("Não informado"). Só indicativo e UF: nada de nome, CPF ou Fistel.
 * "active" = os que consultaram versão nos últimos 3 dias, como no stations.php. Resposta guardada por 10 minutos.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
require_once dirname(__DIR__) . '/stations_lib.php';
rep_metodo('GET');

const REP_ESTACOES_UF_CACHE_S = 600;

$cache = pt2vhf_mail_private_dir() . '/repetidoras-estacoes-uf.json';
$guardado = @json_decode((string)@file_get_contents($cache), true);
if (is_array($guardado) && (int)($guardado['_t'] ?? 0) > time() - REP_ESTACOES_UF_CACHE_S) {
    unset($guardado['_t']);
    rep_resposta(200, $guardado);
}

$resumo = pt2vhf_station_summary('repetidoras');
if ($resumo === null) rep_erro(503, 'indisponivel', 'Registro de estações indisponível.');
$calls = array();
$ativos = array();
foreach ($resumo['countries'] as $c) {
    if ((string)($c['cc'] ?? '') !== 'BR') continue;
    $calls = $c['calls'];
    $ativos = array_flip($c['active'] ?? array());
}

$ufDe = array();
if ($calls) {
    try {
        $db = rep_db();
        $marcas = implode(',', array_fill(0, count($calls), '?'));
        $st = $db->prepare("SELECT indicativo, MAX(COALESCE(NULLIF(TRIM(uf_entidade), ''), NULLIF(TRIM(uf_estacao), ''))) AS uf
            FROM anatel_radioamador WHERE indicativo IN ($marcas) GROUP BY indicativo");
        $st->execute($calls);
        foreach ($st->fetchAll() as $r) {
            $uf = strtoupper((string)$r['uf']);
            if (preg_match('/^[A-Z]{2}$/', $uf)) $ufDe[strtoupper((string)$r['indicativo'])] = $uf;
        }
    } catch (Throwable $e) {
        $ufDe = array(); // sem banco: todos em "Não informado"
    }
}

$grupos = array();
foreach ($calls as $call) {
    $uf = $ufDe[strtoupper($call)] ?? '';
    if (!isset($grupos[$uf])) $grupos[$uf] = array('uf' => $uf === '' ? null : $uf, 'count' => 0, 'calls' => array(), 'active' => array());
    $grupos[$uf]['count']++;
    $grupos[$uf]['calls'][] = $call;
    if (isset($ativos[$call])) $grupos[$uf]['active'][] = $call;
}
$porUf = array_values($grupos);
usort($porUf, static function (array $a, array $b): int {
    if (($a['uf'] === null) !== ($b['uf'] === null)) return $a['uf'] === null ? 1 : -1; // "Não informado" no fim
    return $b['count'] <=> $a['count'] ?: strcmp((string)$a['uf'], (string)$b['uf']);
});
$saida = array('total' => count($calls), 'por_uf' => $porUf);
@file_put_contents($cache, json_encode($saida + array('_t' => time())), LOCK_EX);
rep_resposta(200, $saida);
