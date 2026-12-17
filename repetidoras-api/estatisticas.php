<?php
/**
 * GET estatisticas.php → números agregados da base para a página www.pt2vhf.com/repetidoras (sem as repetidoras em si,
 * para não servir de cópia da base):
 * {"total", "atualizado_em", "por_banda": [{rotulo, n}], "por_modo": [...], "por_uf": [...], "situacao": {...},
 *  "colaboradores": [{indicativo, verificacoes, contribuicoes, total}],
 *  "radioamadores": {total, atualizado_em, por_uf: [...], por_classe: [...], por_uf_classe: [{uf, a, b, c, n}]} | null,
 *  "afericao_por_uf": [{uf, n, no_ar, fora_do_ar, sem, bandas[{banda,n,no_ar,fora_do_ar}], ultima, aferidores,
 *    aferidas[{indicativo, tx, cidade, situacao, quando}]}]}
 * Aferição por estado (pedido do Alex, 16/12/2026, "para termos uma ideia da evolução do trabalho"): situação mais
 * recente de cada repetidora ativa; "sem" = nunca aferida no ar nem fora do ar (situação desconhecida).
 * Radioamadores: indicativos pessoais distintos com licença ativa na tabela anatel_radioamador (dados abertos da
 * Anatel); uma pessoa com várias estações conta uma vez. Só contagens: nome, CPF e Fistel nunca saem do banco.
 * Colaboradores: verificações (pelo app e aferições da LABRE-DF, somadas: pedido do Alex, 15/12/2026) e
 * inclusões/ajustes aplicados, em ordem de total. "aferidas": repetidoras com pelo menos uma verificação; "nunca_aferidas": as demais. Resposta guardada por 10 minutos em ../pt2vhf-private-data/.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');

const REP_ESTAT_CACHE_S = 600;

$cache = pt2vhf_mail_private_dir() . '/repetidoras-estatisticas.json';
$guardado = @json_decode((string)@file_get_contents($cache), true);
if (is_array($guardado) && (int)($guardado['_t'] ?? 0) > time() - REP_ESTAT_CACHE_S) {
    unset($guardado['_t']);
    rep_resposta(200, $guardado);
}

$db = rep_db();
$ativas = 'removida = 0 AND situacao <> \'desativada\'';
$ativasR = 'r.removida = 0 AND r.situacao <> \'desativada\'';
$lista = static function (string $sql) use ($db): array {
    $out = array();
    foreach ($db->query($sql)->fetchAll() as $r) $out[] = array('rotulo' => (string)$r['rotulo'], 'n' => (int)$r['n']);
    return $out;
};

$total = (int)$db->query("SELECT COUNT(*) FROM repetidoras WHERE $ativas")->fetchColumn();
$atualizado = $db->query("SELECT MAX(atualizado_em) FROM repetidoras")->fetchColumn();

// Banda pela frequência que o radioamador escuta (tx_estacao), em MHz.
$porBanda = $lista("SELECT CASE
        WHEN tx_estacao BETWEEN 28 AND 29.7 THEN '10 m'
        WHEN tx_estacao BETWEEN 50 AND 54 THEN '6 m'
        WHEN tx_estacao BETWEEN 144 AND 148 THEN '2 m'
        WHEN tx_estacao BETWEEN 220 AND 225 THEN '1,25 m'
        WHEN tx_estacao BETWEEN 420 AND 450 THEN '70 cm'
        WHEN tx_estacao BETWEEN 1240 AND 1300 THEN '23 cm'
        ELSE 'Outras' END AS rotulo, COUNT(*) AS n
    FROM repetidoras WHERE $ativas GROUP BY rotulo ORDER BY n DESC");
$porModo = $lista("SELECT COALESCE(NULLIF(TRIM(modo), ''), 'Não informado') AS rotulo, COUNT(*) AS n
    FROM repetidoras WHERE $ativas GROUP BY rotulo ORDER BY n DESC");
$porUf = $lista("SELECT uf AS rotulo, COUNT(*) AS n FROM repetidoras WHERE $ativas AND uf <> '' GROUP BY uf ORDER BY n DESC, uf");

$aferidas = (int)$db->query("SELECT COUNT(*) FROM repetidoras r WHERE $ativas
    AND EXISTS (SELECT 1 FROM verificacoes v WHERE v.repetidora_id = r.id)")->fetchColumn();
$situacao = array('no_ar' => 0, 'fora_do_ar' => 0, 'desconhecida' => 0);
foreach ($db->query("SELECT situacao, COUNT(*) AS n FROM repetidoras WHERE $ativas GROUP BY situacao")->fetchAll() as $r) {
    $situacao[(string)$r['situacao']] = (int)$r['n'];
}

$afericaoUf = array();
foreach ($db->query("SELECT uf, COUNT(*) AS n, SUM(situacao = 'no_ar') AS no_ar, SUM(situacao = 'fora_do_ar') AS fora,
        SUM(situacao = 'desconhecida') AS sem FROM repetidoras WHERE $ativas AND uf <> '' GROUP BY uf ORDER BY n DESC, uf")->fetchAll() as $r) {
    $afericaoUf[] = array('uf' => (string)$r['uf'], 'n' => (int)$r['n'], 'no_ar' => (int)$r['no_ar'],
        'fora_do_ar' => (int)$r['fora'], 'sem' => (int)$r['sem'], 'bandas' => array(), 'ultima' => null, 'aferidores' => 0,
        'aferidas' => array());
}
// Detalhes para a dica do gráfico (Alex, 16/12/2026: "mouse em cima das barras, mostra mais informações com detalhes"):
// bandas por estado, última aferição, quantos aferidores e as repetidoras aferidas (no ar ou desligadas).
$idxUf = array();
foreach ($afericaoUf as $i => $u) $idxUf[$u['uf']] = $i;
$bandaSql = "CASE WHEN tx_estacao BETWEEN 28 AND 29.7 THEN '10 m' WHEN tx_estacao BETWEEN 50 AND 54 THEN '6 m'
    WHEN tx_estacao BETWEEN 144 AND 148 THEN '2 m' WHEN tx_estacao BETWEEN 220 AND 225 THEN '1,25 m'
    WHEN tx_estacao BETWEEN 420 AND 450 THEN '70 cm' WHEN tx_estacao BETWEEN 1240 AND 1300 THEN '23 cm' ELSE 'Outras' END";
foreach ($db->query("SELECT uf, $bandaSql AS banda, COUNT(*) AS n, SUM(situacao = 'no_ar') AS no_ar,
        SUM(situacao = 'fora_do_ar') AS fora FROM repetidoras WHERE $ativas AND uf <> '' GROUP BY uf, banda ORDER BY uf, n DESC")->fetchAll() as $r) {
    if (!isset($idxUf[$r['uf']])) continue;
    $afericaoUf[$idxUf[$r['uf']]]['bandas'][] = array('banda' => (string)$r['banda'], 'n' => (int)$r['n'],
        'no_ar' => (int)$r['no_ar'], 'fora_do_ar' => (int)$r['fora']);
}
foreach ($db->query("SELECT r.uf, MAX(v.criado_em) AS ultima, COUNT(DISTINCT v.indicativo) AS pessoas FROM verificacoes v
        JOIN repetidoras r ON r.id = v.repetidora_id WHERE $ativasR AND r.uf <> '' GROUP BY r.uf")->fetchAll() as $r) {
    if (!isset($idxUf[$r['uf']])) continue;
    $afericaoUf[$idxUf[$r['uf']]]['ultima'] = $r['ultima'] ? str_replace(' ', 'T', substr((string)$r['ultima'], 0, 19)) . 'Z' : null;
    $afericaoUf[$idxUf[$r['uf']]]['aferidores'] = (int)$r['pessoas'];
}
foreach ($db->query("SELECT r.uf, r.indicativo, r.tx_estacao, r.cidade, r.situacao,
        (SELECT MAX(v.criado_em) FROM verificacoes v WHERE v.repetidora_id = r.id) AS quando
        FROM repetidoras r WHERE $ativasR AND r.uf <> '' AND r.situacao IN ('no_ar', 'fora_do_ar')
        ORDER BY r.uf, quando DESC, r.indicativo")->fetchAll() as $r) {
    if (!isset($idxUf[$r['uf']])) continue;
    $afericaoUf[$idxUf[$r['uf']]]['aferidas'][] = array('indicativo' => (string)$r['indicativo'],
        'tx' => rtrim(rtrim(number_format((float)$r['tx_estacao'], 4, '.', ''), '0'), '.'), 'cidade' => (string)$r['cidade'],
        'situacao' => (string)$r['situacao'], 'quando' => $r['quando'] ? str_replace(' ', 'T', substr((string)$r['quando'], 0, 19)) . 'Z' : null);
}

// Colaboradores: soma das três fontes por indicativo.
$colab = rep_colaboradores($db);

// Radioamadores ativos (pedido do Alex, 15/12/2026): por indicativo, não por estação; sem repetidoras e sem clubes
// (indicativo de pessoa: prefixo brasileiro + algarismo + 1 a 3 letras). Classe = a melhor (A < B < C) do indicativo.
$radioamadores = null;
try {
    $base = "SELECT indicativo,
            MAX(COALESCE(NULLIF(TRIM(uf_entidade), ''), NULLIF(TRIM(uf_estacao), ''))) AS uf,
            MIN(CASE WHEN UPPER(RIGHT(TRIM(coer), 1)) IN ('A', 'B', 'C') THEN UPPER(RIGHT(TRIM(coer), 1)) END) AS classe
        FROM anatel_radioamador
        WHERE (status_validade = 'Ativa' OR (status_validade IS NULL AND validade >= CURDATE()))
          AND COALESCE(tipo_estacao, '') NOT LIKE '%epetidor%'
          AND indicativo REGEXP '^(P[P-Y]|Z[V-Z])[0-9][A-Z]{1,3}$'
        GROUP BY indicativo";
    $raTotal = (int)$db->query("SELECT COUNT(*) FROM ($base) t")->fetchColumn();
    if ($raTotal > 0) {
        $raUf = $lista("SELECT uf AS rotulo, COUNT(*) AS n FROM ($base) t WHERE uf IS NOT NULL AND uf REGEXP '^[A-Z]{2}$'
            GROUP BY uf ORDER BY n DESC, uf");
        $raClasse = $lista("SELECT CASE WHEN classe IS NULL THEN 'Não informada' ELSE CONCAT('Classe ', classe) END AS rotulo,
            COUNT(*) AS n FROM ($base) t GROUP BY rotulo ORDER BY rotulo");
        // Estado × classe (backlog 15/12/2026): quantos de cada classe por UF, UFs em ordem de total.
        $raUfClasse = array();
        foreach ($db->query("SELECT uf, SUM(classe = 'A') AS a, SUM(classe = 'B') AS b, SUM(classe = 'C') AS c, COUNT(*) AS n
            FROM ($base) t WHERE uf IS NOT NULL AND uf REGEXP '^[A-Z]{2}$' GROUP BY uf ORDER BY n DESC, uf")->fetchAll() as $r) {
            $raUfClasse[] = array('uf' => (string)$r['uf'], 'a' => (int)$r['a'], 'b' => (int)$r['b'], 'c' => (int)$r['c'], 'n' => (int)$r['n']);
        }
        $raData = $db->query("SELECT MAX(atualizado_em) FROM anatel_radioamador")->fetchColumn();
        $radioamadores = array('total' => $raTotal, 'atualizado_em' => $raData ? (string)$raData : null,
            'por_uf' => $raUf, 'por_classe' => $raClasse, 'por_uf_classe' => $raUfClasse);
    }
} catch (Throwable $e) {
    $radioamadores = null; // tabela ainda não carregada neste servidor
}

$saida = array(
    'total' => $total, 'aferidas' => $aferidas, 'nunca_aferidas' => $total - $aferidas,
    'atualizado_em' => $atualizado === null || $atualizado === false ? null : str_replace(' ', 'T', substr((string)$atualizado, 0, 19)) . 'Z',
    'por_banda' => $porBanda, 'por_modo' => $porModo, 'por_uf' => $porUf, 'situacao' => $situacao,
    'colaboradores' => array_slice($colab, 0, REP_ESTAT_COLABORADORES),
    'radioamadores' => $radioamadores,
    'afericao_por_uf' => $afericaoUf,
);
@file_put_contents($cache, json_encode($saida + array('_t' => time())), LOCK_EX);
rep_resposta(200, $saida);
