<?php
/**
 * PT2VHF Mesh Mapper: envio da cobertura (meshmapper_upload.php) e leitura do mapa (meshmapper_data.php).
 * Uso: php scripts/test_meshmapper.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-meshmapper-' . getmypid();
$public = $tmp . '/public_html';
$private = $tmp . '/pt2vhf-private-data';
mkdir($public, 0700, true);
foreach (array('mail_lib.php', 'meshmapper_lib.php', 'meshmapper_upload.php', 'meshmapper_data.php',
    'update.php', 'prop_parts.php', 'stations_lib.php', 'stations_prefixes.php', 'installs_lib.php', 'updates.json') as $f) copy("$root/$f", "$public/$f");
$port = random_int(30001, 50000);
putenv('PHP_CLI_SERVER_WORKERS=6'); // lotes simultâneos de verdade
$proc = proc_open(array(PHP_BINARY, '-S', "127.0.0.1:$port", '-t', $public),
    array(0 => array('pipe', 'r'), 1 => array('file', "$tmp/web.log", 'w'), 2 => array('file', "$tmp/web.log", 'a')), $pipes);
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);

/** [código HTTP, cabeçalho Location, corpo] */
function req(string $path, ?string $body = null, string $type = 'application/json'): array {
    global $port;
    $o = array('method' => $body === null ? 'GET' : 'POST', 'follow_location' => 0, 'ignore_errors' => true);
    if ($body !== null) { $o['header'] = "Content-Type: $type\r\n"; $o['content'] = $body; }
    $res = (string)@file_get_contents("http://127.0.0.1:$port$path", false, stream_context_create(array('http' => $o)));
    $loc = '';
    foreach ($http_response_header ?? array() as $h) if (stripos($h, 'Location:') === 0) $loc = trim(substr($h, 9));
    preg_match('~ (\d{3})~', $http_response_header[0] ?? '', $m);
    return array((int)($m[1] ?? 0), $loc, $res);
}
const APP = '3f2b8c1e-7d44-4a5b-9c1d-0123456789ab';
const OUTRO = '3f2b8c1e-7d44-4a5b-9c1d-0123456789ac';
function batch(array $samples, string $id = APP, string $version = '0.1.0'): string {
    return json_encode(array('schema' => 1, 'install_id' => $id, 'app_version' => $version, 'samples' => $samples));
}
function sample(array $x = array()): array {
    global $t0;
    return $x + array('t' => $t0, 'lat' => -15.7942, 'lon' => -47.8822, 'acc' => 8, 'rssi' => -90, 'snr' => 6);
}
function send(array $samples, string $id = APP): array {
    [$c, , $b] = req('/meshmapper_upload.php', batch($samples, $id));
    check($c === 200, "Envio deu HTTP $c: $b");
    $r = json_decode($b, true);
    return array($r['accepted'], $r['duplicate'], $r['rejected']);
}

