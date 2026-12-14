<?php
/**
 * POST incluir.php (Authorization: Bearer)
 *   {indicativo, rx, tx, lat, lon, cidade, uf, satelite?, potencia?, altura?, altitude?, modo?, tom?, tom_rx?, dcs?, obs?, comentario?}
 *   rx/tx do ponto de vista da estação, como na Anatel: o radioamador ESCUTA em tx e TRANSMITE em rx.
 * → {"historico": {...}, "repetidora": {...}}. A repetidora nova nasce oculta ("removida": true) e aparece para todos
 * quando 2 outros indicativos confirmarem a inclusão ou um moderador/admin aprovar (inclusão de moderador vale na hora).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$u = rep_usuario();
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
$st = $db->prepare('SELECT id FROM repetidoras WHERE indicativo = ? AND tx_estacao = ? AND rx_estacao = ? LIMIT 1');
$st->execute(array($v['indicativo'], $v['tx'], $v['rx']));
if ($st->fetchColumn() !== false) { $db->rollBack(); rep_erro(409, 'existe', 'Esta repetidora já está cadastrada (mesmo indicativo e frequências).'); }
// Código no padrão da carga inicial: INDICATIVO-000, -001...
$st = $db->prepare('SELECT codigo FROM repetidoras WHERE codigo LIKE ? FOR UPDATE');
$st->execute(array($v['indicativo'] . '-%'));
$n = 0;
foreach ($st->fetchAll(PDO::FETCH_COLUMN) as $c) {
    if (preg_match('/-(\d+)$/', (string)$c, $m)) $n = max($n, (int)$m[1] + 1);
}
$codigo = sprintf('%s-%03d', $v['indicativo'], $n);
$cols = array('codigo' => $codigo, 'criado_por' => $u['indicativo'], 'removida' => '1');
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
rep_resposta(200, array('historico' => rep_historico_formato($h), 'repetidora' => rep_formato($r)));
