<?php
/**
 * PT2VHF — cadastro privado do usuário de um app (indicativo + e-mail), feito pelo próprio app no primeiro uso.
 *
 *   POST register.php  product=sat-android&call=PY2XYZ&email=fulano@example.com[&lang=pt]
 *   → {"status":"ok"} (novo ou atualizado) | {"status":"dup"} (nada mudou) | {"status":"erro"} (HTTP 400/429/503)
 *
 * O indicativo público (mapa de estações por país) continua indo pelo update.php?product=<produto>&call=, como nos
 * outros apps. Aqui fica só o vínculo indicativo ↔ e-mail, que nunca é publicado: arquivo
 * pt2vhf-private-data/users.json (fora de public_html, preservado em deploys), uma entrada por indicativo com
 * e-mail, idioma e datas da primeira e da última alteração. Trocar o e-mail no app substitui o anterior.
 * Nenhum IP é gravado: o limite por IP usa HMAC com chave diária, como em stations_lib.php.
 * Para ler: hPanel > Gerenciador de arquivos > pt2vhf-private-data/users.json.
 */
declare(strict_types=1);
require_once __DIR__ . '/stations_lib.php';

const PT2VHF_USERS_PRODUCTS = array('sat-android');
const PT2VHF_USERS_PER_IP_DAY = 10;   // cadastros novos ou alterados por IP por dia
const PT2VHF_USERS_PER_DAY = 500;     // idem, total por dia
const PT2VHF_USERS_MAX = 50000;       // teto de indicativos por produto

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex');

function pt2vhf_users_reply(int $code, string $status): void {
    http_response_code($code);
    echo json_encode(array('status' => $status));
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    pt2vhf_users_reply(405, 'erro');
}
$product = (string)($_POST['product'] ?? '');
if (!in_array($product, PT2VHF_USERS_PRODUCTS, true)) pt2vhf_users_reply(400, 'erro');
$call = pt2vhf_station_normalize($_POST['call'] ?? null);
if ($call === null) pt2vhf_users_reply(400, 'erro');
$email = strtolower(trim((string)($_POST['email'] ?? '')));
if ($email === '' || strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL)) pt2vhf_users_reply(400, 'erro');
$lang = strtolower(substr(trim((string)($_POST['lang'] ?? '')), 0, 2));
if (!preg_match('/^[a-z]{2}$/D', $lang)) $lang = '';

$dir = dirname(__DIR__) . '/pt2vhf-private-data';
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) pt2vhf_users_reply(503, 'erro');
$fh = @fopen($dir . '/users.json', 'c+');
if ($fh === false) pt2vhf_users_reply(503, 'erro');
$status = 'erro';
$code = 503;
try {
    if (!flock($fh, LOCK_EX)) throw new RuntimeException('lock');
    $raw = stream_get_contents($fh);
    $data = trim((string)$raw) === '' ? array('schema' => 1, 'products' => array(), 'limits' => array())
                                      : json_decode((string)$raw, true);
    // Arquivo inválido: nunca sobrescrever.
    if (!is_array($data) || ($data['schema'] ?? null) !== 1 || !is_array($data['products'] ?? null)) throw new RuntimeException('dados');
    if (!is_array($data['products'][$product] ?? null)) $data['products'][$product] = array();
    $row = $data['products'][$product][$call] ?? null;
    $now = gmdate('Y-m-d\TH:i:s\Z');
    if (is_array($row) && ($row['email'] ?? '') === $email) {
        $status = 'dup';
        $code = 200;
    } else {
        $today = gmdate('Y-m-d');
        $limits = is_array($data['limits'] ?? null) ? $data['limits'] : array();
        if (($limits['day'] ?? '') !== $today || !is_string($limits['key'] ?? null)) {
            $limits = array('day' => $today, 'key' => bin2hex(random_bytes(32)), 'total' => 0, 'ip' => array());
        }
        $ipKey = substr(hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? ''), $limits['key']), 0, 16);
        if (($limits['ip'][$ipKey] ?? 0) >= PT2VHF_USERS_PER_IP_DAY || ($limits['total'] ?? 0) >= PT2VHF_USERS_PER_DAY
            || (!is_array($row) && count($data['products'][$product]) >= PT2VHF_USERS_MAX)) {
            $status = 'erro';
            $code = 429;
        } else {
            $limits['ip'][$ipKey] = ($limits['ip'][$ipKey] ?? 0) + 1;
            $limits['total'] = ($limits['total'] ?? 0) + 1;
            $data['limits'] = $limits;
            $data['products'][$product][$call] = array(
                'email' => $email, 'lang' => $lang !== '' ? $lang : (is_array($row) ? (string)($row['lang'] ?? '') : ''),
                'first' => is_array($row) ? (string)($row['first'] ?? $now) : $now, 'updated' => $now);
            $json = json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
            if (!is_string($json)) throw new RuntimeException('json');
            rewind($fh);
            ftruncate($fh, 0);
            fwrite($fh, $json);
            fflush($fh);
            $status = 'ok';
            $code = 200;
        }
    }
} catch (Throwable $e) {
    $status = 'erro';
    $code = 503;
} finally {
    @flock($fh, LOCK_UN);
    fclose($fh);
}
pt2vhf_users_reply($code, $status);
