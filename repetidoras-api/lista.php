<?php
/**
 * GET lista.php[?desde=AAAA-MM-DDTHH:MM:SS.mmmZ] → {"agora": "...", "repetidoras": [...]}
 * Sem "desde": todas (inclusive as removidas, marcadas com "removida": true). Com "desde": só as alteradas depois.
 * O app guarda "agora" e manda de volta como "desde" na próxima sincronização.
 * Cada repetidora traz licenca_validade e licenciada_em (Anatel) e "afericoes" (a mais recente de cada indicativo
 * nos últimos 90 dias, até 20): o app calcula vencida, "nova" e o selo de confiança.
 *
 * Só para quem entrou no app (decisão do Alex, 15/12/2026): exige o User-Agent "PT2VHF-Repetidoras/<versão>"
 * (403 "app") e Authorization: Bearer <token> do confirmar_codigo.php (401 "token"; 403 "bloqueado").
 * Por conta: 3 downloads completos (sem "desde", ou "desde" com mais de REP_LISTA_DESDE_DIAS dias) em 24 h e
 * 1 incremental a cada 5 minutos (429 "limite"). Cada download completo fica registrado (indicativo, data, IP).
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
$u = rep_usuario();
rep_lista_limite($u['indicativo'], $completa);
$db = rep_db();
$agora = (string)$db->query('SELECT NOW(3)')->fetchColumn();
if ($desde === '') {
    $st = $db->query('SELECT * FROM repetidoras ORDER BY id');
} else {
    $st = $db->prepare('SELECT * FROM repetidoras WHERE atualizado_em > ? ORDER BY id');
    $st->execute(array($m[1] . ' ' . $m[2]));
}
$linhas = $st->fetchAll();
$afericoes = rep_afericoes($desde === '' ? null : array_map(static function ($r) { return (int)$r['id']; }, $linhas));
$lista = array();
foreach ($linhas as $r) {
    $r['_afericoes'] = $afericoes[(int)$r['id']] ?? array();
    $lista[] = rep_formato($r);
}
rep_resposta(200, array('agora' => str_replace(' ', 'T', $agora) . 'Z', 'repetidoras' => $lista));
