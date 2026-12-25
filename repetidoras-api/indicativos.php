<?php
/**
 * Acrescenta à tabela indicativos_anatel os indicativos novos dos dados abertos da Anatel, para o radioamador recém
 * licenciado conseguir entrar no app sem esperar a carga completa (caso PU5ALM, 25/12/2026).
 *
 * Só roda pela linha de comando do servidor (pela web responde 404); recebe um indicativo por linha na entrada padrão:
 *   php domains/pt2vhf.com/public_html/repetidoras-api/indicativos.php < indicativos.txt
 * O workflow .github/workflows/indicativos-anatel.yml baixa o arquivo da Anatel e roda isto todo dia por SSH.
 *
 * Só acrescenta: quem saiu da Anatel é retirado pela carga completa (scripts/anatel_navegador.js do alexpmr/repetidoras).
 * Uma lista com menos de 90% da atual é recusada (arquivo truncado).
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/_lib.php';

$lista = array();
while (($linha = fgets(STDIN)) !== false) {
    $call = strtoupper(trim($linha));
    if (preg_match('/^(P[P-Y]|Z[V-Z])[0-9][A-Z]{1,3}$/D', $call)) $lista[$call] = true;
}
$lista = array_keys($lista);

$db = rep_db();
$atual = (int)$db->query('SELECT COUNT(*) FROM indicativos_anatel')->fetchColumn();
if (!$lista || count($lista) < 0.9 * $atual) {
    fwrite(STDERR, 'Lista recusada: ' . count($lista) . " indicativos recebidos, $atual no banco.\n");
    exit(1);
}
$novos = 0;
$db->beginTransaction();
foreach (array_chunk($lista, 1000) as $lote) {
    $st = $db->prepare('INSERT IGNORE INTO indicativos_anatel (indicativo, atualizado_em) VALUES '
        . implode(',', array_fill(0, count($lote), '(?, CURDATE())')));
    $st->execute($lote);
    $novos += $st->rowCount();
}
$db->commit();
echo 'Indicativos da Anatel: ' . count($lista) . " recebidos, $novos novos, " . ($atual + $novos) . " no banco.\n";