require_once "$public/meshmapper_lib.php";
function meshmapper_close(?float $a, float $b): bool {
    return $a !== null && abs($a - $b) < 0.01;
}
$fail = null;
try {
    // ontem às 03:30 UTC, 00:30 no lugar: a hora anterior cai em outro dia, e a última recepção tem que ser a mais nova, não a última enviada
    $t0 = (intdiv(time(), 86400) - 1) * 86400 + 3 * 3600 + 1800;
    // mapa vazio
    $tot = json_decode(req('/meshmapper_data.php')[2], true);
    check($tot === array('cells' => 0, 'samples' => 0, 'last' => null, 'bounds' => null, 'silent' => 0, 'back' => 0, 'contributors' => 0, 'presets' => array(), 'noise' => false, 'hops' => false), 'Totais vazios');

    // envio: reenvio e aparelho parado não contam de novo no mesmo dia; outro aparelho, outro dia ou outra célula contam
    check(send(array(sample())) === array(1, 0, 0), 'Primeira amostra');
    check(send(array(sample(), sample(array('t' => $t0 + 1 - $t0 % 3600 + intdiv($t0 % 3600, 2))))) === array(0, 2, 0), 'Reenvio e mesmo dia');
    check(send(array(sample(array('snr' => -4, 'rssi' => -110))), OUTRO) === array(1, 0, 0), 'Outro aparelho');
    check(send(array(sample(array('t' => $t0 - 3600)), sample(array('lat' => -15.7842)))) === array(2, 0, 0), 'Outro dia e outra célula');
    $bad = array(sample(array('t' => time() - 31 * 86400)), sample(array('t' => time() + 3600)), sample(array('acc' => 150)), sample(array('lat' => 0, 'lon' => 0)),
        sample(array('rssi' => 0)), sample(array('snr' => null)), sample(array('lat' => '-15.7')), sample(array('lat' => 95)), 'x');
    check(send($bad) === array(0, 0, count($bad)), 'Amostras inválidas');

    // malformado = 4xx definitivo
    foreach (array('{', '[]', batch(array()), batch(array(sample()), 'x'), batch(array_fill(0, 201, sample())), str_replace('"schema":1', '"schema":2', batch(array(sample())))) as $b)
        check(req('/meshmapper_upload.php', $b)[0] === 400, 'Deveria dar 400: ' . substr($b, 0, 60));
    check(req('/meshmapper_upload.php', str_repeat(' ', 65537))[0] === 413, 'Corpo grande');
    check(req('/meshmapper_upload.php')[0] === 405, 'GET no envio');

    // contagem dos envios: por versão e motivo, sem lugar nem instalação
    $counts = static function (): array {
        $o = array();
        foreach (json_decode(req('/meshmapper_data.php?outcomes=1')[2], true)['outcomes'] as [$day, $app, $what, $k]) {
            check($day === gmdate('Y-m-d'), "Dia da contagem: $day");
            $o["$app $what"] = $k;
        }
        return $o;
    };
    check(req('/meshmapper_upload.php', batch(array(sample())), 'text/plain')[0] === 415, 'Tipo');
    $got = $counts();
    $want = array(' refused_format' => 2, ' refused_size' => 1, ' refused_type' => 1, '0.1 refused_format' => 4, '0.1 uploads' => 5, '0.1 accepted' => 4, '0.1 duplicate' => 2,
        '0.1 rejected_time' => 2, '0.1 rejected_accuracy' => 1, '0.1 rejected_place' => 3, '0.1 rejected_signal' => 2, '0.1 rejected_format' => 1);
    ksort($got); ksort($want);
    check($got === $want, 'Contagem dos envios: ' . json_encode($got));

    // leitura: médias, limites da área e agrupamento por zoom
    $cells = json_decode(req('/meshmapper_data.php?z=15&bbox=-48,-16,-47.7,-15.5')[2], true)['cells'];
    check(count($cells) === 2, 'Duas células no zoom 15');
    check($cells[0] === array(-15.7945, -47.8825, -96.7, 2.7), 'Célula, só com o sinal: ' . json_encode($cells[0]));
    $wide = json_decode(req('/meshmapper_data.php?z=4&bbox=-180,-90,180,90')[2], true)['cells'];
    check(count($wide) === 1 && $wide[0][2] == -95 && $wide[0][3] == 3.5, 'Agrupado no zoom 4');
    check(json_decode(req('/meshmapper_data.php?z=15&bbox=10,10,11,11')[2], true)['cells'] === array(), 'Fora da área');
    foreach (array('1,2,3', 'a,b,c,d', '5,5,1,1') as $b) check(req("/meshmapper_data.php?bbox=$b")[0] === 400, "bbox $b");
    $tot = json_decode(req('/meshmapper_data.php')[2], true);
    check($tot['cells'] === 2 && $tot['last'] === gmdate('Y-m-d', $t0) && $tot['samples'] === 4 && $tot['bounds'][0] === -47.883, 'Totais');

    // período: dia do lugar (em -47,9° o dia vira às 03:00 UTC), nunca mais fino que um dia
    $d = static fn(int $t): string => gmdate('Y-m-d', $t);
    $n = static fn(string $q): array => json_decode(req("/meshmapper_data.php?$q")[2], true);
    $local = $t0 - 3 * 3600;
    check($tot['last'] === $d($local), 'Último dia é o do lugar');
    check($n('from=' . $d($local) . '&to=' . $d($local))['samples'] === 3, 'Só o dia');
    check($n('to=' . $d($local - 86400))['samples'] === 1, 'Só a véspera');
    check($n('to=' . $d($local - 2 * 86400))['bounds'] === null, 'Antes do primeiro dia');
    check($n('from=' . $d($local + 86400))['cells'] === 0, 'Depois do último dia');
    check(send(array(sample(array('t' => $t0 - 5 * 86400, 'snr' => 0)))) === array(1, 0, 0), 'Outro dia');
    $box15 = 'z=15&bbox=-47.8825,-15.795,-47.882,-15.794';
    check($n("$box15&to=" . $d($local - 2 * 86400))['cells'][0][3] == 0 && $n("$box15&from=" . $d($local))['cells'][0][3] == 1, 'Média só do período');
    check($n('')['samples'] === 5 && $n('')['cells'] === 2, 'Sem filtro soma os dias, sem repetir a célula');
    foreach (array('from=2026-02-30', 'from=ontem', 'to[]=1', 'from=2026-02-02&to=2026-02-01', 'preset=x', 'preset[]=LONG_FAST', 'signal=silent', 'signal[]=direct') as $b) check(req("/meshmapper_data.php?$b")[0] === 400, $b);

    // colaboradores: instalações que já tiveram dados aceitos, um número só, igual em qualquer filtro
    check($n('')['contributors'] === 2 && $n('to=2026-01-01&preset=LONG_FAST')['contributors'] === 2, 'Colaboradores');
    check(send(array(sample(array('acc' => 150))), '3f2b8c1e-7d44-4a5b-9c1d-0123456789ad') === array(0, 0, 1) && $n('')['contributors'] === 2, 'Nada aceito não conta');
    $people = new PDO("sqlite:$private/meshmapper.sqlite");
    // a tabela antiga, com o último dia, é migrada sem perder ninguém
    $people->exec('CREATE TABLE sender (h BLOB PRIMARY KEY, day INTEGER NOT NULL) WITHOUT ROWID');
    $people->exec("INSERT INTO sender SELECT h, 1 FROM contributor UNION SELECT 'antigo', 1");
    check($n('')['contributors'] === 3 && (int)$people->query("SELECT COUNT(*) FROM sqlite_master WHERE name = 'sender'")->fetchColumn() === 0, 'Migração dos colaboradores');
    // medições de antes do contador: pelo menos uma pessoa enviou; quem repete uma medição já aceita passa a contar
    $people->exec('DELETE FROM contributor');
    check($n('')['contributors'] === 1, 'Mínimo de 1 com medições no mapa');
    check(send(array(sample())) === array(0, 1, 0) && (int)$people->query('SELECT COUNT(*) FROM contributor')->fetchColumn() === 1, 'Repetida conta');
    send(array(sample(array('lat' => -15.7742))));
    check($n('')['contributors'] === 1, 'A mesma instalação conta uma vez só');
    $people->exec('DELETE FROM cover WHERE y = 74225');
    $people = null;

    // lotes simultâneos: nenhum se perde
    $mh = array();
    for ($i = 0; $i < 24; $i++) {
        $s = stream_socket_client("tcp://127.0.0.1:$port");
        $b = batch(array(sample(array('lat' => 10 + $i / 100, 'lon' => 20))));
        fwrite($s, "POST /meshmapper_upload.php HTTP/1.0\r\nContent-Type: application/json\r\nContent-Length: " . strlen($b) . "\r\n\r\n$b");
        $mh[] = $s;
    }
    foreach ($mh as $s) check(strpos((string)stream_get_contents($s), '"accepted":1') !== false, 'Lote simultâneo');
    check(json_decode(req('/meshmapper_data.php')[2], true)['cells'] === 26, 'Células depois dos lotes simultâneos');

    // privacidade: o banco não guarda o identificador do aparelho nem a posição exata
    $raw = (string)file_get_contents("$private/meshmapper.sqlite");
    check(strpos($raw, APP) === false && strpos($raw, '127.0.0.1') === false, 'Identificador ou IP em claro no banco');

    // só JSON declarado (outro site não envia pelo navegador do visitante)
    foreach (array('text/plain', 'application/x-www-form-urlencoded', 'application/jsonx') as $type)
        check(req('/meshmapper_upload.php', batch(array(sample())), $type)[0] === 415, "Tipo $type");
    check(req('/meshmapper_upload.php', batch(array(sample())), 'application/json; charset=utf-8')[0] === 200, 'JSON com charset');

    // parada de emergência
    touch("$private/meshmapper-parado");
    check(req('/meshmapper_upload.php', batch(array(sample())))[0] === 503, 'Envio parado');
    unlink("$private/meshmapper-parado");

    // cópia do dia: de antes da primeira gravação, com só as 7 mais novas
    $today = "$private/meshmapper-" . gmdate('Ymd') . '.sqlite';
    check(is_file($today) && (fileperms($today) & 0777) === 0600, 'Cópia do dia');
    check((int)(new PDO("sqlite:$today"))->query('SELECT COUNT(*) FROM cover')->fetchColumn() === 0, 'A cópia é anterior aos envios');
    unlink($today);
    for ($i = 1; $i <= 9; $i++) touch("$private/meshmapper-2026010$i.sqlite");
    send(array(sample()));
    check(count(glob("$private/meshmapper-*.sqlite")) === 7 && is_file($today) && !is_file("$private/meshmapper-20260103.sqlite"), 'Sete cópias');
    check((int)(new PDO("sqlite:$today"))->query('SELECT COUNT(*) FROM (SELECT DISTINCT y, x FROM cover)')->fetchColumn() === 26, 'Cópia íntegra');

    // banco do primeiro dia no ar, com um total por célula sem o dia: passa para a tabela nova sem perder nada
    $old = new PDO("sqlite:$private/meshmapper.sqlite");
    $before = $n('')['samples'];
    $old->exec('CREATE TABLE cells (y INTEGER NOT NULL, x INTEGER NOT NULL, n INTEGER NOT NULL, rssi_sum REAL NOT NULL, snr_sum REAL NOT NULL, last INTEGER NOT NULL, PRIMARY KEY (y, x)) WITHOUT ROWID');
    $old->exec('INSERT INTO cells VALUES (50000, 132118, 3, -270, 18, ' . gmmktime(1, 0, 0, 3, 10, 2026) . ')');
    check($n('')['samples'] === $before + 3 && $n('from=2026-03-09&to=2026-03-09')['samples'] === 3, 'Migração');
    check((int)$old->query("SELECT COUNT(*) FROM sqlite_master WHERE name = 'cells'")->fetchColumn() === 0, 'Tabela antiga removida');
    $old->exec('DELETE FROM cover WHERE y = 50000');

    // a versão do app fica junto dos totais, para poder separar depois o que cada uma mandou
    foreach (array('0.3.0' => '0.3', '0.10.1' => '0.10', '' => '', 'x' => '') as $v => $want) {
        $lat = 40 + strlen($v);
        check(req('/meshmapper_upload.php', batch(array(sample(array('lat' => $lat))), APP, (string)$v))[0] === 200, "Versão $v");
        $got = $old->query('SELECT app FROM cover WHERE y = ' . (int)floor(($lat + 90) * 1000))->fetchColumn();
        check($got === $want, "Versão $v: $got");
    }

    // configuração do rádio, direto ou repetido e "sem sinal": cada combinação conta uma vez; sem sinal não vira cobertura
    $at = static fn(array $x): array => sample($x + array('lat' => 60.0005, 'lon' => 5.0005));
    $silent = $at(array('silent' => true, 'preset' => 'LONG_FAST'));
    unset($silent['rssi'], $silent['snr']);
    $before = $n('')['cells'];
    check(send(array($silent, $silent)) === array(1, 1, 0) && $n('')['cells'] === $before, 'Sem sinal');
    check(send(array($at(array('preset' => 'LONG_FAST', 'hops' => 0)), $at(array('preset' => 'LONG_FAST', 'hops' => 2)), $at(array('preset' => 'LONG_FAST', 'hops' => 1)),
        $at(array('preset' => 'MEDIUM_FAST', 'hops' => 0)), $at(array('preset' => '<b>', 'hops' => '0')), $at(array('preset' => 5)))) === array(5, 1, 0), 'Combinações');
    check($old->query('SELECT preset, kind, n FROM cover WHERE y = 150000 ORDER BY preset, kind')->fetchAll(PDO::FETCH_NUM)
        == array(array('', 0, 1), array('LONG_FAST', 1, 1), array('LONG_FAST', 2, 1), array('LONG_FAST', 3, 1), array('MEDIUM_FAST', 1, 1), array('OTHER', 0, 1)), 'Combinações gravadas');
    check($n('')['cells'] === $before + 1, 'Uma célula só');
    $here = 'z=15&bbox=5,60,5.001,60.001';
    $lone = sample(array('lat' => 61.0005, 'lon' => 5.0005, 'silent' => true, 'preset' => 'LONG_FAST'));
    unset($lone['rssi'], $lone['snr']);
    send(array($lone));
    $q = $n('z=15&bbox=5,60,5.001,61.001');
    check(count($q['cells']) === 1 && $q['silent'] === array(array(61.0005, 5.0005)), 'Quem ouviu vence o silêncio; sozinho, ele aparece');
    check($n('')['bounds'][3] === 60.001, 'A área não inclui onde nada foi ouvido');
    check($n('')['presets'] === array('LONG_FAST', 'MEDIUM_FAST', 'OTHER') && $n('')['hops'] === true && $n('')['silent'] === 2, 'Filtros com dados');
    check($n('preset=LONG_FAST')['samples'] === 2 && $n('preset=LONG_FAST&signal=repeated')['samples'] === 1 && $n('signal=direct')['samples'] === 2, 'Filtros nos totais');
    check(count($n("$here&preset=MEDIUM_FAST&signal=direct")['cells']) === 1, 'Filtros nas células');
    $q = $n("$here&preset=MEDIUM_FAST&signal=repeated");
    check($q['cells'] === array() && $q['silent'] === array(), 'Ouvido só direto não vira nada ouvido');
    unset($silent['silent']);
    check(send(array($silent)) === array(0, 0, 1), 'Sem rssi e sem dizer que é silêncio');

    // ruído estimado: só de pacotes fracos o bastante, só com noise=1 e sem mudar as células que o app lê
    check(meshmapper_close(meshmapper_noise(-100, 0), -103.01) && meshmapper_close(meshmapper_noise(-120, -20), -120.04) && meshmapper_noise(-60, 5.25) === null, 'Conta do ruído');
    $quiet = static fn(array $x): array => sample($x + array('lat' => 62.0005, 'lon' => 5.0005));
    send(array($quiet(array('rssi' => -100, 'snr' => 0, 'hops' => 0)), $quiet(array('rssi' => -60, 'snr' => 9, 'hops' => 1))));
    $q = 'z=15&bbox=5,62,5.001,62.001';
    check($n("$q&noise=1")['cells'][0][4] === -103 && count($n($q)['cells'][0]) === 4 && $n('')['noise'] === true, 'Ruído na célula');
    check($n("$q&noise=1&signal=repeated")['cells'][0][4] === null, 'Pacote forte não estima ruído');
    $old->exec('ALTER TABLE cover DROP COLUMN noise_sum');
    $old->exec('ALTER TABLE cover DROP COLUMN noise_n');
    check($n('')['noise'] === false && $n("$q&noise=1")['cells'][0][4] === null && send(array($quiet(array('rssi' => -100, 'snr' => 0, 'preset' => 'LONG_FAST')))) === array(1, 0, 0)
        && $n('')['noise'] === true, 'Banco de antes do ruído');

    // a rede ouviu o rádio: marca a área sem contar como outra recepção, e só vale numa recepção repetida
    $me = static fn(array $x): array => sample($x + array('lat' => 63.0005, 'lon' => 5.0005, 'preset' => 'LONG_FAST', 'hops' => 1));
    $q = 'z=15&bbox=5,63,5.001,63.001';
    $before = $n('');
    check(send(array($me(array()))) === array(1, 0, 0) && $n($q)['back'] === array() && $n('')['back'] === 0, 'Repetida comum não diz que a rede ouviu o rádio');
    check(send(array($me(array('heard_back' => true)), $me(array('heard_back' => true)))) === array(1, 1, 0), 'Entra mesmo com a repetida já contada, uma vez só');
    check($n($q)['back'] === array(array(63.0005, 5.0005)) && count($n($q)['cells']) === 1 && $n($q)['silent'] === array(), 'Área em que a rede ouviu o rádio');
    check($n('')['samples'] === $before['samples'] + 1 && $n('')['cells'] === $before['cells'] + 1 && $n('')['back'] === 1, 'Não soma recepções');
    check($n("$q&signal=direct")['back'] === array() && $n("$q&signal=direct")['silent'] === array() && $n("$q&preset=SHORT_FAST")['back'] === array(), 'Filtros');
    check(count($n('z=4&bbox=-180,-90,180,90')['back']) === 1, 'Agrupada no zoom 4');
    foreach (array(array('hops' => 0), array('hops' => null), array('heard_back' => 1), array('heard_back' => 'true'), array('silent' => true)) as $i => $x)
        send(array($me($x + array('lat' => 64 + $i, 'heard_back' => true))));
    check($n('')['back'] === 1, 'Só vale verdadeiro numa recepção repetida');
    check(send(array($me(array('lat' => 63.0105, 'heard_back' => true)))) === array(1, 0, 0) && $n('')['back'] === 2, 'As duas de uma vez contam uma medição');

    // mapa de calor: só a faixa, pela quantidade de passagens e pelo sinal, em todo o período
    $db = meshmapper_db();
    $put = $db->prepare("INSERT INTO cover (y, x, day, app, preset, kind, n, rssi_sum, snr_sum) VALUES (?, 185000, ?, '0.5.0', ?, ?, ?, ?, ?)");
    $day = intdiv(time(), 86400);
    foreach (array(
        array(165000, $day, 'LONG_FAST', 1, 1, 0), array(165000, $day, 'LONG_FAST', 2, 1, -15), // a mesma passagem, direto e repetido: 1
        array(165010, $day, 'LONG_FAST', 1, 1, 0), array(165010, $day - 1, 'LONG_FAST', 2, 1, 0), // duas passagens fortes: 2
        array(165020, $day, 'LONG_FAST', 1, 4, 0), // quatro: 3
        array(165030, $day, 'LONG_FAST', 1, 5, 0), // cinco: 4
        array(165040, $day, 'LONG_FAST', 1, 9, -16), // muitas, com sinal fraco: 2
        array(165050, $day, 'SHORT_FAST', 1, 5, -4), // o mesmo SNR vale menos onde o rádio precisa de mais: 2
        array(165050, $day, 'SHORT_FAST', 4, 5, 0), // a rede ouviu o rádio não soma
    ) as [$y, $d1, $preset, $kind, $times, $snr]) $put->execute(array($y, $d1, $preset, $kind, $times, -100 * $times, $snr * $times));
    $heat = static function (string $q) use ($n): array {
        $r = $n($q);
        check(count($r['heat']) === count($r['cells']), 'Uma faixa por célula');
        $by = array();
        foreach ($r['cells'] as $i => $c) $by[(string)round($c[0], 2)] = $r['heat'][$i];
        ksort($by);
        return array_values($by);
    };
    $q = 'z=15&bbox=5,75,5.0005,75.0505';
    check($heat($q) === array(1, 2, 3, 4, 2, 2), 'Faixas: ' . json_encode($heat($q)));
    $one = 'z=15&bbox=5,75.01,5.0005,75.0105';
    check($heat($one) === array(2) && $heat("$one&from=" . gmdate('Y-m-d', $day * 86400)) === array(2), 'O período não muda a faixa');
    check($heat("$one&signal=direct") === array(1), 'O tipo de sinal muda');
    check($heat('z=6&bbox=5,75,5.0005,75.0505') === array(4), 'Agrupada, vale a melhor célula');
    $db->exec('DELETE FROM cover WHERE y BETWEEN 165000 AND 165050');

    // limites do dia: 429 sem gravar nada do lote
    $db = meshmapper_db();
    $now = time();
    // a contagem não cresce com versões inventadas e apaga o que passou de 90 dias
    $db->exec('INSERT INTO outcome VALUES (' . (intdiv($now, 86400) - MESHMAPPER_OUTCOME_DAYS) . ", '', 'uploads', 1)");
    $rows = static fn(): int => (int)$db->query('SELECT COUNT(*) FROM outcome')->fetchColumn();
    for ($i = 0; $i < MESHMAPPER_OUTCOME_ROWS + 20; $i++) meshmapper_count($db, "9.$i", array('uploads' => 1), $now);
    check($rows() <= MESHMAPPER_OUTCOME_ROWS + 1 && (int)$db->query('SELECT MIN(day) FROM outcome')->fetchColumn() === intdiv($now, 86400), 'Teto e prazo da contagem');
    $quota = static function (string $what, int $n) use ($db, $now): void {
        $day = intdiv($now, 86400);
        $db->prepare('INSERT OR REPLACE INTO quota (h, day, n) VALUES (?, ?, ?)')
            ->execute(array(substr(hash_hmac('sha256', "$day|$what", meshmapper_secret($db)), 0, 32), $day, $n));
    };
    $cells = static fn(): int => (int)$db->query('SELECT COUNT(*) FROM cover')->fetchColumn();
    $two = array(sample(array('lat' => 30)), sample(array('lat' => 31)));
    $before = $cells();
    $limited = 0;
    foreach (array('aceitas|' . APP => MESHMAPPER_INSTALL_PER_DAY, 'aceitas' => MESHMAPPER_TOTAL_PER_DAY) as $what => $max) {
        $quota($what, $max - 1);
        check(req('/meshmapper_upload.php', batch($two))[0] === 429 && $cells() === $before, "Limite $what");
        check((int)$db->query("SELECT SUM(n) FROM outcome WHERE what = 'refused_limit'")->fetchColumn() === ++$limited, "Contagem do limite $what");
        $quota($what, 0);
    }
    check(send($two) === array(2, 0, 0), 'O lote recusado pelo limite entra inteiro depois');
    // Mesh Analyzer (Android e PC) grava no mesmo banco: o rótulo da versão diz qual app enviou; cliente desconhecido conta como o Mapper
    check(meshmapper_app('0.1.0') === '0.1' && meshmapper_app('0.1.0', 'meshmapper') === '0.1', 'Mapper sem prefixo');
    check(meshmapper_app('0.1.0', 'mesh-android') === 'android:0.1' && meshmapper_app('0.7.8', 'mesh-pc') === 'pc:0.7', 'Prefixo do Mesh Analyzer');
    check(meshmapper_app('0.1.0', 'outro') === '0.1' && meshmapper_app('0.1.0', array('x')) === '0.1' && meshmapper_app('x', 'mesh-pc') === '', 'Cliente ou versão inválidos');
    // as versões inventadas do teste do teto lotaram a contagem de hoje, e com ela cheia a versão nova perde o rótulo
    $db->exec("DELETE FROM outcome WHERE app LIKE '9.%'");
    $mesh = json_encode(array('schema' => 1, 'install_id' => OUTRO, 'app_version' => '0.1.0', 'client' => 'mesh-android', 'samples' => array(sample(array('lat' => 32)))));
    [$c, , $b] = req('/meshmapper_upload.php', $mesh);
    check($c === 200 && json_decode($b, true)['accepted'] === 1, "Envio do Mesh Analyzer Android: $c $b");
    check((int)$db->query("SELECT COUNT(*) FROM cover WHERE app = 'android:0.1'")->fetchColumn() === 1
        && (int)$db->query("SELECT SUM(n) FROM outcome WHERE app = 'android:0.1' AND what = 'accepted'")->fetchColumn() === 1, 'Rótulo do Mesh Analyzer no banco');
    $quota('instalacoes|7f000001', MESHMAPPER_IP_INSTALLS);
    check(req('/meshmapper_upload.php', batch(array(sample()), substr(APP, 0, -2) . 'ff'))[0] === 429, 'Instalações demais no IP');
    check(send(array(sample())) === array(0, 1, 0), 'Instalação já conhecida continua');
    $quota('ip|7f000001', MESHMAPPER_IP_PER_DAY);
    check(req('/meshmapper_upload.php', batch(array(sample())))[0] === 429, 'Limite por IP');
    check(meshmapper_net('2001:db8:1:2::1') === meshmapper_net('2001:db8:1:2:ffff::9'), 'IPv6 no mesmo /64');
    check(meshmapper_net('2001:db8:1:3::1') !== meshmapper_net('2001:db8:1:2::1'), 'IPv6 em outro /64');
    check(meshmapper_net('::ffff:10.0.0.1') === meshmapper_net('10.0.0.1'), 'IPv4 mapeado');
    // aviso de versão nova: o app lê play.code
    [$c, , $b] = req('/update.php?product=meshmapper');
    $play = json_decode($b, true)['play'] ?? array();
    check($c === 200 && is_int($play['code'] ?? null) && ($play['url'] ?? '') === 'https://play.google.com/store/apps/details?id=com.pt2vhf.meshmapper', 'Versão do Play');
    echo "ok\n";
} catch (Throwable $e) {
    $fail = $e->getMessage();
    fwrite(STDERR, "FALHOU: $fail\n");
} finally {
    exec('pkill -P ' . (int)proc_get_status($proc)['pid']); // os workers não caem junto com o processo principal
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
exit($fail === null ? 0 : 1);
