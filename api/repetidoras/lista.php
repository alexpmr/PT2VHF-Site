<?php
/**
 * GET lista.php[?desde=AAAA-MM-DDTHH:MM:SS.mmmZ] → {"agora": "...", "repetidoras": [...]}
 * Sem "desde": todas (inclusive as removidas, marcadas com "removida": true). Com "desde": só as alteradas depois.
 * O app guarda "agora" e manda de volta como "desde" na próxima sincronização.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');
$desde = (string)($_GET['desde'] ?? '');
$db = rep_db();
$agora = (string)$db->query('SELECT NOW(3)')->fetchColumn();
if ($desde === '') {
    $st = $db->query('SELECT * FROM repetidoras ORDER BY id');
} else {
    if (!preg_match('/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?)Z?$/D', $desde, $m)) {
        rep_erro(400, 'desde', 'Use desde=AAAA-MM-DDTHH:MM:SS.mmmZ (o "agora" da última resposta).');
    }
    $st = $db->prepare('SELECT * FROM repetidoras WHERE atualizado_em > ? ORDER BY id');
    $st->execute(array($m[1] . ' ' . $m[2]));
}
$lista = array();
while ($r = $st->fetch()) $lista[] = rep_formato($r);
rep_resposta(200, array('agora' => str_replace(' ', 'T', $agora) . 'Z', 'repetidoras' => $lista));
