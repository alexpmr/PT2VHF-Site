<?php
/**
 * GET log_admin.php?pagina=1[&tipo=radioamador_novo|radioamador_baixa] (Authorization: Bearer de admin; serve à página
 * /repetidoras logada e ao app) → {"pagina", "paginas", "por_pagina", "total", "atualizado_em", "itens": [{quando (ISO Z),
 * tipo, indicativo, classe, nome, cidade, uf, detalhe, fonte: "Anatel"}]}, do mais novo para o mais antigo.
 *
 * Parte reservada do log (pedido do Alex, 16/12/2026: "deixe esta parte do log só para mim"): radioamadores que
 * entraram (radioamador_novo) ou saíram (radioamador_baixa) dos dados abertos da Anatel entre uma carga semanal e a
 * seguinte (tabela radioamadores_eventos, gravada pelo scripts/anatel_navegador.js do alexpmr/repetidoras), com o nome
 * do titular. Quem não é admin recebe 403 "admin". Fora do changelog público; nunca CPF, Fistel ou e-mail.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';

const REP_ADMIN_POR_PAGINA = 100;
const REP_ADMIN_TIPOS = array('radioamador_novo' => 'novo', 'radioamador_baixa' => 'baixa');

rep_metodo('GET');
$u = rep_usuario();
if ((string)($u['papel'] ?? '') !== 'admin') rep_erro(403, 'admin', 'Disponível só para o administrador.');
$tipo = (string)($_GET['tipo'] ?? '');
if ($tipo !== '' && !isset(REP_ADMIN_TIPOS[$tipo])) {
    rep_erro(400, 'tipo', 'tipo deve ser ' . implode(' ou ', array_keys(REP_ADMIN_TIPOS)) . '.');
}
$db = rep_db();
$onde = $tipo === '' ? '' : ' WHERE tipo = ' . $db->quote(REP_ADMIN_TIPOS[$tipo]);
try {
    $total = (int)$db->query('SELECT COUNT(*) FROM radioamadores_eventos' . $onde)->fetchColumn();
    $ultima = $db->query('SELECT MAX(criado_em) FROM radioamadores_eventos')->fetchColumn();
} catch (PDOException $e) {
    $total = 0; $ultima = null; // a tabela nasce na primeira carga semanal da Anatel
}
$iso = static function ($v): ?string { return $v ? str_replace(' ', 'T', substr((string)$v, 0, 19)) . 'Z' : null; };
$paginas = max(1, (int)ceil($total / REP_ADMIN_POR_PAGINA));
$pagina = max(1, min($paginas, (int)($_GET['pagina'] ?? 1)));
$itens = array();
if ($total > 0) {
    $st = $db->query('SELECT tipo, indicativo, classe, nome, cidade, uf, carga, criado_em FROM radioamadores_eventos' . $onde
        . ' ORDER BY criado_em DESC, tipo, indicativo LIMIT ' . REP_ADMIN_POR_PAGINA . ' OFFSET ' . (($pagina - 1) * REP_ADMIN_POR_PAGINA));
    foreach ($st->fetchAll() as $r) {
        $novo = $r['tipo'] === 'novo';
        $itens[] = array('quando' => $iso($r['criado_em']), 'tipo' => $novo ? 'radioamador_novo' : 'radioamador_baixa',
            'indicativo' => (string)$r['indicativo'], 'classe' => $r['classe'], 'nome' => $r['nome'],
            'cidade' => $r['cidade'], 'uf' => $r['uf'],
            'detalhe' => ($novo ? 'Apareceu' : 'Saiu') . ' nos dados abertos da Anatel na carga de '
                . date('d/m/Y', strtotime((string)$r['carga'])),
            'fonte' => 'Anatel');
    }
}
header('X-Robots-Tag: noindex');
rep_resposta(200, array('pagina' => $pagina, 'paginas' => $paginas, 'por_pagina' => REP_ADMIN_POR_PAGINA, 'total' => $total,
    'atualizado_em' => $iso($ultima), 'itens' => $itens));
