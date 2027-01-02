<?php
/**
 * Link curto do configurador do Bugre (bugre/projeto.php).
 * Uso: php scripts/test_bugre_projeto.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) throw new RuntimeException($message);
    echo "ok $message\n";
}
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-bugre-' . getmypid();
$public = "$tmp/public_html";
$dir = "$tmp/pt2vhf-private-data/bugre-projetos";
mkdir("$public/bugre", 0700, true);
copy("$root/bugre/projeto.php", "$public/bugre/projeto.php");
$port = random_int(30001, 50000);
putenv('PHP_CLI_SERVER_WORKERS=6'); // pedidos simultâneos de verdade
$proc = proc_open(array(PHP_BINARY, '-S', "127.0.0.1:$port", '-t', $public),
    array(0 => array('pipe', 'r'), 1 => array('file', "$tmp/web.log", 'w'), 2 => array('file', "$tmp/web.log", 'a')), $pipes);
register_shutdown_function(static function () use ($proc): void { proc_terminate($proc); });
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);

/** [código HTTP, Location, corpo] */
function req(string $query, ?string $body = null, ?string $origin = 'self', string $type = 'application/json'): array {
    global $port;
    $h = $body === null ? '' : "Content-Type: $type\r\n" . ($origin === null ? '' : 'Origin: ' . ($origin === 'self' ? "http://127.0.0.1:$port" : $origin) . "\r\n");
    $o = array('method' => $body === null ? 'GET' : 'POST', 'follow_location' => 0, 'ignore_errors' => true, 'header' => $h);
    if ($body !== null) $o['content'] = $body;
    $res = (string)@file_get_contents("http://127.0.0.1:$port/bugre/projeto.php$query", false, stream_context_create(array('http' => $o)));
    $loc = '';
    foreach ($http_response_header ?? array() as $x) if (stripos($x, 'Location:') === 0) $loc = trim(substr($x, 9));
    preg_match('~ (\d{3})~', $http_response_header[0] ?? '', $m);
    return array((int)($m[1] ?? 0), $loc, $res);
}
function salvar(string $nome, string $projeto, ?string $origin = 'self'): array {
    $r = req('', json_encode(array('nome' => $nome, 'projeto' => $projeto)), $origin);
    return array($r[0], json_decode($r[2], true));
}
const A = 'v=1&paint=b3202a&wheel=fuchs&plate=meu_150&luz=noite.farol&aberto=lid';
const B = 'v=1&paint=2f6b46';

check(req('?nome=meu-bugre')[0] === 404, 'nome que não existe');
check(salvar('meu-bugre', A) === array(201, array('nome' => 'meu-bugre')), 'grava');
check(array_slice(req('?nome=meu-bugre'), 0, 2) === array(302, '/bugre/#' . A), 'abre o carro');
check(req('?nome=MEU-Bugre')[1] === '/bugre/#' . A, 'maiúsculas no endereço');
check(salvar('meu-bugre', A)[0] === 200, 'mesmo carro e mesmo nome não é erro');
check(salvar('meu-bugre', B) === array(409, array('erro' => 'usado', 'livre' => 'meu-bugre-2')), 'nome usado não é sobrescrito e vem sugestão');
check(req('?nome=meu-bugre')[1] === '/bugre/#' . A, 'o primeiro carro continua lá');
check(salvar('admin', B)[0] === 409, 'nome reservado');
foreach (array('ab', '../x', 'a/b/c', "abc\n", '-abc', 'abc-', 'a--b', 'ABC', 'açaí', str_repeat('a', 41), '') as $n) check(salvar($n, B)[0] === 400, 'recusa o nome ' . json_encode($n));
foreach (array('', 'v=2', "v=1\r\nX-Mau: 1", 'v=1&paint=<script>', '//mau.example', 'v=1&a=b#c', 'v=1' . str_repeat('&paint=' . str_repeat('a', 80), 40)) as $i => $p) check(salvar("ruim-$i", $p)[0] === 400, "recusa o projeto $i");
check(salvar('outro-site', B, 'https://mau.example')[0] === 403, 'recusa outro site');
check(salvar('sem-origem', B, null)[0] === 403, 'recusa sem origem');
check(req('', 'nome=abc&projeto=v=1', 'self', 'application/x-www-form-urlencoded')[0] === 403, 'recusa formulário comum');
check(req('', '{"nome":["x"],"projeto":{"a":1}}')[0] === 400, 'recusa tipos errados');
check(req('', str_repeat('x', 9000))[0] === 400, 'recusa corpo grande');
foreach (array('?nome=../bugre-projetos-limites', '?nome[]=x', '', '?nome=' . str_repeat('a', 500)) as $q) check(req($q)[0] === 404, "consulta estranha $q");

// Vinte pedidos ao mesmo tempo pelo mesmo nome: só um ganha
$mh = curl_multi_init();
$hs = array();
for ($i = 0; $i < 20; $i++) {
    $c = curl_init("http://127.0.0.1:$port/bugre/projeto.php");
    curl_setopt_array($c, array(CURLOPT_RETURNTRANSFER => true, CURLOPT_POSTFIELDS => json_encode(array('nome' => 'corrida', 'projeto' => "v=1&steerD=$i")),
        CURLOPT_HTTPHEADER => array('Content-Type: application/json', "Origin: http://127.0.0.1:$port")));
    curl_multi_add_handle($mh, $c);
    $hs[] = $c;
}
do { curl_multi_exec($mh, $vivos); curl_multi_select($mh, .1); } while ($vivos);
$n = array_count_values(array_map(static fn($c): int => (int)curl_getinfo($c, CURLINFO_HTTP_CODE), $hs));
check(($n[201] ?? 0) === 1 && ($n[409] ?? 0) === 19, 'corrida pelo mesmo nome');

$l = json_decode((string)file_get_contents(dirname($dir) . '/bugre-projetos-limites.json'), true);
check($l['total'] === 2 && $l['hoje'] === 2, 'só conta o que gravou');
check(strpos(json_encode($l), '127.0.0.1') === false, 'não guarda o IP');
for ($i = 2; $i < 30; $i++) if (salvar("carro-$i", B)[0] !== 201) check(false, "gravação $i");
check(salvar('um-a-mais', B) === array(429, array('erro' => 'limite')), 'limite por pessoa');
check(req('?nome=carro-5')[0] === 302, 'abrir continua funcionando no limite');
echo "bugre/projeto.php: tudo certo\n";
