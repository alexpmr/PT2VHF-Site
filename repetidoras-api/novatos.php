<?php
/**
 * GET novatos.php (User-Agent PT2VHF-Repetidoras/<versão>, Authorization: Bearer; visitante também lê)
 * → {"mes": "2026-12", "rodada": "2026-12-25" | null, "total": 2, "indicativos": ["PU2AAA", "PU5BBB"], "fonte": "Anatel"}
 *
 * Boas-vindas do app aos novos radioamadores do mês (item 63 do BACKLOG do alexpmr/repetidoras, pedido do Alex de
 * 29/12/2026): indicativos pessoais que apareceram nos dados abertos da Anatel nas cargas do mês corrente (horário de
 * Brasília). A lista acumula a cada carga (tabela radioamadores_eventos) e recomeça na virada do mês; "rodada" é a
 * data da última carga com novatos, para o app avisar uma vez por rodada.
 *
 * Fica de fora quem só trocou de indicativo ou ganhou mais um: mesmo titular com outro indicativo na Anatel, ou com
 * baixa no mesmo mês; e indicativo de pessoa jurídica. O nome do titular só é usado aqui dentro para essa conferência:
 * a resposta traz só o indicativo (nome, cidade e classe continuam só no log_admin.php). Cache de 10 minutos.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';

const REP_NOVATOS_CACHE_S = 600;

rep_metodo('GET');
if (strncmp((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 'PT2VHF-Repetidoras/', 19) !== 0) {
    rep_erro(403, 'app', 'Disponível só no app PT2VHF Repetidoras (www.pt2vhf.com/repetidoras).');
}
rep_usuario();
$mes = (new DateTime('now', new DateTimeZone('America/Sao_Paulo')))->format('Y-m');

$cache = pt2vhf_mail_private_dir() . '/repetidoras-novatos.json';
$guardado = @json_decode((string)@file_get_contents($cache), true);
if (is_array($guardado) && ($guardado['mes'] ?? '') === $mes && (int)($guardado['_t'] ?? 0) > time() - REP_NOVATOS_CACHE_S) {
    unset($guardado['_t']);
    rep_resposta(200, $guardado);
}

$db = rep_db();
$inicio = $mes . '-01';
try {
    $st = $db->prepare('SELECT tipo, indicativo, nome, carga FROM radioamadores_eventos
        WHERE carga >= ? AND carga < ? + INTERVAL 1 MONTH ORDER BY carga');
    $st->execute(array($inicio, $inicio));
    $eventos = $st->fetchAll();
} catch (PDOException $e) {
    $eventos = array(); // a tabela nasce na primeira carga da Anatel
}
$nome = static function ($v): string { return mb_strtoupper(trim((string)$v), 'UTF-8'); };
$novos = array();   // indicativo => data da carga em que apareceu
$baixas = array();  // nome do titular de quem saiu no mês
foreach ($eventos as $e) {
    if ($e['tipo'] === 'novo') $novos[(string)$e['indicativo']] = (string)$e['carga'];
    elseif ($nome($e['nome']) !== '') $baixas[$nome($e['nome'])] = true;
}

// Titular de cada indicativo novo que continua na Anatel.
$titulares = array(); // indicativo => [nome, cpf mascarado]
foreach (array_chunk(array_map('strval', array_keys($novos)), 500) as $lote) {
    $st = $db->prepare("SELECT indicativo, nome_entidade, cpf_cnpj_mascarado FROM anatel_radioamador
        WHERE COALESCE(tipo_identificacao, '') <> 'CNPJ' AND indicativo IN (" . implode(',', array_fill(0, count($lote), '?')) . ')');
    $st->execute($lote);
    foreach ($st->fetchAll() as $r) $titulares[(string)$r['indicativo']] = array((string)$r['nome_entidade'], trim((string)$r['cpf_cnpj_mascarado']));
}
// Os mesmos titulares com outro indicativo que não é novo do mês: já eram radioamadores.
$antigos = array();
$nomes = array_values(array_unique(array_filter(array_column($titulares, 0), 'strlen')));
foreach (array_chunk($nomes, 500) as $lote) {
    $st = $db->prepare("SELECT DISTINCT indicativo, nome_entidade, cpf_cnpj_mascarado FROM anatel_radioamador
        WHERE COALESCE(tipo_estacao, '') NOT LIKE '%epetidor%' AND nome_entidade IN (" . implode(',', array_fill(0, count($lote), '?')) . ')');
    $st->execute($lote);
    foreach ($st->fetchAll() as $r) {
        if (!isset($novos[(string)$r['indicativo']])) $antigos[$nome($r['nome_entidade']) . '|' . trim((string)$r['cpf_cnpj_mascarado'])] = true;
    }
}

$lista = array();
$rodada = null;
foreach ($titulares as $call => $t) {
    $n = $nome($t[0]);
    if (isset($baixas[$n]) || isset($antigos[$n . '|' . $t[1]])) continue;
    $lista[] = (string)$call;
    if ($rodada === null || $novos[$call] > $rodada) $rodada = $novos[$call];
}
sort($lista, SORT_STRING);
$saida = array('mes' => $mes, 'rodada' => $rodada, 'total' => count($lista), 'indicativos' => $lista, 'fonte' => 'Anatel');
@file_put_contents($cache, json_encode(array('_t' => time()) + $saida), LOCK_EX);
rep_resposta(200, $saida);
