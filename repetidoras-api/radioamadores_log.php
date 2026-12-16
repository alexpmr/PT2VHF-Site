<?php
/**
 * GET radioamadores_log.php[?pagina=1] (Authorization: Bearer de admin; serve ao app e à página /repetidoras logada)
 * → {"pagina", "paginas", "por_pagina", "total", "itens": [{tipo: "novo"|"baixa", indicativo, classe, nome, cidade,
 *    uf, carga}]}, da carga mais nova para a mais antiga.
 *
 * Radioamadores que entraram ou saíram dos dados abertos da Anatel entre uma carga e a seguinte (tabela
 * radioamadores_eventos, preenchida pela carga semanal; banco/radioamadores_eventos.sql do alexpmr/repetidoras).
 * Pedido do Alex (16/12/2026), com o nome do titular, e SÓ PARA ELE ("deixe esta parte do log só para mim"):
 * qualquer conta que não seja admin recebe 403 "admin". Não entra no changelog público. Nunca CPF nem Fistel.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';

const REP_RA_POR_PAGINA = 100;

rep_metodo('GET');
$u = rep_usuario();
if ((string)($u['papel'] ?? '') !== 'admin') rep_erro(403, 'admin', 'Disponível só para o administrador.');
$db = rep_db();
try {
    $total = (int)$db->query('SELECT COUNT(*) FROM radioamadores_eventos')->fetchColumn();
} catch (PDOException $e) {
    $total = 0; // tabela criada na primeira carga semanal da Anatel
}
$paginas = max(1, (int)ceil($total / REP_RA_POR_PAGINA));
$pagina = max(1, min($paginas, (int)($_GET['pagina'] ?? 1)));
$itens = array();
if ($total > 0) {
    $st = $db->prepare('SELECT tipo, indicativo, classe, nome, cidade, uf, carga FROM radioamadores_eventos
        ORDER BY carga DESC, tipo, indicativo LIMIT ' . REP_RA_POR_PAGINA . ' OFFSET ' . (($pagina - 1) * REP_RA_POR_PAGINA));
    $st->execute();
    foreach ($st->fetchAll() as $r) {
        $itens[] = array('tipo' => (string)$r['tipo'], 'indicativo' => (string)$r['indicativo'], 'classe' => $r['classe'],
            'nome' => $r['nome'], 'cidade' => $r['cidade'], 'uf' => $r['uf'], 'carga' => (string)$r['carga']);
    }
}
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
rep_resposta(200, array('pagina' => $pagina, 'paginas' => $paginas, 'por_pagina' => REP_RA_POR_PAGINA, 'total' => $total,
    'itens' => $itens));
