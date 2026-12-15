<?php
/**
 * GET estatisticas.php → números agregados da base para a página www.pt2vhf.com/repetidoras (sem as repetidoras em si,
 * para não servir de cópia da base):
 * {"total", "atualizado_em", "por_banda": [{rotulo, n}], "por_modo": [...], "por_uf": [...], "situacao": {...},
 *  "colaboradores": [{indicativo, afericoes, verificacoes, contribuicoes, total}]}
 * Colaboradores: aferições da LABRE-DF (verificacoes com comentario 'LABRE-DF'), verificações pelo app e
 * inclusões/ajustes aplicados. "aferidas": repetidoras com pelo menos uma verificação; "nunca_aferidas": as demais. Resposta guardada por 10 minutos em ../pt2vhf-private-data/.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';
rep_metodo('GET');

const REP_ESTAT_CACHE_S = 600;
const REP_ESTAT_COLABORADORES = 20;

$cache = pt2vhf_mail_private_dir() . '/repetidoras-estatisticas.json';
$guardado = @json_decode((string)@file_get_contents($cache), true);
if (is_array($guardado) && (int)($guardado['_t'] ?? 0) > time() - REP_ESTAT_CACHE_S) {
    unset($guardado['_t']);
    rep_resposta(200, $guardado);
}

$db = rep_db();
$ativas = 'removida = 0 AND situacao <> \'desativada\'';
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

// Colaboradores: soma das três fontes por indicativo.
$colab = array();
$somar = static function (string $sql, string $campo) use ($db, &$colab): void {
    foreach ($db->query($sql)->fetchAll() as $r) {
        $c = strtoupper((string)$r['indicativo']);
        if ($c === '' || preg_match('~^(TEST[0-9]*|VIS-.*)$~D', $c)) continue; // contas de teste (TEST1 = revisor do Google Play)
        if (!isset($colab[$c])) $colab[$c] = array('indicativo' => $c, 'afericoes' => 0, 'verificacoes' => 0, 'contribuicoes' => 0);
        $colab[$c][$campo] += (int)$r['n'];
    }
};
// Aferições da LABRE-DF entram em verificacoes com comentario 'LABRE-DF' (thread do banco, 15/12/2026).
$somar("SELECT indicativo, COUNT(*) AS n FROM verificacoes WHERE comentario = 'LABRE-DF' GROUP BY indicativo", 'afericoes');
$somar("SELECT indicativo, COUNT(*) AS n FROM verificacoes WHERE comentario IS NULL OR comentario <> 'LABRE-DF' GROUP BY indicativo", 'verificacoes');
$somar("SELECT indicativo, COUNT(*) AS n FROM historico
    WHERE indicativo IS NOT NULL AND situacao = 'aplicada' GROUP BY indicativo", 'contribuicoes');
foreach ($colab as &$c) $c['total'] = $c['afericoes'] + $c['verificacoes'] + $c['contribuicoes'];
unset($c);
$colab = array_values($colab);
usort($colab, static function (array $a, array $b): int {
    return $b['total'] <=> $a['total'] ?: strcmp($a['indicativo'], $b['indicativo']);
});

$saida = array(
    'total' => $total, 'aferidas' => $aferidas, 'nunca_aferidas' => $total - $aferidas,
    'atualizado_em' => $atualizado === null || $atualizado === false ? null : str_replace(' ', 'T', substr((string)$atualizado, 0, 19)) . 'Z',
    'por_banda' => $porBanda, 'por_modo' => $porModo, 'por_uf' => $porUf, 'situacao' => $situacao,
    'colaboradores' => array_slice($colab, 0, REP_ESTAT_COLABORADORES),
);
@file_put_contents($cache, json_encode($saida + array('_t' => time())), LOCK_EX);
rep_resposta(200, $saida);
