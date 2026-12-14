<?php
/**
 * GET pendentes.php[?num=ID] → {"pendentes": [{historico_id, num, acao, campo, valor_antigo, valor_novo, indicativo,
 * comentario, criado_em, sim, nao, repetidora: {...}}]}. Sugestões aguardando confirmação (as 200 mais recentes).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');
$num = (int)($_GET['num'] ?? 0);
$sql = "SELECT h.*, (SELECT COUNT(*) FROM confirmacoes c WHERE c.historico_id = h.id AND c.concorda = 1) AS sim,
               (SELECT COUNT(*) FROM confirmacoes c WHERE c.historico_id = h.id AND c.concorda = 0) AS nao
        FROM historico h WHERE h.situacao = 'pendente'" . ($num > 0 ? ' AND h.repetidora_id = ?' : '') . ' ORDER BY h.id DESC LIMIT 200';
$st = rep_db()->prepare($sql);
$st->execute($num > 0 ? array($num) : array());
$out = array();
$reps = rep_db()->prepare('SELECT * FROM repetidoras WHERE id = ?');
foreach ($st->fetchAll() as $h) {
    $reps->execute(array($h['repetidora_id']));
    $out[] = rep_historico_formato($h) + array('sim' => (int)$h['sim'], 'nao' => (int)$h['nao'], 'repetidora' => rep_formato($reps->fetch()));
}
rep_resposta(200, array('pendentes' => $out));
