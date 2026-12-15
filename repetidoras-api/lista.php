<?php
/**
 * GET lista.php[?desde=AAAA-MM-DDTHH:MM:SS.mmmZ] → {"agora": "...", "repetidoras": [...]}
 * Sem "desde": todas (inclusive as removidas, marcadas com "removida": true). Com "desde": só as alteradas depois.
 * O app guarda "agora" e manda de volta como "desde" na próxima sincronização.
 *
 * Proteção contra cópia em massa (pedido do Alex, 15/12/2026): só o app é atendido (User-Agent
 * "PT2VHF-Repetidoras/<versão>", 403 para o resto) e a lista completa (sem "desde", ou "desde" com mais de
 * REP_LISTA_DESDE_DIAS dias) tem limite por IP e por dia (429). Incrementais recentes têm limite maior.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');
$desde = (string)($_GET['desde'] ?? '');
if (strncmp((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 'PT2VHF-Repetidoras/', 19) !== 0) {
    rep_erro(403, 'app', 'A lista de repetidoras é servida só pelo app PT2VHF Repetidoras (www.pt2vhf.com/repetidoras).');
}
if ($desde !== '' && !preg_match('/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?)Z?$/D', $desde, $m)) {
    rep_erro(400, 'desde', 'Use desde=AAAA-MM-DDTHH:MM:SS.mmmZ (o "agora" da última resposta).');
}
$completa = $desde === '' || strtotime($m[1] . ' ' . substr($m[2], 0, 8) . ' UTC') < time() - REP_LISTA_DESDE_DIAS * 86400;
rep_lista_limite($completa);
$db = rep_db();
$agora = (string)$db->query('SELECT NOW(3)')->fetchColumn();
if ($desde === '') {
    $st = $db->query('SELECT * FROM repetidoras ORDER BY id');
} else {
    $st = $db->prepare('SELECT * FROM repetidoras WHERE atualizado_em > ? ORDER BY id');
    $st->execute(array($m[1] . ' ' . $m[2]));
}
$lista = array();
while ($r = $st->fetch()) $lista[] = rep_formato($r);
rep_resposta(200, array('agora' => str_replace(' ', 'T', $agora) . 'Z', 'repetidoras' => $lista));
