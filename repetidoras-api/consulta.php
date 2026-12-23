<?php
/**
 * POST consulta.php → consulta pública da aba Consulta de www.pt2vhf.com/repetidoras (pedido do Alex, 23/12/2026:
 * "para que as pessoas possam consultar a base, apenas", aberta, sem login). Só leitura.
 * Corpo JSON, tudo opcional: {texto, bandas: [], modos: [], situacoes: [], tipo: todos|repetidoras|hotspots, uf,
 *   lat, lon, raio, novas: true, favoritas: [num], so_favoritas: true, pagina}
 * → {total_base, total, pagina, paginas, por_pagina, tem_novas, itens: [...]}
 * Mesmas regras do app (core/Filtro.kt e core/Confianca.kt do alexpmr/repetidoras): favoritas primeiro; depois por
 * distância, quando vem a posição, ou por UF, cidade e indicativo.
 *
 * A base nunca vai inteira (regra do Alex, 15/12/2026: ninguém copia a base): CONSULTA_POR_PAGINA por página e, por
 * IP, até CONSULTA_HORA pedidos por hora e CONSULTA_REPETIDORAS_DIA repetidoras diferentes por dia (429 "limite").
 * Nunca saem responsável, contato, Fistel nem o indicativo de quem aferiu ou incluiu. Hotspot costuma ficar na casa do
 * dono: vai com a posição arredondada (cerca de 1 km) e sem endereço. A posição de quem consulta vem no corpo do POST
 * para não ficar no log de acesso, e não é gravada.
 */
declare(strict_types=1);
require_once __DIR__ . '/_lib.php';

const CONSULTA_POR_PAGINA = 50;
const CONSULTA_HORA = 300;
const CONSULTA_REPETIDORAS_DIA = 600;
const CONSULTA_BANDAS = array('10 m' => array(28, 29.7), '6 m' => array(50, 54), '2 m' => array(144, 148),
    '1,25 m' => array(219, 225), '70 cm' => array(420, 450), '33 cm' => array(902, 928), '23 cm' => array(1240, 1300));
const CONSULTA_SITUACOES = array('no_ar', 'desligada', 'nao_verificada');

/** Arquivo do limite deste IP hoje, aberto e travado. A chave é anônima e muda a cada dia (rep_ip_chave). */
function consulta_limite_abrir() {
    // IPv6: conta a rede /64 da pessoa, não cada endereço dela
    $bin = @inet_pton((string)($_SERVER['REMOTE_ADDR'] ?? ''));
    if ($bin !== false && strlen($bin) === 16) $_SERVER['REMOTE_ADDR'] = (string)inet_ntop(substr($bin, 0, 8) . str_repeat("\0", 8));
    $dir = pt2vhf_mail_private_dir() . '/repetidoras-consulta';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    if (random_int(1, 200) === 1) {
        foreach (glob($dir . '/*.json') ?: array() as $f) if ((int)@filemtime($f) < time() - 172800) @unlink($f);
    }
    $fh = @fopen($dir . '/' . rep_ip_chave() . '.json', 'c+');
    if ($fh === false || !flock($fh, LOCK_EX)) rep_erro(503, 'indisponivel', 'Consulta indisponível agora. Tente mais tarde.');
    return $fh;
}

function consulta_limite_gravar($fh, array $d): void {
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, (string)json_encode($d));
    fflush($fh);
}

function consulta_sem_acento(string $s): string {
    return strtr(mb_strtolower($s, 'UTF-8'), array('á' => 'a', 'à' => 'a', 'â' => 'a', 'ã' => 'a', 'ä' => 'a', 'é' => 'e',
        'è' => 'e', 'ê' => 'e', 'ë' => 'e', 'í' => 'i', 'ì' => 'i', 'î' => 'i', 'ï' => 'i', 'ó' => 'o', 'ò' => 'o',
        'ô' => 'o', 'õ' => 'o', 'ö' => 'o', 'ú' => 'u', 'ù' => 'u', 'û' => 'u', 'ü' => 'u', 'ç' => 'c', 'ñ' => 'n'));
}

function consulta_banda(float $mhz): string {
    foreach (CONSULTA_BANDAS as $nome => $b) if ($mhz >= $b[0] && $mhz <= $b[1]) return $nome;
    return 'Outra';
}

