<?php
/**
 * POST confirmar.php {historico_id, concorda: true|false} (Authorization: Bearer)
 * → {"historico": {...}, "repetidora": {...}}. Quem sugeriu não confirma a própria sugestão. Com 2 "concorda" de outros
 * indicativos a mudança é aplicada; com 2 "discorda", rejeitada. Moderador/admin decide sozinho.
 * Quem incluiu a repetidora pelo app (criado_por) não confirma nada dela: 403 "autor" (contraprova).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$u = rep_usuario();
rep_somente_leitura($u);
$in = rep_entrada();
$hid = (int)($in['historico_id'] ?? 0);
if (!array_key_exists('concorda', $in)) rep_erro(400, 'concorda', 'Informe concorda: true ou false.');
$concorda = rep_valor('satelite', $in['concorda']) === '1';
$db = rep_db();
$db->beginTransaction();
$st = $db->prepare('SELECT * FROM historico WHERE id = ? FOR UPDATE');
$st->execute(array($hid));
$h = $st->fetch();
if (!$h) { $db->rollBack(); rep_erro(404, 'historico', 'Sugestão não encontrada.'); }
if ($h['situacao'] !== 'pendente') { $db->rollBack(); rep_erro(409, 'decidida', 'Esta sugestão já foi ' . ($h['situacao'] === 'aplicada' ? 'aplicada.' : 'rejeitada.')); }
if (rep_autor(rep_buscar((int)$h['repetidora_id']), $u)) { $db->rollBack(); rep_erro(403, 'autor', REP_MSG_AUTOR); }
if ($h['indicativo'] === $u['indicativo']) { $db->rollBack(); rep_erro(403, 'propria', 'Você não pode confirmar a sua própria sugestão.'); }
$db->prepare('INSERT INTO confirmacoes (historico_id, indicativo, concorda) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE concorda = VALUES(concorda), criado_em = NOW()')
   ->execute(array($hid, $u['indicativo'], $concorda ? 1 : 0));
$st = $db->prepare('SELECT SUM(concorda = 1) AS sim, SUM(concorda = 0) AS nao FROM confirmacoes WHERE historico_id = ?');
$st->execute(array($hid));
$c = $st->fetch();
if (rep_moderador($u) ? $concorda : (int)$c['sim'] >= REP_CONFIRMACOES_PARA_APLICAR) {
    rep_aplicar($h); $h['situacao'] = 'aplicada';
} elseif (rep_moderador($u) || (int)$c['nao'] >= REP_CONFIRMACOES_PARA_APLICAR) {
    $db->prepare("UPDATE historico SET situacao = 'rejeitada' WHERE id = ?")->execute(array($hid));
    $h['situacao'] = 'rejeitada';
    // inclusão rejeitada continua oculta (removida = 1), nada a desfazer
}
$r = rep_buscar((int)$h['repetidora_id']);
$db->commit();
rep_resposta(200, array('historico' => rep_historico_formato($h) + array('sim' => (int)$c['sim'], 'nao' => (int)$c['nao']),
    'repetidora' => rep_formato($r)));
