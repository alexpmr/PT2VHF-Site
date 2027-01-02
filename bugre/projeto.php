<?php
/**
 * Link curto do configurador: pt2vhf.com/bugre/<nome> abre o carro salvo com esse nome.
 *
 * GET  ?nome=<nome>                       redireciona para /bugre/#v=1&… (a regra está no .htaccess da raiz do site)
 * POST {"nome": "...", "projeto": "v=1&…"} grava. Um nome usado nunca é sobrescrito.
 *
 * Cada projeto é um arquivo fora de public_html: ../pt2vhf-private-data/bugre-projetos/<nome>.json
 * (para apagar um link, basta apagar o arquivo). Do IP fica só um hash com chave que muda a cada dia.
 */
declare(strict_types=1);

const NOME = '/^[a-z0-9](?:[a-z0-9-]{1,38})[a-z0-9]$/D';
const PROJETO = '/^v=1(?:&[A-Za-z]{2,16}=[A-Za-z0-9._%+-]{1,90}){0,60}$/D';
const RESERVADOS = array('css', 'js', 'img', 'api', 'admin', 'index', 'projeto', 'projetos', 'bugre', 'pt2vhf', 'login', 'null', 'undefined');
const POR_PESSOA = 30;   // links por dia, por endereço IP
const POR_DIA = 500;     // links por dia, no total
const NO_TOTAL = 20000;  // links guardados

function dados(): string {
    $env = getenv('PT2VHF_PRIVATE_DIR');
    return (is_string($env) && $env !== '' ? rtrim($env, '/') : dirname(__DIR__, 2) . '/pt2vhf-private-data') . '/bugre-projetos';
}
function responder(int $http, array $r): void {
    http_response_code($http);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($r);
    exit;
}
/** Projeto gravado, ou null. */
function ler(string $nome): ?string {
    $r = json_decode((string)@file_get_contents(dados() . "/$nome.json"), true);
    return is_array($r) && is_string($r['projeto'] ?? null) && preg_match(PROJETO, $r['projeto']) ? $r['projeto'] : null;
}
/** Primeiro nome livre a partir do pedido: nome-2, nome-3… */
function livre(string $nome): string {
    for ($i = 2; $i < 100; $i++) {
        $n = rtrim(substr($nome, 0, 37), '-') . "-$i";
        if (!file_exists(dados() . "/$n.json")) return $n;
    }
    return '';
}

header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('X-Content-Type-Options: nosniff');
$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodo === 'GET' || $metodo === 'HEAD') {
    $nome = strtolower(is_string($_GET['nome'] ?? null) ? $_GET['nome'] : '');
    $projeto = preg_match(NOME, $nome) ? ler($nome) : null;
    if ($projeto !== null) { header("Location: /bugre/#$projeto", true, 302); exit; }
    http_response_code(404);
    header('Content-Type: text/html; charset=utf-8');
    echo '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Link não encontrado</title>'
        . '<body style="margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;box-sizing:border-box;text-align:center;font:18px/1.45 Kanit,system-ui,sans-serif;background:#e6edf6;color:#173a66">'
        . '<h1 style="margin:0;font-size:26px;font-weight:500">Não há nenhum Bugre com este nome</h1><p style="margin:0">Confira se o endereço foi copiado inteiro.</p>'
        . '<a href="/bugre/" style="padding:12px 20px;border-radius:24px;background:#173a66;color:#fff;text-decoration:none">Montar um Bugre</a>';
    exit;
}
if ($metodo !== 'POST') { header('Allow: GET, HEAD, POST'); responder(405, array('erro' => 'metodo')); }

// Só a própria página grava: o navegador manda a origem em todo POST, e JSON de outro site exige uma permissão que não damos
$origem = parse_url((string)($_SERVER['HTTP_ORIGIN'] ?? ''));
$host = is_array($origem) ? ($origem['host'] ?? '') . (isset($origem['port']) ? ':' . $origem['port'] : '') : '';
if ($host === '' || strcasecmp($host, (string)($_SERVER['HTTP_HOST'] ?? '')) !== 0 || stripos((string)($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json') !== 0) responder(403, array('erro' => 'origem'));
$corpo = (string)file_get_contents('php://input', false, null, 0, 4097);
$in = strlen($corpo) > 4096 ? null : json_decode($corpo, true, 4);
$nome = is_array($in) && is_string($in['nome'] ?? null) ? $in['nome'] : '';
$projeto = is_array($in) && is_string($in['projeto'] ?? null) ? $in['projeto'] : '';
if (!preg_match(NOME, $nome) || strpos($nome, '--') !== false) responder(400, array('erro' => 'nome'));
if (strlen($projeto) > 2000 || !preg_match(PROJETO, $projeto)) responder(400, array('erro' => 'projeto'));
if (in_array($nome, RESERVADOS, true)) responder(409, array('erro' => 'usado', 'livre' => "meu-$nome"));

$dir = dados();
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) responder(503, array('erro' => 'gravar'));
// Um pedido por vez: o limite e a gravação não se misturam com os de outra pessoa
$fh = @fopen(dirname($dir) . '/bugre-projetos-limites.json', 'c+');
if (!$fh || !flock($fh, LOCK_EX)) responder(503, array('erro' => 'gravar'));
if (file_exists("$dir/$nome.json")) {
    if (ler($nome) === $projeto) responder(200, array('nome' => $nome)); // o mesmo carro com o mesmo nome: já está salvo
    responder(409, array('erro' => 'usado', 'livre' => livre($nome)));
}
$l = json_decode((string)stream_get_contents($fh), true);
if (!is_array($l)) $l = array('total' => count(glob("$dir/*.json") ?: array()));
$hoje = gmdate('Y-m-d');
if (($l['dia'] ?? '') !== $hoje) $l = array('dia' => $hoje, 'chave' => bin2hex(random_bytes(32)), 'hoje' => 0, 'ips' => array(), 'total' => (int)($l['total'] ?? 0));
$ip = substr(hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? ''), $l['chave']), 0, 16);
if (($l['ips'][$ip] ?? 0) >= POR_PESSOA || $l['hoje'] >= POR_DIA || $l['total'] >= NO_TOTAL) responder(429, array('erro' => 'limite'));

$arquivo = "$dir/$nome.json";
$texto = json_encode(array('projeto' => $projeto, 'criado' => gmdate('c')));
$novo = @fopen($arquivo, 'x'); // 'x' falha se o arquivo existir
if (!$novo) responder(503, array('erro' => 'gravar'));
$ok = fwrite($novo, $texto) === strlen($texto);
$ok = fclose($novo) && $ok;
if (!$ok) { @unlink($arquivo); responder(503, array('erro' => 'gravar')); }
$l['ips'][$ip] = ($l['ips'][$ip] ?? 0) + 1;
$l['hoje']++;
$l['total']++;
rewind($fh);
ftruncate($fh, 0);
fwrite($fh, json_encode($l));
fflush($fh);
flock($fh, LOCK_UN);
responder(201, array('nome' => $nome));
