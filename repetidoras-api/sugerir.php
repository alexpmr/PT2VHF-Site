<?php
/**
 * POST sugerir.php (Authorization: Bearer)
 *   {num, campo, valor, comentario?}  ajuste de um campo (campos em REP_CAMPOS: tom, tom_rx, modo, dcs, obs, rx, tx, lat,
 *                                     lon, cidade, uf, potencia, altura, altitude, satelite, indicativo)
 *   {num, remover: true, comentario?} pedido de remoção (repetidora que não existe mais)
 * → {"historico": {...}, "repetidora": {...}}. Subtom (tom, tom_rx) vale na hora para qualquer radioamador; o resto fica
 * "pendente" até um moderador/admin aceitar ou rejeitar (confirmar.php). Sugestão de moderador/admin já vale na hora.
 * Regra do Alex, 17/12/2026.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$u = rep_usuario();
rep_somente_leitura($u);
$in = rep_entrada();
$num = (int)($in['num'] ?? 0);
$remover = !empty($in['remover']) && $in['remover'] !== 'false';
$comentario = rep_texto_curto($in['comentario'] ?? null, 300);
$db = rep_db();
$db->beginTransaction();
$r = rep_buscar($num, true);
if ($remover) {
    if ((int)$r['removida'] === 1) { $db->rollBack(); rep_erro(409, 'removida', 'A repetidora já está removida.'); }
    $acao = 'remocao'; $campo = null; $antigo = null; $novo = null;
} else {
    $campo = (string)($in['campo'] ?? '');
    $novo = rep_valor($campo, $in['valor'] ?? null);
    $antigo = $r[REP_CAMPOS[$campo][0]];
    $antigo = $antigo === null ? null : (string)$antigo;
    if ($antigo !== null && $novo !== null && is_numeric($antigo) && is_numeric($novo) ? (float)$antigo === (float)$novo : $antigo === $novo) {
        $db->rollBack(); rep_erro(409, 'igual', 'O valor sugerido já é o atual.');
    }
    $acao = 'ajuste';
}
$st = $db->prepare("SELECT COUNT(*) FROM historico WHERE repetidora_id = ? AND situacao = 'pendente' AND acao = ? AND (campo <=> ?) AND (valor_novo <=> ?)");
$st->execute(array($num, $acao, $campo, $novo));
if ((int)$st->fetchColumn() > 0) { $db->rollBack(); rep_erro(409, 'pendente', 'Já existe esta mesma sugestão aguardando confirmação: confirme-a em vez de repetir.'); }
$db->prepare("INSERT INTO historico (repetidora_id, indicativo, acao, campo, valor_antigo, valor_novo, situacao, comentario) VALUES (?, ?, ?, ?, ?, ?, 'pendente', ?)")
   ->execute(array($num, $u['indicativo'], $acao, $campo, $antigo, $novo, $comentario));
$hid = (int)$db->lastInsertId();
$st = $db->prepare('SELECT * FROM historico WHERE id = ?');
$st->execute(array($hid));
$h = $st->fetch();
if (rep_moderador($u) || ($acao === 'ajuste' && in_array($campo, REP_CAMPOS_NA_HORA, true))) { rep_aplicar($h); $h['situacao'] = 'aplicada'; }
$r = rep_buscar($num);
$db->commit();
if ($h['situacao'] === 'pendente') rep_avisar_gestores($h, $r);
rep_avisar_recebida($h, $r); // "recebemos sua sugestão" ao autor, pendente ou já aplicada (Alex, 18/12)
rep_resposta(200, array('historico' => rep_historico_formato($h), 'repetidora' => rep_formato($r)));
