<?php
/**
 * POST verificar.php {num, resultado: "no_ar"|"fora_do_ar", tom_usado?, comentario?, lat?, lon?} (Authorization: Bearer)
 * → {"ok": true, "repetidora": {...}}. Vale na hora: grava em verificacoes e atualiza a situação da repetidora
 * ("no_ar" também atualiza verificada_em/verificada_por). Um relato por repetidora e indicativo a cada 10 minutos.
 * Quem incluiu a repetidora pelo app (criado_por) não a afere: 403 "autor" (contraprova, regra do Alex de 16/12/2026).
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('POST');
$u = rep_usuario();
rep_somente_leitura($u);
$in = rep_entrada();
$num = (int)($in['num'] ?? 0);
$res = (string)($in['resultado'] ?? '');
if (!in_array($res, array('no_ar', 'fora_do_ar'), true)) rep_erro(400, 'resultado', 'Use resultado "no_ar" ou "fora_do_ar".');
$tom = isset($in['tom_usado']) && $in['tom_usado'] !== '' && $in['tom_usado'] !== null ? rep_valor('tom', $in['tom_usado']) : null;
$lat = isset($in['lat']) && $in['lat'] !== null && $in['lat'] !== '' ? rep_valor('lat', $in['lat']) : null;
$lon = isset($in['lon']) && $in['lon'] !== null && $in['lon'] !== '' ? rep_valor('lon', $in['lon']) : null;
$db = rep_db();
$db->beginTransaction();
$r = rep_buscar($num, true);
if ((int)$r['removida'] === 1) { $db->rollBack(); rep_erro(404, 'repetidora', 'Repetidora removida.'); }
if (rep_autor($r, $u)) { $db->rollBack(); rep_erro(403, 'autor', REP_MSG_AUTOR); }
$st = $db->prepare('SELECT COUNT(*) FROM verificacoes WHERE repetidora_id = ? AND indicativo = ? AND criado_em > NOW() - INTERVAL 10 MINUTE');
$st->execute(array($num, $u['indicativo']));
if ((int)$st->fetchColumn() > 0) { $db->rollBack(); rep_erro(429, 'limite', 'Você já relatou esta repetidora há pouco.'); }
$db->prepare('INSERT INTO verificacoes (repetidora_id, indicativo, resultado, tom_usado, comentario, lat, lon) VALUES (?, ?, ?, ?, ?, ?, ?)')
   ->execute(array($num, $u['indicativo'], $res, $tom, rep_texto_curto($in['comentario'] ?? null, 300), $lat, $lon));
if ($res === 'no_ar') {
    $db->prepare("UPDATE repetidoras SET situacao = 'no_ar', verificada_em = NOW(), verificada_por = ?, atualizado_em = NOW(3) WHERE id = ?")->execute(array($u['indicativo'], $num));
} else {
    $db->prepare("UPDATE repetidoras SET situacao = 'fora_do_ar' WHERE id = ? AND situacao <> 'desativada'")->execute(array($num));
}
// toda aferição muda "afericoes" na lista: o atualizado_em avança para chegar no incremental do app
$db->prepare('UPDATE repetidoras SET atualizado_em = NOW(3) WHERE id = ?')->execute(array($num));
$r = rep_buscar($num);
$db->commit();
rep_avisar_afericao($r, $u, $res, $tom, rep_texto_curto($in['comentario'] ?? null, 300)); // agradecimento com a ficha (Alex, 18/12)
rep_resposta(200, array('ok' => true, 'repetidora' => rep_formato($r)));
