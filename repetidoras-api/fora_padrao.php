<?php
/**
 * POST fora_padrao.php {num, comentario?} (Authorization: Bearer de gestor: moderador ou admin) — aba Administração.
 * O gestor diz que a frequência marcada como "fora do padrão" está certa assim: fora_padrao vira 'descartada'
 * (o motivo fica guardado) e a decisão vai para o historico. Pedido do Alex, 17/12/2026: as repetidoras com
 * frequência fora do padrão ficam para os gestores triarem, apagando, corrigindo ou mantendo.
 * → {"repetidora": {...}}. 403 "gestor"; 409 "sem_marca" se a repetidora não está marcada.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$u = rep_usuario();
if (!rep_moderador($u)) rep_erro(403, 'gestor', 'Disponível só para os gestores da base.');
$in = rep_entrada();
$num = (int)($in['num'] ?? 0);
$comentario = rep_texto_curto($in['comentario'] ?? null, 300);
$db = rep_db();
$db->beginTransaction();
$r = rep_buscar($num, true);
$cat = $r['fora_padrao'] ?? null;
if (!in_array($cat, array('fora', 'simplex', 'invertida', 'deslocamento'), true)) {
    $db->rollBack(); rep_erro(409, 'sem_marca', 'Esta repetidora não está marcada como frequência fora do padrão.');
}
$db->prepare("UPDATE repetidoras SET fora_padrao = 'descartada' WHERE id = ?")->execute(array($num));
$db->prepare("INSERT INTO historico (repetidora_id, indicativo, acao, campo, valor_antigo, valor_novo, situacao, comentario)
    VALUES (?, ?, 'ajuste', 'fora_padrao', ?, 'descartada', 'aplicada', ?)")
   ->execute(array($num, $u['indicativo'], $cat, $comentario ?? 'frequência fora do padrão mantida pelo gestor'));
$r = rep_buscar($num);
$db->commit();
rep_resposta(200, array('repetidora' => rep_formato($r)));