/** "FM + DSTAR" → [FM, D-STAR]; vazio quando não informado. */
function consulta_modos(?string $modo): array {
    $nomes = array('DSTAR' => 'D-STAR', 'D STAR' => 'D-STAR', 'YSF' => 'C4FM', 'FUSION' => 'C4FM', 'SYSTEM FUSION' => 'C4FM',
        'DIGIPEATER' => 'APRS', 'DIGI' => 'APRS', 'ANALOGICO' => 'FM', 'ANALÓGICO' => 'FM');
    $out = array();
    foreach (explode('+', (string)$modo) as $m) {
        $m = mb_strtoupper(trim($m), 'UTF-8');
        if ($m !== '') $out[] = $nomes[$m] ?? $m;
    }
    return array_values(array_unique($out));
}

/** 147.3600 → 147.360; 434.0125 fica com 4 casas (formatarMhz do app). */
function consulta_mhz(float $f): string {
    return (string)preg_replace('/0$/', '', number_format($f, 4, '.', ''));
}

/** Selo de confiança e estrelas do app: maioria das aferições dos últimos 30 dias, uma por indicativo, e a licença. */
function consulta_confianca(array $r, array $afericoes, int $agora): array {
    $dia = 86400;
    $votos = array();
    foreach ($afericoes as $a) $votos[] = array($a['resultado'] === 'no_ar', (int)strtotime($a['em']));
    if (!$votos && $r['verificada_em'] !== null) {
        $votos[] = array(!in_array($r['situacao'], array('fora_do_ar', 'desativada'), true), (int)strtotime($r['verificada_em'] . ' UTC'));
    }
    usort($votos, static function (array $a, array $b): int { return $b[1] <=> $a[1]; });
    $noAr = 0;
    $fora = 0;
    foreach ($votos as $v) if ($v[1] >= $agora - 30 * $dia) $v[0] ? $noAr++ : $fora++;
    if ($noAr + $fora > 0) $selo = $noAr > $fora || ($noAr === $fora && $votos[0][0]) ? 'confirmada' : 'fora';
    else $selo = $votos ? 'sem_recente' : 'nunca';

    $estrelas = array('fora' => 1, 'nunca' => 2, 'sem_recente' => 3, 'confirmada' => $noAr >= 2 && $fora === 0 ? 5 : 4)[$selo];
    $validade = $r['licenca_validade'] ?? null;
    $vencida = $validade !== null && $validade < gmdate('Y-m-d', $agora);
    if ($vencida) {
        $atraso = intdiv((int)strtotime(gmdate('Y-m-d', $agora) . ' UTC') - (int)strtotime($validade . ' UTC'), $dia);
        $estrelas = max(1, $atraso > 365 ? 1 : ($atraso > 30 ? $estrelas - 2 : $estrelas - 1));
        $selo = 'fora';
    }
    return array('selo' => $selo, 'estrelas' => $estrelas, 'no_ar' => $noAr, 'fora' => $fora, 'licenca_vencida' => $vencida,
        'ultima_no_ar' => $votos ? $votos[0][0] : null, 'ultima_dias' => $votos ? max(0, intdiv($agora - $votos[0][1], $dia)) : null);
}

/** Distância (km) e rumo (graus, 0 = norte) de 1 para 2. */
function consulta_distancia(float $lat1, float $lon1, float $lat2, float $lon2): array {
    $f1 = deg2rad($lat1);
    $f2 = deg2rad($lat2);
    $dl = deg2rad($lon2 - $lon1);
    $a = sin(($f2 - $f1) / 2) ** 2 + cos($f1) * cos($f2) * sin($dl / 2) ** 2;
    $rumo = rad2deg(atan2(sin($dl) * cos($f2), cos($f1) * sin($f2) - sin($f1) * cos($f2) * cos($dl)));
    return array(2 * 6371.0088 * atan2(sqrt($a), sqrt(1 - $a)), fmod($rumo + 360, 360));
}

