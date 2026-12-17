<?php
/**
 * GET changelog.php?pagina=1[&origem=app|importacao] → o log público de tudo o que mudou na base (pedido do Alex,
 * 16/12/2026): {"pagina", "paginas", "por_pagina", "total", "itens": [...]}, do mais novo para o mais antigo.
 *
 * Cada item: {quando (ISO Z), origem ("app" | "importacao"), tipo, indicativo, repetidora {num, indicativo, tx, cidade, uf} | null,
 *   resultado, campo, valor_antigo, valor_novo, comentario, estado, fonte, n, itens}
 * - origem "app": verificações "no ar"/"fora do ar" (tipo "verificacao") e inclusões, ajustes, remoções e restaurações
 *   (tipo "inclusao", "ajuste", "remocao", "restauracao", com estado aplicada/rejeitada; as pendentes só entram depois da decisão) feitos pelo app.
 * - origem "importacao": cargas e correções do sistema (histórico sem indicativo: carga inicial, correção pela Anatel,
 *   decisões da triagem, fontes dstar.com.br e LABRE-DF...) e as aferições importadas da LABRE-DF, agrupadas por
 *   fonte e dia: "fonte" é o comentário gravado na carga, "n" quantos registros, "itens" até 30 exemplos.
 *
 * Para não virar cópia da base: só os REP_LOG_MAX eventos mais recentes, REP_LOG_POR_PAGINA por página, e a resposta
 * fica 10 minutos em cache. Nada de e-mail, IP, posição de quem aferiu ou dados da Anatel; contas TEST* e de
 * visitante ficam fora.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');

const REP_LOG_MAX = 500;
const REP_LOG_POR_PAGINA = 50;
const REP_LOG_ITENS_GRUPO = 30;
const REP_LOG_CACHE_S = 600;

$origem = (string)($_GET['origem'] ?? '');
if (!in_array($origem, array('', 'app', 'importacao'), true)) rep_erro(400, 'origem', 'origem deve ser app ou importacao.');
$paginas = (int)ceil(REP_LOG_MAX / REP_LOG_POR_PAGINA);
$pagina = max(1, min($paginas, (int)($_GET['pagina'] ?? 1)));

$cache = pt2vhf_mail_private_dir() . '/repetidoras-changelog-' . ($origem === '' ? 'todos' : $origem) . '.json';
$todos = null;
$guardado = @json_decode((string)@file_get_contents($cache), true);
if (is_array($guardado) && (int)($guardado['_t'] ?? 0) > time() - REP_LOG_CACHE_S && is_array($guardado['itens'] ?? null)) {
    $todos = $guardado['itens'];
}

if ($todos === null) {
    $db = rep_db();
    $data = static function ($v): string { return str_replace(' ', 'T', substr((string)$v, 0, 19)) . 'Z'; };
    $oculto = static function ($c): bool { return $c !== null && preg_match('~^(TEST[0-9]*|VIS-.*)$~iD', (string)$c) === 1; };
    $todos = array();
    $max = REP_LOG_MAX;

    if ($origem !== 'importacao') {
        // Feito pelo app: cada verificação e cada registro do histórico com indicativo.
        $sql = "SELECT * FROM (
                SELECT 'verificacao' AS tipo, v.criado_em AS quando, v.indicativo, v.resultado, NULL AS campo,
                       NULL AS valor_antigo, NULL AS valor_novo, v.comentario, 'aplicada' AS estado, v.repetidora_id, v.id
                FROM verificacoes v WHERE v.comentario IS NULL OR v.comentario <> 'LABRE-DF'
                UNION ALL
                SELECT h.acao, h.criado_em, h.indicativo, NULL, h.campo, h.valor_antigo, h.valor_novo, h.comentario,
                       h.situacao, h.repetidora_id, h.id
                FROM historico h WHERE h.indicativo IS NOT NULL AND h.situacao <> 'pendente'
            ) t WHERE indicativo NOT LIKE 'TEST%' AND indicativo NOT LIKE 'VIS-%'
            ORDER BY quando DESC, id DESC LIMIT $max";
        foreach ($db->query($sql)->fetchAll() as $r) {
            if ($oculto($r['indicativo'])) continue;
            // contato do responsável nunca no log público (itens 35 a 37)
            $todos[] = rep_historico_sem_contato(array('quando' => $data($r['quando']), 'origem' => 'app', 'tipo' => (string)$r['tipo'],
                'indicativo' => (string)$r['indicativo'], '_rid' => (int)$r['repetidora_id'], 'resultado' => $r['resultado'],
                'campo' => $r['campo'], 'valor_antigo' => $r['valor_antigo'], 'valor_novo' => $r['valor_novo'],
                'comentario' => $r['comentario'], 'estado' => (string)$r['estado'], 'fonte' => null, 'n' => 1, 'itens' => array()));
        }
    }

    if ($origem !== 'app') {
        // Importações e correções do sistema, agrupadas por fonte (comentário), ação e dia.
        $grupos = $db->query("SELECT COALESCE(NULLIF(TRIM(comentario), ''), 'importação') AS fonte, acao, DATE(criado_em) AS dia,
                MAX(criado_em) AS quando, COUNT(*) AS n, COUNT(DISTINCT repetidora_id) AS reps
            FROM historico WHERE indicativo IS NULL
            GROUP BY fonte, acao, dia ORDER BY quando DESC LIMIT $max")->fetchAll();
        $exemplos = $db->prepare("SELECT repetidora_id, campo, valor_antigo, valor_novo FROM historico
            WHERE indicativo IS NULL AND COALESCE(NULLIF(TRIM(comentario), ''), 'importação') = ? AND acao = ? AND DATE(criado_em) = ?
            ORDER BY id LIMIT " . REP_LOG_ITENS_GRUPO);
        foreach ($grupos as $g) {
            $itens = array();
            $exemplos->execute(array($g['fonte'], $g['acao'], $g['dia']));
            foreach ($exemplos->fetchAll() as $e) {
                $itens[] = rep_historico_sem_contato(array('_rid' => (int)$e['repetidora_id'], 'campo' => $e['campo'],
                    'valor_antigo' => $e['valor_antigo'], 'valor_novo' => $e['valor_novo']));
            }
            $todos[] = array('quando' => $data($g['quando']), 'origem' => 'importacao', 'tipo' => (string)$g['acao'],
                'indicativo' => null, '_rid' => null, 'resultado' => null, 'campo' => null, 'valor_antigo' => null,
                'valor_novo' => null, 'comentario' => null, 'estado' => 'aplicada', 'fonte' => (string)$g['fonte'],
                'n' => (int)$g['n'], 'repetidoras' => (int)$g['reps'], 'itens' => $itens);
        }
        // Aferições importadas da LABRE-DF (verificacoes com comentario 'LABRE-DF'), por dia, com os aferidores.
        $labre = $db->query("SELECT DATE(criado_em) AS dia, MAX(criado_em) AS quando, COUNT(*) AS n,
                COUNT(DISTINCT repetidora_id) AS reps, SUM(resultado = 'no_ar') AS no_ar
            FROM verificacoes WHERE comentario = 'LABRE-DF' GROUP BY dia ORDER BY quando DESC LIMIT $max")->fetchAll();
        $aferidores = $db->prepare("SELECT indicativo, COUNT(*) AS n FROM verificacoes
            WHERE comentario = 'LABRE-DF' AND DATE(criado_em) = ? GROUP BY indicativo ORDER BY n DESC, indicativo LIMIT 20");
        foreach ($labre as $l) {
            $aferidores->execute(array($l['dia']));
            $quem = array();
            foreach ($aferidores->fetchAll() as $a) if (!$oculto($a['indicativo'])) $quem[] = array('indicativo' => (string)$a['indicativo'], 'n' => (int)$a['n']);
            $todos[] = array('quando' => $data($l['quando']), 'origem' => 'importacao', 'tipo' => 'afericao',
                'indicativo' => null, '_rid' => null, 'resultado' => null, 'campo' => null, 'valor_antigo' => null,
                'valor_novo' => null, 'comentario' => null, 'estado' => 'aplicada', 'fonte' => 'LABRE-DF',
                'n' => (int)$l['n'], 'repetidoras' => (int)$l['reps'], 'no_ar' => (int)$l['no_ar'],
                'aferidores' => $quem, 'itens' => array());
        }
    }

    usort($todos, static function (array $a, array $b): int { return strcmp($b['quando'], $a['quando']); });
    $todos = array_slice($todos, 0, REP_LOG_MAX);

    // Identificação das repetidoras citadas (indicativo, frequência de escuta, cidade/UF), numa consulta só.
    $ids = array();
    foreach ($todos as $t) {
        if ($t['_rid']) $ids[$t['_rid']] = true;
        foreach ($t['itens'] as $i) $ids[$i['_rid']] = true;
    }
    $reps = array();
    if ($ids) {
        $lista = implode(',', array_map('intval', array_keys($ids)));
        foreach ($db->query("SELECT id, indicativo, tx_estacao, cidade, uf FROM repetidoras WHERE id IN ($lista)")->fetchAll() as $r) {
            $reps[(int)$r['id']] = array('num' => (int)$r['id'], 'indicativo' => (string)$r['indicativo'],
                'tx' => (float)$r['tx_estacao'], 'cidade' => (string)$r['cidade'], 'uf' => (string)$r['uf']);
        }
    }
    foreach ($todos as &$t) {
        $t['repetidora'] = $t['_rid'] ? ($reps[$t['_rid']] ?? null) : null;
        unset($t['_rid']);
        foreach ($t['itens'] as &$i) {
            $i['repetidora'] = $reps[$i['_rid']] ?? null;
            unset($i['_rid']);
        }
        unset($i);
    }
    unset($t);
    @file_put_contents($cache, json_encode(array('_t' => time(), 'itens' => $todos)), LOCK_EX);
}

$total = count($todos);
rep_resposta(200, array(
    'pagina' => $pagina, 'paginas' => max(1, (int)ceil($total / REP_LOG_POR_PAGINA)), 'por_pagina' => REP_LOG_POR_PAGINA,
    'total' => $total, 'itens' => array_slice($todos, ($pagina - 1) * REP_LOG_POR_PAGINA, REP_LOG_POR_PAGINA),
));
