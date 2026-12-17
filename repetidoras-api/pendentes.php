<?php
/**
 * GET pendentes.php[?num=ID] → {"pendentes": [{historico_id, num, acao, campo, valor_antigo, valor_novo, indicativo,
 * comentario, criado_em, sim, nao, repetidora: {...}}]}. Sugestões aguardando confirmação (as 200 mais recentes).
 * Público; o contato do responsável (contato, contato_obs) só vem com Authorization: Bearer (itens 35 a 37).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');
$logado = rep_usuario_opcional() !== null;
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
    $f = rep_historico_formato($h);
    $out[] = ($logado ? $f : rep_historico_sem_contato($f)) + array('sim' => (int)$h['sim'], 'nao' => (int)$h['nao'],
        'repetidora' => rep_formato($reps->fetch(), $logado));
}
rep_resposta(200, array('pendentes' => $out));
