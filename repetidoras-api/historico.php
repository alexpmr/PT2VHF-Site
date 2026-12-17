<?php
/**
 * GET historico.php?num=123 (User-Agent do app + Bearer) → {"historico": [{tipo, criado_em, indicativo, resultado, tom_usado,
 * historico_id, campo, valor_antigo, valor_novo, comentario, estado}]}
 * O changelog da repetidora, do mais novo para o mais antigo (até 50): verificações "no ar"/"fora do ar" (tipo
 * "verificacao"; aferições da LABRE-DF vêm com comentario "LABRE-DF" e o indicativo do aferidor) e o histórico de
 * inclusão, ajustes ("sugestao"), remoção e restauração. A carga inicial do sistema (sem indicativo) não aparece.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');
if (strncmp((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 'PT2VHF-Repetidoras/', 19) !== 0) {
    rep_erro(403, 'app', 'O histórico é servido só pelo app PT2VHF Repetidoras (www.pt2vhf.com/repetidoras).');
}
$u = rep_usuario();
$num = (int)($_GET['num'] ?? 0);
if ($num <= 0) rep_erro(400, 'num', 'Informe num=<número da repetidora>.');
rep_buscar($num); // 404 se não existir

const REP_HISTORICO_MAX = 50;
$db = rep_db();
$itens = array();
$data = static function ($v): string { return str_replace(' ', 'T', (string)$v) . 'Z'; };

$st = $db->prepare('SELECT * FROM verificacoes WHERE repetidora_id = ? ORDER BY criado_em DESC, id DESC LIMIT ' . REP_HISTORICO_MAX);
$st->execute(array($num));
foreach ($st->fetchAll() as $v) {
    $itens[] = array('tipo' => 'verificacao', 'criado_em' => $data($v['criado_em']), 'indicativo' => $v['indicativo'],
        'resultado' => $v['resultado'], 'tom_usado' => $v['tom_usado'] === null ? null : (float)$v['tom_usado'],
        'historico_id' => null, 'campo' => null, 'valor_antigo' => null, 'valor_novo' => null,
        'comentario' => $v['comentario'], 'estado' => 'aplicada', '_id' => (int)$v['id']);
}
$tipos = array('inclusao' => 'inclusao', 'ajuste' => 'sugestao', 'remocao' => 'remocao', 'restauracao' => 'restauracao');
$st = $db->prepare('SELECT * FROM historico WHERE repetidora_id = ? AND indicativo IS NOT NULL ORDER BY criado_em DESC, id DESC LIMIT ' . REP_HISTORICO_MAX);
$st->execute(array($num));
foreach ($st->fetchAll() as $h) {
    if (!rep_pendente_visivel($h, $u)) continue; // pendente: só gestores e o autor
    $itens[] = array('tipo' => $tipos[$h['acao']] ?? (string)$h['acao'], 'criado_em' => $data($h['criado_em']), 'indicativo' => $h['indicativo'],
        'resultado' => null, 'tom_usado' => null, 'historico_id' => (int)$h['id'], 'campo' => $h['campo'],
        'valor_antigo' => $h['valor_antigo'], 'valor_novo' => $h['valor_novo'], 'comentario' => $h['comentario'],
        'estado' => $h['situacao'], '_id' => (int)$h['id']);
}
usort($itens, static function (array $a, array $b): int {
    return strcmp($b['criado_em'], $a['criado_em']) ?: $b['_id'] <=> $a['_id'];
});
$itens = array_map(static function (array $i): array { unset($i['_id']); return $i; }, array_slice($itens, 0, REP_HISTORICO_MAX));
rep_resposta(200, array('historico' => $itens));
