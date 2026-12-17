<?php
/**
 * POST confirmar.php {historico_id, concorda: true|false} (Authorization: Bearer)
 * → {"historico": {...}, "repetidora": {...}}. Quem sugeriu não confirma a própria sugestão. Só moderador/admin decide:
 * "concorda" aplica, "discorda" rejeita. O voto dos demais radioamadores fica registrado (sim/nao) e ajuda o
 * administrador, mas não aplica nem rejeita (regra do Alex, 17/12/2026: "todo o resto precisa passar pelo crivo
 * dos administradores").
 * Decidida pelo gestor, quem sugeriu recebe um e-mail com o resultado (rep_avisar_autor).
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
if (rep_moderador($u) && $concorda) {
    rep_aplicar($h); $h['situacao'] = 'aplicada';
} elseif (rep_moderador($u)) {
    $db->prepare("UPDATE historico SET situacao = 'rejeitada' WHERE id = ?")->execute(array($hid));
    $h['situacao'] = 'rejeitada';
    // inclusão rejeitada continua oculta (removida = 1), nada a desfazer
}
$r = rep_buscar((int)$h['repetidora_id']);
$db->commit();
if (rep_moderador($u)) rep_avisar_autor($h, $r, $u); // resultado do crivo a quem sugeriu (Alex, 17/12)
rep_resposta(200, array('historico' => rep_historico_formato($h) + array('sim' => (int)$c['sim'], 'nao' => (int)$c['nao']),
    'repetidora' => rep_formato($r)));
