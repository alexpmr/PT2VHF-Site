<?php
// Testa amsat_status_lib.php sem rede: fixtures reais (25/12/2026) de catalog.php e summary.php.
declare(strict_types=1);
$dir = sys_get_temp_dir() . '/pt2vhf-amsat-test-' . getmypid();
putenv('PT2VHF_AMSAT_DIR=' . $dir);
require __DIR__ . '/../amsat_status_lib.php';
$fx = __DIR__ . '/fixtures/amsat';
$calls = array();
$ok = true;
$fetch = function (string $url) use (&$calls, $fx) {
    $calls[] = $url;
    if (strpos($url, '/catalog.php') !== false) return json_decode((string)file_get_contents("$fx/catalog.json"), true);
    if (strpos($url, '/summary.php?hours=720') !== false) return json_decode((string)file_get_contents("$fx/summary720.json"), true);
    if (strpos($url, '/summary.php?hours=24') !== false) return json_decode((string)file_get_contents("$fx/summary.json"), true);
    return null;
};
function check(bool $c, string $m) { global $ok; echo ($c ? 'ok   ' : 'FAIL ') . $m . "\n"; if (!$c) $ok = false; }
$t0 = 1798160000;
$doc = pt2vhf_amsat_status($fetch, $t0);
check(is_array($doc) && count($calls) === 3 && $doc['hours_long'] === 720, 'primeira consulta busca catálogo, 30 dias e 24 h');
$by = array(); foreach ($doc['satellites'] as $s) $by[$s['name']] = $s;
check($by['RS-44_[V/u]']['norad'] === 44909 && $by['RS-44_[V/u]']['status'] === 'Heard', 'RS-44 casa por NORAD e o status é o do relato mais recente');
check($by['RS-44_[V/u]']['counts']->{'Heard'} === 45, 'contagem de Heard');
check($by['AO-7_[U/v]']['mode'] === 'U/v' && $by['AO-7_[U/v]']['keys'] === array('AO7'), 'modo e chave do AO-7');
check($by['PO-101_[FM]']['status'] === null && $by['PO-101_[FM]']['norad'] === 43678, 'PO-101 no catálogo sem relato');
check($by['ISS_[FM]']['norad'] === 25544 && $by['ISS_[FM]']['last'] === '2026-12-24T17:37:00Z', 'ISS FM com hora do último relato');
check(pt2vhf_amsat_keys('UmKA 1 (RS40S)_[SSTV]') === array('UMKA1', 'RS40S'), 'nome alternativo entre parênteses');
check(pt2vhf_amsat_key('AO-07') === 'AO7' && pt2vhf_amsat_key('ISS (ZARYA)') === 'ISSZARYA', 'normalização');
check($by['SO-50_[FM]']['active30'] !== null && $by['SO-50_[FM]']['heard30'] > 0, 'SO-50 confirmado em uso em 30 dias');
check($by['PO-101_[FM]']['active30'] === null && $by['PO-101_[FM]']['heard30'] === 0, 'PO-101 sem Ouvido em 30 dias');
check(strpos(json_encode($doc), 'callsign') === false, 'nenhum indicativo copiado');
pt2vhf_amsat_status($fetch, $t0 + 300);
check(count($calls) === 3, 'dentro de 10 min serve o cache');
pt2vhf_amsat_status($fetch, $t0 + 700);
check(count($calls) === 4 && strpos(end($calls), 'hours=24') !== false, 'depois de 10 min só o resumo de 24 h é consultado de novo');
$fail = function (string $url) use (&$calls) { $calls[] = $url; return null; };
$d = pt2vhf_amsat_status($fail, $t0 + 1400);
check(is_array($d) && count($calls) === 5 && $d['updated'] === gmdate('Y-m-d\TH:i:s\Z', $t0 + 700), 'falha da AMSAT: serve o último dado');
pt2vhf_amsat_status($fail, $t0 + 1500);
check(count($calls) === 5, 'depois de falha espera 5 min');
$d = pt2vhf_amsat_status($fail, $t0 + 4000);
check($d['stale'] === true, 'dado velho marcado como stale');
array_map('unlink', glob("$dir/*")); @rmdir($dir);
check(pt2vhf_amsat_status($fail, $t0) === null, 'sem cache e sem AMSAT: null (503)');
array_map('unlink', glob("$dir/*")); @rmdir($dir);
exit($ok ? 0 : 1);
