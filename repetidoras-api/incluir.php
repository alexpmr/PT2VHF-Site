<?php
/**
 * POST incluir.php (Authorization: Bearer)
 *   {indicativo, rx, tx, lat, lon, cidade, uf, satelite?, potencia?, altura?, altitude?, modo?, tom?, tom_rx?, dcs?, obs?,
 *    tipo?, rpt1?, rpt2?, responsavel?, contato?, contato_obs?, comentario?}
 *   rx/tx do ponto de vista da estação, como na Anatel: o radioamador ESCUTA em tx e TRANSMITE em rx.
 * → {"historico": {...}, "repetidora": {...}}. A repetidora nova nasce oculta ("removida": true) e aparece para todos
 * quando 2 outros indicativos confirmarem a inclusão ou um moderador/admin aprovar (inclusão de moderador vale na hora).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$u = rep_usuario();
rep_somente_leitura($u);
$in = rep_entrada();
$v = array();
foreach (REP_CAMPOS as $campo => $def) {
    if (array_key_exists($campo, $in)) $v[$campo] = rep_valor($campo, $in[$campo]);
}
foreach (array('indicativo', 'rx', 'tx', 'lat', 'lon', 'uf') as $obrig) {
    if (!isset($v[$obrig])) rep_erro(400, 'valor', "Falta o campo $obrig.");
}
$v['cidade'] = $v['cidade'] ?? '';
$v['satelite'] = $v['satelite'] ?? '0';
$db = rep_db();
$db->beginTransaction();
$st = $db->prepare('SELECT id FROM repetidoras WHERE indicativo = ? AND tx_estacao = ? AND rx_estacao = ? AND uf = ? AND cidade = ? LIMIT 1');
$st->execute(array($v['indicativo'], $v['tx'], $v['rx'], $v['uf'], $v['cidade']));
if ($st->fetchColumn() !== false) { $db->rollBack(); rep_erro(409, 'existe', 'Esta repetidora já está cadastrada (mesmo indicativo, frequências, UF e cidade).'); }
$cols = array('criado_por' => $u['indicativo'], 'removida' => '1');
foreach ($v as $campo => $valor) $cols[REP_CAMPOS[$campo][0]] = $valor;
$db->prepare('INSERT INTO repetidoras (`' . implode('`, `', array_keys($cols)) . '`) VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')')
   ->execute(array_values($cols));
$num = (int)$db->lastInsertId();
$db->prepare("INSERT INTO historico (repetidora_id, indicativo, acao, valor_novo, situacao, comentario) VALUES (?, ?, 'inclusao', ?, 'pendente', ?)")
   ->execute(array($num, $u['indicativo'], json_encode($v, JSON_UNESCAPED_UNICODE), rep_texto_curto($in['comentario'] ?? null, 300)));
$st = $db->prepare('SELECT * FROM historico WHERE id = ?');
$st->execute(array((int)$db->lastInsertId()));
$h = $st->fetch();
if (rep_moderador($u)) { rep_aplicar($h); $h['situacao'] = 'aplicada'; }
$r = rep_buscar($num);
$db->commit();
if ($h['situacao'] === 'pendente') {
    rep_avisar_gestores($h, $r);
    rep_avisar_recebida($h, $r); // "recebemos sua sugestão" ao autor (Alex, 18/12)
}
rep_resposta(200, array('historico' => rep_historico_formato($h), 'repetidora' => rep_formato($r)));
