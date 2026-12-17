<?php
/**
 * Endereço das repetidoras pelas coordenadas (geocodificação reversa do Nominatim, OpenStreetMap).
 * Pedido do Alex (16/12/2026): "incluir um campo endereço na repetidora, baseado nas coordenadas, consultando no OSM.
 * Não irá substituir a cidade e estado mas dará uma noção mais precisa de onde ela está."
 *
 * Só roda pela linha de comando do servidor (pela web responde 404):
 *   php domains/pt2vhf.com/public_html/repetidoras-api/enderecos.php [máximo]
 * O workflow .github/workflows/enderecos-repetidoras.yml roda todo dia por SSH.
 *
 * - Cria, se faltarem, as colunas repetidoras.endereco e endereco_pos (a posição "lat,lon" consultada).
 * - Consulta só as repetidoras ativas sem endereço ou cuja posição mudou desde a consulta, e nunca as de posição
 *   aproximada (observação "Posição aproximada", gravada pela carga do alexpmr/repetidoras para centro da cidade ou
 *   grid: dariam um endereço falso). Um resultado vazio fica gravado como '' para não consultar de novo.
 * - Política do Nominatim: no máximo 1 consulta por segundo, User-Agent do PT2VHF, resultado guardado no banco.
 * - Endereço novo ou mudado toca atualizado_em, para chegar aos apps pelo incremental do lista.php.
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require_once __DIR__ . '/_lib.php';

const REP_NOMINATIM = 'https://nominatim.openstreetmap.org/reverse';
const REP_NOMINATIM_UA = 'PT2VHF-Repetidoras/1.0 (+https://www.pt2vhf.com/repetidoras)';
const REP_ENDERECO_MAX = 300;

/** Colunas do endereço (idempotente). */
function rep_enderecos_colunas(PDO $db): void {
    $db->exec("ALTER TABLE repetidoras
        ADD COLUMN IF NOT EXISTS endereco VARCHAR(300) NULL COMMENT 'endereço pelas coordenadas (OpenStreetMap); vazio = sem resultado',
        ADD COLUMN IF NOT EXISTS endereco_pos VARCHAR(30) NULL COMMENT 'lat,lon usados na consulta do endereço' ");
}

/** Texto do endereço sem cidade, UF, CEP e país: "Nome do lugar, Rua, número, Bairro". */
function rep_endereco_texto(array $j): string {
    $a = (array)($j['address'] ?? array());
    $partes = array();
    $nome = trim((string)($j['name'] ?? ''));
    $rua = trim((string)($a['road'] ?? $a['pedestrian'] ?? $a['footway'] ?? $a['path'] ?? $a['track'] ?? ''));
    if ($nome !== '' && $nome !== $rua) $partes[] = $nome;
    if ($rua !== '') $partes[] = $rua . (isset($a['house_number']) ? ', ' . trim((string)$a['house_number']) : '');
    foreach (array('neighbourhood', 'suburb', 'quarter', 'hamlet', 'village', 'isolated_dwelling', 'locality') as $k) {
        $v = trim((string)($a[$k] ?? ''));
        if ($v !== '' && !in_array($v, $partes, true)) {
            $partes[] = $v;
            break;
        }
    }
    $t = implode(', ', $partes);
    return mb_substr($t, 0, REP_ENDERECO_MAX, 'UTF-8');
}

function rep_nominatim(float $lat, float $lon): ?array {
    $url = REP_NOMINATIM . '?' . http_build_query(array(
        'format' => 'jsonv2', 'lat' => sprintf('%.6f', $lat), 'lon' => sprintf('%.6f', $lon),
        'zoom' => 17, 'addressdetails' => 1, 'accept-language' => 'pt-BR',
    ));
    $ch = curl_init($url);
    curl_setopt_array($ch, array(
        CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_USERAGENT => REP_NOMINATIM_UA,
        CURLOPT_HTTPHEADER => array('Accept: application/json'),
    ));
    $corpo = curl_exec($ch);
    $codigo = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if ($corpo === false || $codigo !== 200) return null;
    $j = json_decode((string)$corpo, true);
    return is_array($j) ? $j : null;
}

$max = max(1, (int)($argv[1] ?? 3000));
$db = rep_db();
rep_enderecos_colunas($db);

$aprox = "IFNULL(observacao, '') NOT LIKE '%Posição aproximada%'";
$pos = "CONCAT(FORMAT(lat, 6, 'en_US'), ',', FORMAT(lon, 6, 'en_US'))";
$st = $db->prepare("SELECT id, lat, lon, endereco FROM repetidoras
    WHERE removida = 0 AND $aprox AND (endereco_pos IS NULL OR endereco_pos <> $pos)
    ORDER BY endereco_pos IS NOT NULL, id LIMIT $max");
$st->execute();
$fila = $st->fetchAll();
// atualizado_em primeiro (o MySQL avalia o SET em ordem): só muda quando o texto do endereço muda
$grava = $db->prepare('UPDATE repetidoras SET atualizado_em = IF(IFNULL(endereco, \'\') = ?, atualizado_em, NOW(3)),
    endereco = ?, endereco_pos = ? WHERE id = ?');

$n = $novos = $vazios = $falhas = 0;
foreach ($fila as $r) {
    if ($n > 0) usleep(1100000);  // no máximo 1 consulta por segundo (política do Nominatim)
    $n++;
    $j = rep_nominatim((float)$r['lat'], (float)$r['lon']);
    if ($j === null) {
        $falhas++;
        if ($falhas >= 10 && $falhas * 2 > $n) {
            fwrite(STDERR, "Nominatim falhou $falhas vezes em $n consultas: parei.\n");
            break;
        }
        continue;
    }
    $texto = isset($j['error']) ? '' : rep_endereco_texto($j);
    $p = sprintf('%.6f,%.6f', (float)$r['lat'], (float)$r['lon']);
    $grava->execute(array($texto, $texto, $p, $r['id']));
    $texto === '' ? $vazios++ : $novos++;
}
$restam = (int)$db->query("SELECT COUNT(*) FROM repetidoras WHERE removida = 0 AND $aprox
    AND (endereco_pos IS NULL OR endereco_pos <> $pos)")->fetchColumn();
echo "Endereços: $n consultas, $novos com endereço, $vazios sem resultado, $falhas falhas; faltam $restam.\n";
