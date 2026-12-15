<?php
/**
 * GET callbook.php?indicativo=PT2ABC (Authorization: Bearer, User-Agent PT2VHF-Repetidoras/<versão>)
 * → {"indicativo","nome","cidade","uf","classe","situacao","validade","estacoes":[...],"fonte":"Anatel","atualizado_em"}
 *
 * Consulta de radioamador por indicativo exato nos dados abertos da Anatel (item 21 do backlog, decisão do Alex de
 * 15/12/2026: os dados já são públicos no site da Anatel, então mostra "Fonte: Anatel" e não há pedido de retirada).
 * Nunca devolve CPF/CNPJ nem Fistel. Só para quem entrou como radioamador: visitante recebe 403 "radioamador".
 * Limite: REP_CONSULTAS_DIA consultas por conta em 24 h (429 "limite"). Inexistente: 404 "nao_encontrado".
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';

const REP_CONSULTAS_DIA = 100;

rep_metodo('GET');
if (strncmp((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 'PT2VHF-Repetidoras/', 19) !== 0) {
    rep_erro(403, 'app', 'A consulta de indicativos é feita só pelo app PT2VHF Repetidoras (www.pt2vhf.com/repetidoras).');
}
$u = rep_usuario();
if ((string)($u['papel'] ?? '') === 'visitante') {
    rep_erro(403, 'radioamador', 'A consulta de indicativos é só para radioamadores. Entre com o seu indicativo.');
}
$call = rep_indicativo($_GET['indicativo'] ?? '');
if ($call === null) rep_erro(400, 'indicativo', 'Informe um indicativo válido, como PT2ABC.');
$db = rep_db();
$st = $db->prepare('SELECT COUNT(*) FROM consultas_indicativo WHERE conta = ? AND criado_em > NOW() - INTERVAL 1 DAY');
$st->execute(array($u['indicativo']));
if ((int)$st->fetchColumn() >= REP_CONSULTAS_DIA) {
    rep_erro(429, 'limite', 'Limite de consultas de indicativo atingido. Tente de novo amanhã.');
}
$db->prepare('INSERT INTO consultas_indicativo (conta, consultado) VALUES (?, ?)')->execute(array($u['indicativo'], $call));
$st = $db->prepare("SELECT nome_entidade, coer, tipo_estacao, municipio_estacao, uf_estacao, uf_entidade, validade,
    status_validade, atualizado_em FROM anatel_radioamador WHERE indicativo = ?
    ORDER BY FIELD(tipo_estacao, 'Terrena', 'Móvel', 'Repetidora', 'Fixa') DESC, status_validade = 'Ativa' DESC, validade DESC");
$st->execute(array($call));
$linhas = $st->fetchAll();
if (!$linhas) rep_erro(404, 'nao_encontrado', 'Indicativo não encontrado nos dados abertos da Anatel.');
$lugar = static function ($v) { $v = trim((string)$v); return $v === '' || $v === 'N/A' || $v === 'N/I' ? null : $v; };
$p = $linhas[0];
$estacoes = array();
foreach ($linhas as $l) {
    $estacoes[] = array('tipo' => $lugar($l['tipo_estacao']), 'cidade' => $lugar($l['municipio_estacao']),
        'uf' => $lugar($l['uf_estacao']), 'situacao' => $l['status_validade'], 'validade' => $l['validade']);
}
rep_resposta(200, array(
    'indicativo' => $call,
    'nome' => $p['nome_entidade'],
    'cidade' => $lugar($p['municipio_estacao']),
    'uf' => $lugar($p['uf_estacao']) ?? $lugar($p['uf_entidade']),
    'classe' => $p['coer'],
    'situacao' => $p['status_validade'],
    'validade' => $p['validade'],
    'estacoes' => $estacoes,
    'fonte' => 'Anatel',
    'atualizado_em' => $p['atualizado_em'],
));