/** Opções marcadas de um filtro: null = todas (não veio). */
function consulta_opcoes(array $in, string $nome, array $validas): ?array {
    if (!isset($in[$nome])) return null;
    if (!is_array($in[$nome]) || array_diff(array_map('json_encode', $in[$nome]), array_map('json_encode', $validas))) {
        rep_erro(400, $nome, "Filtro $nome inválido.");
    }
    return $in[$nome];
}

rep_metodo('POST');
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    rep_erro(403, 'site', 'A consulta funciona só em www.pt2vhf.com/repetidoras.');
}
$in = rep_entrada();
$texto = is_string($in['texto'] ?? null) ? trim(mb_substr($in['texto'], 0, 80, 'UTF-8')) : '';
$bandas = consulta_opcoes($in, 'bandas', array_keys(CONSULTA_BANDAS));
$modos = consulta_opcoes($in, 'modos', REP_MODOS);
$situacoes = consulta_opcoes($in, 'situacoes', CONSULTA_SITUACOES);
$tipo = $in['tipo'] ?? 'todos';
if (!in_array($tipo, array('todos', 'repetidoras', 'hotspots'), true)) rep_erro(400, 'tipo', 'Tipo inválido.');
$uf = $in['uf'] ?? null;
if ($uf !== null && !in_array($uf, REP_UFS, true)) rep_erro(400, 'uf', 'UF inválida.');
$pos = null;
if (isset($in['lat'], $in['lon'])) {
    if (!is_numeric($in['lat']) || !is_numeric($in['lon']) || abs((float)$in['lat']) > 90 || abs((float)$in['lon']) > 180) {
        rep_erro(400, 'posicao', 'Posição inválida.');
    }
    $pos = array((float)$in['lat'], (float)$in['lon']);
}
$raio = is_numeric($in['raio'] ?? null) ? (float)$in['raio'] : null;
$soNovas = ($in['novas'] ?? false) === true;
$soFavoritas = ($in['so_favoritas'] ?? false) === true;
$favoritas = array();
foreach (array_slice(is_array($in['favoritas'] ?? null) ? $in['favoritas'] : array(), 0, 200) as $n) if (is_int($n)) $favoritas[$n] = true;

$agora = time();
$fh = consulta_limite_abrir();
$uso = json_decode((string)stream_get_contents($fh), true);
if (!is_array($uso)) $uso = array('hora' => 0, 'pedidos' => 0, 'vistas' => array());
if ((int)$uso['hora'] !== intdiv($agora, 3600)) { $uso['hora'] = intdiv($agora, 3600); $uso['pedidos'] = 0; }
if ((int)$uso['pedidos'] >= CONSULTA_HORA) rep_erro(429, 'limite', 'Muitas consultas em pouco tempo. Tente de novo daqui a uma hora.');
$uso['pedidos']++;
consulta_limite_gravar($fh, $uso);

