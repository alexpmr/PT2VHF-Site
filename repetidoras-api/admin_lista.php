<?php
/**
 * GET admin_lista.php (Authorization: Bearer de gestor: papel moderador ou admin) — aba Administração da página
 * /repetidoras (pedido do Alex, 17/12/2026): a base inteira com filtros, para os gestores atuarem direto.
 *   ?indicativo=PT2 (começo do indicativo) &uf=DF &cidade=bras (trecho) &modo=FM|D-STAR|DMR|C4FM|APRS
 *   &situacao=no_ar|fora_do_ar|desconhecida|desativada &pendentes=1 (só com sugestão aguardando) &fora_padrao=1 (só
 *   as de frequência fora do padrão) &removidas=1 (inclui as removidas) ou removidas=so (só as apagadas) &pagina=1
 * → {"total", "pagina", "paginas", "por_pagina", "itens": [rep_formato + "pendentes": [historico pendente]]}.
 * 50 por página, sem opção de "tudo": não serve de dump (regra do Alex, 15/12/2026). Sem User-Agent do app (navegador).
 * Quem não é gestor: 403 "gestor".
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');
$u = rep_usuario();
if (!rep_moderador($u)) rep_erro(403, 'gestor', 'Disponível só para os gestores da base.');
const ADMIN_POR_PAGINA = 50;

$onde = array();
$args = array();
$ind = strtoupper(trim((string)($_GET['indicativo'] ?? '')));
if ($ind !== '') {
    if (!preg_match('~^[A-Z0-9]{1,12}$~D', $ind)) rep_erro(400, 'indicativo', 'Indicativo inválido.');
    $onde[] = 'r.indicativo LIKE ?'; $args[] = $ind . '%';
}
$uf = strtoupper(trim((string)($_GET['uf'] ?? '')));
if ($uf !== '') {
    if (!in_array($uf, REP_UFS, true)) rep_erro(400, 'uf', 'UF inválida.');
    $onde[] = 'r.uf = ?'; $args[] = $uf;
}
$cidade = trim((string)($_GET['cidade'] ?? ''));
if ($cidade !== '') {
    if (mb_strlen($cidade) > 80) rep_erro(400, 'cidade', 'Cidade longa demais.');
    $onde[] = 'r.cidade LIKE ?'; $args[] = '%' . addcslashes($cidade, '%_\\') . '%';
}
$modo = trim((string)($_GET['modo'] ?? ''));
if ($modo !== '') {
    if ($modo === 'FM') $onde[] = "(r.modo IS NULL OR r.modo = '' OR r.modo = 'FM')";
    elseif (in_array($modo, REP_MODOS, true)) { $onde[] = 'r.modo = ?'; $args[] = $modo; }
    else rep_erro(400, 'modo', 'Use modo=' . implode(', ', REP_MODOS) . '.');
}
$sit = (string)($_GET['situacao'] ?? '');
if ($sit !== '') {
    if (!in_array($sit, array('no_ar', 'fora_do_ar', 'desconhecida', 'desativada'), true)) rep_erro(400, 'situacao', 'Situação inválida.');
    $onde[] = 'r.situacao = ?'; $args[] = $sit;
}
$rem = (string)($_GET['removidas'] ?? '');
if ($rem === 'so') $onde[] = 'r.removida = 1';          // só as apagadas (pedido do Alex, 17/12/2026)
// inclusão pendente fica removida até a decisão: com pendentes=1 ela aparece
elseif ($rem !== '1' && ($_GET['pendentes'] ?? '') !== '1') $onde[] = 'r.removida = 0';
// frequência fora do padrão (pedido do Alex, 17/12/2026): categorias marcadas por rep_marcar_fora_padrao() do _lib.php
if (($_GET['fora_padrao'] ?? '') === '1') $onde[] = "r.fora_padrao IN ('fora', 'simplex', 'invertida', 'deslocamento')";
if (($_GET['pendentes'] ?? '') === '1') $onde[] = "EXISTS (SELECT 1 FROM historico h WHERE h.repetidora_id = r.id AND h.situacao = 'pendente')";
$where = $onde ? ' WHERE ' . implode(' AND ', $onde) : '';

$db = rep_db();
rep_marcar_fora_padrao($db); // verifica as que ainda não foram (novas, frequência mudou)
$st = $db->prepare('SELECT COUNT(*) FROM repetidoras r' . $where);
$st->execute($args);
$total = (int)$st->fetchColumn();
$paginas = max(1, (int)ceil($total / ADMIN_POR_PAGINA));
$pagina = min($paginas, max(1, (int)($_GET['pagina'] ?? 1)));
$st = $db->prepare('SELECT r.* FROM repetidoras r' . $where . ' ORDER BY r.uf, r.cidade, r.indicativo, r.tx_estacao, r.id LIMIT '
    . ADMIN_POR_PAGINA . ' OFFSET ' . (($pagina - 1) * ADMIN_POR_PAGINA));
$st->execute($args);
$linhas = $st->fetchAll();
$ids = array_map(static function ($r) { return (int)$r['id']; }, $linhas);
$af = rep_afericoes($ids);
$pend = array();
if ($ids) {
    $ph = implode(',', array_fill(0, count($ids), '?'));
    $sp = $db->prepare("SELECT h.*, (SELECT COUNT(*) FROM confirmacoes c WHERE c.historico_id = h.id AND c.concorda = 1) AS sim,
        (SELECT COUNT(*) FROM confirmacoes c WHERE c.historico_id = h.id AND c.concorda = 0) AS nao
        FROM historico h WHERE h.situacao = 'pendente' AND h.repetidora_id IN ($ph) ORDER BY h.id");
    $sp->execute($ids);
    foreach ($sp->fetchAll() as $h) {
        $pend[(int)$h['repetidora_id']][] = rep_historico_formato($h) + array('sim' => (int)$h['sim'], 'nao' => (int)$h['nao']);
    }
}
$itens = array();
foreach ($linhas as $r) {
    $r['_afericoes'] = $af[(int)$r['id']] ?? array();
    $itens[] = rep_formato($r) + array('pendentes' => $pend[(int)$r['id']] ?? array());
}
rep_resposta(200, array('total' => $total, 'pagina' => $pagina, 'paginas' => $paginas, 'por_pagina' => ADMIN_POR_PAGINA,
    'papel' => $u['papel'], 'itens' => $itens));