$linhas = rep_db()->query('SELECT * FROM repetidoras WHERE removida = 0')->fetchAll();
$afericoes = rep_afericoes();
$novaDesde = gmdate('Y-m-d', $agora - 7 * 86400);
$hoje = gmdate('Y-m-d', $agora);
$termo = consulta_sem_acento($texto);
$freq = str_replace(',', '.', $texto);
if (!is_numeric($freq)) $freq = null;
$temNovas = false;
$achadas = array();
foreach ($linhas as $r) {
    $licenciada = $r['licenciada_em'] ?? null;
    $nova = $licenciada !== null && $licenciada >= $novaDesde && $licenciada <= $hoje;
    $temNovas = $temNovas || $nova;
    $num = (int)$r['id'];
    $tx = (float)$r['tx_estacao'];
    $rx = (float)$r['rx_estacao'];
    $hotspot = ($r['tipo'] ?? '') === 'hotspot';
    $lista = consulta_modos($r['modo']);
    $banda = consulta_banda($tx);
    if ($bandas !== null && !in_array($banda, $bandas, true)) continue;
    if ($modos !== null && !array_intersect($lista ?: array('FM'), $modos)) continue;
    if ($uf !== null && $r['uf'] !== $uf) continue;
    if ($tipo !== 'todos' && $hotspot !== ($tipo === 'hotspots')) continue;
    if ($soNovas && !$nova) continue;
    if ($soFavoritas && !isset($favoritas[$num])) continue;
    $cidade = consulta_sem_acento((string)$r['cidade']);
    if ($termo !== '' && strpos(strtolower((string)$r['indicativo']), $termo) === false && strpos($cidade, $termo) === false
        && ($freq === null || (strpos(consulta_mhz($tx), $freq) !== 0 && strpos(consulta_mhz($rx), $freq) !== 0))) continue;
    $c = consulta_confianca($r, $afericoes[$num] ?? array(), $agora);
    $sit = $c['selo'] === 'confirmada' ? 'no_ar' : ($c['selo'] === 'fora' ? 'desligada' : 'nao_verificada');
    if ($situacoes !== null && !in_array($sit, $situacoes, true)) continue;
    $lat = round((float)$r['lat'], $hotspot ? 2 : 6);
    $lon = round((float)$r['lon'], $hotspot ? 2 : 6);
    [$km, $rumo] = $pos === null ? array(null, null) : consulta_distancia($pos[0], $pos[1], $lat, $lon);
    if ($raio !== null && $km !== null && $km > $raio) continue;
    $achadas[] = array('fav' => isset($favoritas[$num]) ? 0 : 1, 'km' => $km, 'ordem' => array($r['uf'], $cidade, $r['indicativo'], $tx, $num),
        'r' => $r, 'nova' => $nova, 'rumo' => $rumo, 'confianca' => $c, 'lat' => $lat, 'lon' => $lon, 'modos' => $lista, 'banda' => $banda);
}
usort($achadas, static function (array $a, array $b): int {
    return array($a['fav'], $a['km'], $a['ordem']) <=> array($b['fav'], $b['km'], $b['ordem']);
});

$total = count($achadas);
$paginas = max(1, (int)ceil($total / CONSULTA_POR_PAGINA));
$pagina = min($paginas, max(1, (int)(is_numeric($in['pagina'] ?? null) ? $in['pagina'] : 1)));
$f = static function ($v) { return $v === null ? null : (float)$v; };
$itens = array();
foreach (array_slice($achadas, ($pagina - 1) * CONSULTA_POR_PAGINA, CONSULTA_POR_PAGINA) as $a) {
    $r = $a['r'];
    $hotspot = ($r['tipo'] ?? '') === 'hotspot';
    $itens[] = array('num' => (int)$r['id'], 'indicativo' => $r['indicativo'], 'escuta' => (float)$r['tx_estacao'],
        'transmite' => (float)$r['rx_estacao'], 'banda' => $a['banda'], 'modos' => $a['modos'], 'tom' => $f($r['tom_tx']),
        'rpt1' => $r['rpt1'] ?? null, 'rpt2' => $r['rpt2'] ?? null, 'hotspot' => $hotspot, 'satelite' => (int)$r['satelite'] === 1,
        'cidade' => $r['cidade'], 'uf' => $r['uf'], 'lat' => $a['lat'], 'lon' => $a['lon'],
        'endereco' => $hotspot || ($r['endereco'] ?? '') === '' ? null : $r['endereco'],
        'potencia' => $f($r['potencia_w']), 'altura' => $f($r['altura_m']), 'altitude' => $f($r['altitude_m']),
        'obs' => $r['observacao'], 'licenca_validade' => $r['licenca_validade'] ?? null,
        'licenciada_em' => $r['licenciada_em'] ?? null, 'nova' => $a['nova'],
        'km' => $a['km'] === null ? null : round($a['km'], 2), 'rumo' => $a['rumo'] === null ? null : round($a['rumo'], 1),
        'confianca' => $a['confianca']);
}
$vistas = array_values(array_unique(array_merge((array)$uso['vistas'], array_column($itens, 'num'))));
if (count($vistas) > CONSULTA_REPETIDORAS_DIA) {
    rep_erro(429, 'limite', 'Limite de consultas de hoje atingido nesta conexão. Volte amanhã ou use o app PT2VHF Repetidoras.');
}
$uso['vistas'] = $vistas;
consulta_limite_gravar($fh, $uso);
fclose($fh);
rep_resposta(200, array('total_base' => count($linhas), 'total' => $total, 'pagina' => $pagina, 'paginas' => $paginas,
    'por_pagina' => CONSULTA_POR_PAGINA, 'tem_novas' => $temNovas, 'itens' => $itens));
