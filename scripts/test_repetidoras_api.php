<?php
/**
 * API do PT2VHF Repetidoras (repetidoras-api/*.php) contra um MySQL/MariaDB de teste, sem SMTP (o mail() do PHP grava as
 * mensagens num arquivo). O banco precisa ter o esquema de alexpmr/repetidoras (banco/esquema.sql) e pelo menos uma
 * repetidora. Conexão pelas variáveis DB_HOST (host:porta), DB_NAME, DB_USER e DB_PASSWORD.
 * Uso: DB_HOST=127.0.0.1:3306 DB_NAME=rep DB_USER=rep DB_PASSWORD=... php scripts/test_repetidoras_api.php
 */
declare(strict_types=1);

function check(bool $ok, string $message): void {
    if (!$ok) { fwrite(STDERR, "FALHOU: $message\n"); exit(1); }
}
foreach (array('DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD') as $k) check(getenv($k) !== false, "Defina $k");
$root = dirname(__DIR__);
$tmp = sys_get_temp_dir() . '/pt2vhf-rep-api-' . getmypid();
$public = $tmp . '/public_html';
$private = $tmp . '/pt2vhf-private-data';
$box = $tmp . '/mails';
foreach (array($public . '/repetidoras-api', $private, $box) as $d) check(@mkdir($d, 0700, true) || is_dir($d), "Criar $d");
copy($root . '/mail_lib.php', $public . '/mail_lib.php');
foreach (glob($root . '/repetidoras-api/*.php') as $f) copy($f, $public . '/repetidoras-api/' . basename($f));
// Credenciais pelo arquivo privado (como na Hostinger), não pelo ambiente do servidor de teste.
file_put_contents($private . '/repetidoras-db.env', "# teste\nDB_HOST=" . getenv('DB_HOST') . "\nDB_NAME=" . getenv('DB_NAME')
    . "\nDB_USER=" . getenv('DB_USER') . "\nDB_PASSWORD='" . getenv('DB_PASSWORD') . "'\n");
$sendmail = $tmp . '/sendmail.sh';
file_put_contents($sendmail, "#!/bin/sh\ncat > \"$box/\$(date +%s%N).eml\"\n");
chmod($sendmail, 0700);

$port = random_int(30001, 50000);
$env = array('PATH' => getenv('PATH'));
$proc = proc_open(array(PHP_BINARY, '-d', 'sendmail_path=' . $sendmail, '-S', '127.0.0.1:' . $port, '-t', $public),
    array(0 => array('pipe', 'r'), 1 => array('file', $tmp . '/web.log', 'w'), 2 => array('file', $tmp . '/web.log', 'a')), $pipes, null, $env);
for ($i = 0; $i < 50 && !@fsockopen('127.0.0.1', $port); $i++) usleep(100000);

/** Chama a API; devolve [status HTTP, JSON]. */
function api(string $metodo, string $caminho, ?array $corpo = null, string $token = '', string $ua = 'PT2VHF-Repetidoras/0.3.0'): array {
    global $port;
    $h = "Content-Type: application/json\r\nUser-Agent: $ua\r\n" . ($token !== '' ? "Authorization: Bearer $token\r\n" : '');
    $ctx = stream_context_create(array('http' => array('method' => $metodo, 'ignore_errors' => true, 'header' => $h,
        'content' => $corpo === null ? '' : json_encode($corpo))));
    $raw = (string)@file_get_contents("http://127.0.0.1:$port/repetidoras-api/$caminho", false, $ctx);
    preg_match('#^HTTP/\S+ (\d+)#', $http_response_header[0] ?? '', $m);
    return array((int)($m[1] ?? 0), json_decode($raw, true));
}
function ultimo_codigo(string $box): string {
    $files = glob($box . '/*.eml') ?: array();
    sort($files);
    $body = (string)file_get_contents((string)end($files));
    check(preg_match('/^\s+(\d{6})\s*$/m', $body, $m) === 1, 'Código no e-mail');
    return $m[1];
}
/** Corpo do e-mail mais novo cujo assunto contém $trecho ('' se não houver). */
function email_com_assunto(string $box, string $trecho): string {
    $fs = glob($box . '/*.eml') ?: array();
    rsort($fs);
    foreach ($fs as $f) {
        $raw = (string)file_get_contents($f);
        $assunto = (string)(iconv_mime_decode_headers($raw, ICONV_MIME_DECODE_CONTINUE_ON_ERROR, 'UTF-8')['Subject'] ?? '');
        if (strpos($assunto, $trecho) !== false) return quoted_printable_decode($raw);
    }
    return '';
}
function entrar(string $call, string $email): string {
    global $box;
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => $call, 'email' => $email));
    check($s === 200 && ($r['ok'] ?? false) === true, "pedir_codigo $call: $s " . json_encode($r));
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('indicativo' => $call, 'codigo' => ultimo_codigo($box)));
    check($s === 200 && strlen($r['token'] ?? '') === 64, "confirmar_codigo $call: $s " . json_encode($r));
    return $r['token'];
}

try {
    [$host, $dbPort] = array_pad(explode(':', (string)getenv('DB_HOST')), 2, '3306');
    $pdo = new PDO("mysql:host=$host;port=$dbPort;dbname=" . getenv('DB_NAME') . ';charset=utf8mb4', getenv('DB_USER'), getenv('DB_PASSWORD'),
        array(PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC));
    $sufixo = strtoupper(substr(bin2hex(random_bytes(3)), 0, 4));
    $A = "PY2A$sufixo"; $B = "PY2B$sufixo"; $C = "PY2C$sufixo"; $D = "PY2D$sufixo"; $E = "PY2E$sufixo"; $F = "PY2F$sufixo";
    $anatel = $pdo->prepare('INSERT IGNORE INTO indicativos_anatel (indicativo, atualizado_em) VALUES (?, CURDATE())');
    foreach (array($A, $B, $C, $D, $E, $F) as $call) $anatel->execute(array($call)); // licenciados de mentira para o teste

    // 2) entrada com código por e-mail
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => $A, 'email' => 'a@example.com'));
    check($s === 200, 'pedir código A');
    $codigo = ultimo_codigo($box);
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('indicativo' => $A, 'codigo' => $codigo === '000000' ? '111111' : '000000'));
    check($s === 400 && $r['erro'] === 'codigo_errado', 'Código errado recusado');
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('indicativo' => strtolower($A), 'codigo' => $codigo));
    check($s === 200 && $r['indicativo'] === $A && $r['papel'] === 'usuario', 'Código certo: ' . json_encode($r));
    $tA = $r['token'];
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('indicativo' => $A, 'codigo' => $codigo));
    check($s === 400 && $r['erro'] === 'codigo_expirado', 'Código não vale duas vezes');
    $st = $pdo->prepare('SELECT token_hash FROM usuarios WHERE indicativo = ?');
    $st->execute(array($A));
    check($st->fetchColumn() === hash('sha256', $tA), 'Banco guarda só o SHA-256 do token');
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => $A, 'email' => 'outro@example.com'));
    check($s === 409 && $r['erro'] === 'email_diferente', 'Indicativo confirmado não troca de e-mail');
    $tB = entrar($B, 'b@example.com'); $tC = entrar($C, 'c@example.com'); $tD = entrar($D, 'd@example.com');
    $pdo->prepare("UPDATE usuarios SET papel = 'admin' WHERE indicativo = ?")->execute(array($D));

    // 1) lista: só o app, só com login, e com limite por conta
    [$s, $r] = api('GET', 'lista.php', null, $tA, 'Mozilla/5.0');
    check($s === 403 && $r['erro'] === 'app', "Navegador recusado: $s");
    [$s, $r] = api('GET', 'lista.php');
    check($s === 401 && $r['erro'] === 'token', "Sem login: $s");
    [$s, $r] = api('GET', 'lista.php', null, $tA);
    check($s === 200 && count($r['repetidoras']) > 0 && preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/', $r['agora']), "lista: $s");
    $rep = null;
    foreach ($r['repetidoras'] as $x) if (!$x['removida']) { $rep = $x; break; }
    check($rep !== null && isset($rep['num'], $rep['rx'], $rep['tx'], $rep['lat'], $rep['uf']) && array_key_exists('tom', $rep), 'Formato da repetidora');
    $agora = $r['agora'];
    [$s, $r] = api('GET', 'lista.php?desde=' . rawurlencode($agora), null, $tA);
    check($s === 200 && $r['repetidoras'] === array(), 'Incremental sem mudanças vem vazio');
    [$s, $r] = api('GET', 'lista.php?desde=' . rawurlencode($agora), null, $tA);
    check($s === 429 && $r['erro'] === 'limite', "Incremental repetido em 5 min: $s");
    [$s, $r] = api('GET', 'lista.php?desde=ontem', null, $tB);
    check($s === 400 && $r['erro'] === 'desde', 'desde inválido');
    [$s, $r] = api('GET', 'lista.php?desde=2020-01-01T00:00:00.000Z', null, $tA);
    check($s === 200 && count($r['repetidoras']) > 0, "desde antigo conta como completo: $s");
    [$s] = api('GET', 'lista.php', null, $tA);
    check($s === 200, "Terceiro download completo: $s");
    [$s, $r] = api('GET', 'lista.php', null, $tA);
    check($s === 429 && $r['erro'] === 'limite', "Quarto download completo em 24 h: $s");
    $log = (string)@file_get_contents($private . '/repetidoras-downloads.jsonl');
    check(substr_count($log, '"indicativo":"' . $A . '"') === 3 && strpos($log, '"ip":"127.0.0.1"') !== false, 'Registro dos downloads completos');
    $tE = entrar($E, 'e@example.com');
    $pdo->prepare('UPDATE usuarios SET bloqueado = 1 WHERE indicativo = ?')->execute(array($E));
    [$s, $r] = api('GET', 'lista.php', null, $tE);
    check($s === 403 && $r['erro'] === 'bloqueado', "Indicativo bloqueado: $s");
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => $F, 'email' => 'f@example.com'));
    check($s === 429 && $r['erro'] === 'limite', "Sexto código do mesmo IP na hora: $s");

    // 3) verificação vale na hora e aparece na sincronização incremental
    [$s, $r] = api('POST', 'verificar.php', array('num' => $rep['num'], 'resultado' => 'no_ar'));
    check($s === 401, 'Sem token: 401');
    [$s, $r] = api('POST', 'verificar.php', array('num' => $rep['num'], 'resultado' => 'no_ar', 'tom_usado' => '88,5'), $tA);
    check($s === 200 && $r['repetidora']['situacao'] === 'no_ar' && $r['repetidora']['verificada_em'] !== null, 'Verificação: ' . json_encode($r));
    $m = email_com_assunto($box, 'aferição registrada');
    check(strpos($m, 'NO AR') !== false && strpos($m, 'com subtom 88,5 Hz') !== false && strpos($m, 'Subtom: ') !== false, 'Quem aferiu recebe o agradecimento com a ficha');
    [$s, $r] = api('POST', 'verificar.php', array('num' => $rep['num'], 'resultado' => 'fora_do_ar'), $tA);
    check($s === 429, 'Relato repetido em 10 min');
    usleep(5000);
    [$s, $r] = api('GET', 'lista.php?desde=' . rawurlencode($agora), null, $tB);
    check($s === 200 && count($r['repetidoras']) === 1 && $r['repetidoras'][0]['num'] === $rep['num'], 'Incremental traz a verificada');

    // 4) subtom vale na hora (regra do Alex, 17/12/2026); o resto fica pendente até um administrador decidir
    $novoTom = ($rep['tom'] ?? 0) == 123.0 ? '127.3' : '123.0';
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'tom', 'valor' => $novoTom), $tA);
    check($s === 200 && $r['historico']['situacao'] === 'aplicada' && (float)$r['repetidora']['tom'] === (float)$novoTom, 'Subtom vale na hora: ' . json_encode($r));
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'dcs', 'valor' => '023'), $tA);
    check($s === 200 && $r['historico']['situacao'] === 'pendente', 'Sugestão pendente: ' . json_encode($r));
    $hid = $r['historico']['historico_id'];
    $m = email_com_assunto($box, 'recebemos sua sugestão');
    check($m !== '' && strpos($m, 'Indicativo: ' . $rep['indicativo']) !== false && strpos($m, 'Cidade: ') !== false, 'Autor recebe "recebemos sua sugestão" com a ficha');
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'dcs', 'valor' => '023'), $tB);
    check($s === 409 && $r['erro'] === 'pendente', 'Sugestão igual pendente não duplica');
    // pendente só aparece para os gestores e para quem sugeriu (Alex, 17/12)
    [$s, $r] = api('GET', 'pendentes.php?num=' . $rep['num']);
    check($s === 200 && $r['pendentes'] === array(), 'Pendentes sem login: nenhuma');
    [$s, $r] = api('GET', 'pendentes.php?num=' . $rep['num'], null, $tB);
    check($s === 200 && $r['pendentes'] === array(), 'Pendentes de outro usuário não aparecem');
    [$s, $r] = api('GET', 'pendentes.php?num=' . $rep['num'], null, $tA);
    check($s === 200 && $r['pendentes'][0]['historico_id'] === $hid, 'Autor vê a própria pendente');
    [$s, $r] = api('GET', 'pendentes.php?num=' . $rep['num'], null, $tD);
    check($s === 200 && $r['pendentes'][0]['historico_id'] === $hid, 'Gestor vê as pendentes');
    [$s, $r] = api('GET', 'historico.php?num=' . $rep['num'], null, $tB);
    check($s === 200 && strpos(json_encode($r), '"estado":"pendente"') === false, 'Histórico de outro usuário sem pendente: ' . json_encode($r));
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => true), $tA);
    check($s === 403 && $r['erro'] === 'propria', 'Não confirma a própria');
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => true), $tB);
    check($s === 200 && $r['historico']['situacao'] === 'pendente' && $r['historico']['sim'] === 1, 'Uma confirmação: segue pendente');
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => true), $tC);
    check($s === 200 && $r['historico']['situacao'] === 'pendente' && $r['historico']['sim'] === 2, 'Duas confirmações da comunidade não aplicam: ' . json_encode($r));
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => true), $tD);
    check($s === 200 && $r['historico']['situacao'] === 'aplicada' && $r['repetidora']['dcs'] === '023', 'Administrador aplica: ' . json_encode($r));
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'uf', 'valor' => 'XX'), $tA);
    check($s === 400 && $r['erro'] === 'valor', 'UF inválida recusada');
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'senha', 'valor' => '1'), $tA);
    check($s === 400 && $r['erro'] === 'campo', 'Campo desconhecido recusado');

    // 5) inclusão nasce oculta; admin aprova sozinho
    $nova = array('indicativo' => $A, 'rx' => '144,9' , 'tx' => '145.5', 'lat' => -15.8, 'lon' => -47.9, 'cidade' => 'Brasília', 'uf' => 'df', 'modo' => 'FM');
    [$s, $r] = api('POST', 'incluir.php', $nova, $tA);
    check($s === 200 && $r['repetidora']['removida'] === true && !isset($r['repetidora']['id']) && $r['repetidora']['indicativo'] === $A && $r['repetidora']['uf'] === 'DF', 'Inclusão pendente: ' . json_encode($r));
    $hid = $r['historico']['historico_id'];
    [$s, $r] = api('POST', 'incluir.php', $nova, $tB);
    check($s === 409 && $r['erro'] === 'existe', 'Inclusão repetida recusada');
    [$s, $r2] = api('POST', 'incluir.php', array_merge($nova, array('cidade' => 'Taguatinga')), $tB);
    check($s === 200, 'Mesmo indicativo e frequências em outra cidade é outra repetidora: ' . json_encode($r2));
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => true), $tD);
    check($s === 200 && $r['historico']['situacao'] === 'aplicada' && $r['repetidora']['removida'] === false, 'Admin aprova: ' . json_encode($r));
    // contraprova: quem incluiu não afere nem confirma; pendentes traz a repetidora completa; lista traz incluida_por
    $numNova = $r['repetidora']['num'];
    check($r['repetidora']['incluida_por'] === $A && $rep['incluida_por'] === null, 'incluida_por: ' . json_encode($r['repetidora']));
    [$s, $rv] = api('POST', 'verificar.php', array('num' => $numNova, 'resultado' => 'no_ar'), $tA);
    check($s === 403 && $rv['erro'] === 'autor', 'Autor não afere a própria inclusão: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'verificar.php', array('num' => $numNova, 'resultado' => 'no_ar'), $tB);
    check($s === 200, 'Outro indicativo afere a inclusão');
    [$s, $rv] = api('GET', 'pendentes.php', null, $tD);
    $pend = null;
    foreach ($rv['pendentes'] as $p) if ($p['acao'] === 'inclusao' && $p['num'] === $r2['repetidora']['num']) $pend = $p;
    check($pend !== null && $pend['repetidora']['lat'] !== null && $pend['repetidora']['tx'] > 0 && $pend['repetidora']['incluida_por'] === $B, 'Pendentes traz a inclusão completa: ' . json_encode($pend));
    [$s, $rv] = api('POST', 'confirmar.php', array('historico_id' => $pend['historico_id'], 'concorda' => true), $tB);
    check($s === 403 && $rv['erro'] === 'autor', 'Autor não confirma a própria inclusão');
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numNova, 'campo' => 'dcs', 'valor' => '025'), $tC);
    [$s, $rv] = api('POST', 'confirmar.php', array('historico_id' => $rv['historico']['historico_id'], 'concorda' => true), $tA);
    check($s === 403 && $rv['erro'] === 'autor', 'Autor não confirma mudança na repetidora que incluiu');

    // radioamadores novos e baixas: só o admin lê (pedido do Alex, 16/12/2026)
    [$s, $rv] = api('GET', 'log_admin.php', null, $tA);
    check($s === 403 && $rv['erro'] === 'admin', 'Log de radioamadores recusado a quem não é admin');
    $pdo->exec("CREATE TABLE IF NOT EXISTS radioamadores_eventos (id INT AUTO_INCREMENT PRIMARY KEY, tipo ENUM('novo','baixa') NOT NULL,
        indicativo VARCHAR(12) NOT NULL, classe CHAR(1) NULL, nome VARCHAR(200) NULL, cidade VARCHAR(80) NULL, uf VARCHAR(5) NULL,
        carga DATE NOT NULL, criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE KEY (tipo, indicativo, carga))");
    $pdo->exec("INSERT IGNORE INTO radioamadores_eventos (tipo, indicativo, classe, nome, cidade, uf, carga) VALUES ('novo', 'PT2ZZZ', 'C', 'Fulano', 'Taguatinga', 'DF', '2026-12-14')");
    [$s, $rv] = api('GET', 'log_admin.php', null, $tD, 'Mozilla/5.0');
    check($s === 200 && $rv['total'] >= 1 && $rv['itens'][0]['indicativo'] === 'PT2ZZZ' && $rv['itens'][0]['tipo'] === 'radioamador_novo' && $rv['itens'][0]['nome'] === 'Fulano'
        && !isset($rv['itens'][0]['cpf_cnpj_mascarado']), 'Admin lê o log de radioamadores pelo navegador: ' . json_encode($rv));
    [$s, $rv] = api('GET', 'log_admin.php?tipo=radioamador_baixa', null, $tD);
    check($s === 200 && $rv['total'] === 0, 'Filtro por tipo');
    [$s, $rv] = api('GET', 'log_admin.php?tipo=x', null, $tD);
    check($s === 400 && $rv['erro'] === 'tipo', 'Tipo inválido');
    [$s, $rv] = api('GET', 'log_admin.php');
    check($s === 401, 'Log reservado sem token');
    // boas-vindas aos novos radioamadores do mês (item 63 do app): só indicativo, sem quem trocou de indicativo
    [$s, $rv] = api('GET', 'novatos.php');
    check($s === 401, 'Novatos sem token');
    [$s, $rv] = api('GET', 'novatos.php', null, $tA, 'Mozilla/5.0');
    check($s === 403 && $rv['erro'] === 'app', 'Novatos só pelo app');
    $hojeBr = (new DateTime('now', new DateTimeZone('America/Sao_Paulo')))->format('Y-m-d');
    $mesPassado = (new DateTime(substr($hojeBr, 0, 7) . '-01'))->modify('-1 day')->format('Y-m-d');
    $pdo->exec('DELETE FROM radioamadores_eventos');
    $ev = $pdo->prepare('INSERT INTO radioamadores_eventos (tipo, indicativo, nome, carga) VALUES (?, ?, ?, ?)');
    $an = $pdo->prepare("INSERT INTO anatel_radioamador (tipo_identificacao, cpf_cnpj_mascarado, nome_entidade, indicativo, atualizado_em) VALUES (?, ?, ?, ?, CURDATE())");
    foreach (array(
        array('PU9NVB', 'Novata Um', 'CPF', '***.111.***-**', $hojeBr), array('PU9NVA', 'Novato Dois', 'CPF', '***.222.***-**', $hojeBr),
        array('PU9NVC', 'Trocou Indicativo', 'CPF', '***.333.***-**', $hojeBr), array('PU9NVD', 'Ja Era', 'CPF', '***.444.***-**', $hojeBr),
        array('PU9NVE', 'Clube Novo', 'CNPJ', '**.555.***/****-**', $hojeBr), array('PU9NVF', 'Do Mes Passado', 'CPF', '***.666.***-**', $mesPassado),
    ) as $n) { $ev->execute(array('novo', $n[0], $n[1], $n[4])); $an->execute(array($n[2], $n[3], $n[1], $n[0])); }
    $ev->execute(array('novo', 'PU9NVG', 'Saiu Depois', $hojeBr)); // não está mais na Anatel
    $ev->execute(array('baixa', 'PY9OLD', 'Trocou Indicativo', $hojeBr));
    $an->execute(array('CPF', '***.444.***-**', 'Ja Era', 'PY9OLE'));
    $an->execute(array('CPF', '***.999.***-**', 'Novata Um', 'PY9OLF')); // homônima, com outro CPF: não tira a novata
    [$s, $rv] = api('GET', 'novatos.php', null, $tA);
    check($s === 200 && $rv === array('mes' => substr($hojeBr, 0, 7), 'rodada' => $hojeBr, 'total' => 2,
        'indicativos' => array('PU9NVA', 'PU9NVB'), 'fonte' => 'Anatel'), 'Novatos do mês: ' . json_encode($rv));
    $pdo->exec("DELETE FROM anatel_radioamador WHERE indicativo LIKE 'PU9NV_' OR indicativo LIKE 'PY9OL_'");
    // aba Administração (pedido do Alex, 17/12/2026): base com filtros para gestores e cadastro de gestores pelo admin
    [$s, $rv] = api('GET', 'admin_lista.php', null, $tA, 'Mozilla/5.0');
    check($s === 403 && $rv['erro'] === 'gestor', 'Base completa recusada a quem não é gestor');
    [$s, $rv] = api('GET', 'admin_lista.php');
    check($s === 401, 'Base completa sem token');
    [$s, $rv] = api('POST', 'gestores.php', array('indicativo' => $C, 'gestor' => true), $tA);
    check($s === 403 && $rv['erro'] === 'admin', 'Só o admin cadastra gestores');
    [$s, $rv] = api('POST', 'gestores.php', array('indicativo' => $C, 'gestor' => true), $tD, 'Mozilla/5.0');
    check($s === 200 && $rv['papel'] === 'moderador', 'Admin torna um indicativo gestor: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'gestores.php', array('indicativo' => $D, 'gestor' => false), $tD);
    check($s === 409 && $rv['erro'] === 'admin', 'Admin não perde o papel por aqui');
    [$s, $rv] = api('POST', 'gestores.php', array('indicativo' => 'PY9QZZ', 'gestor' => true), $tD);
    check($s === 400 && $rv['erro'] === 'indicativo_invalido', 'Gestor novo precisa estar na Anatel');
    [$s, $rv] = api('GET', 'gestores.php', null, $tD);
    $gs = array_column($rv['gestores'] ?? array(), 'papel', 'indicativo');
    check($s === 200 && ($gs[$C] ?? '') === 'moderador' && ($gs[$D] ?? '') === 'admin', 'Lista de gestores: ' . json_encode($rv));
    [$s, $rv] = api('GET', 'admin_lista.php?indicativo=' . $A . '&removidas=1', null, $tC, 'Mozilla/5.0');
    check($s === 200 && $rv['total'] >= 1 && $rv['itens'][0]['indicativo'] === $A && is_array($rv['itens'][0]['pendentes'])
        && $rv['por_pagina'] === 50 && array_key_exists('contato', $rv['itens'][0]), 'Gestor vê a base filtrada: ' . json_encode(array_diff_key($rv, array('itens' => 1))));
    [$s, $rv] = api('GET', 'admin_lista.php?pendentes=1', null, $tC);
    check($s === 200 && count(array_filter($rv['itens'], static function ($i) { return !$i['pendentes']; })) === 0, 'Filtro só com pendentes');
    [$s, $rv] = api('GET', 'admin_lista.php?removidas=so', null, $tC);
    check($s === 200 && count(array_filter($rv['itens'], static function ($i) { return !$i['removida']; })) === 0, 'Filtro só apagadas');
    [$s, $rv] = api('GET', 'admin_lista.php?modo=P25', null, $tC);
    check($s === 400 && $rv['erro'] === 'modo', 'Modo inválido');
    // modo APRS (Alex, 17/12): grafia única e filtro na Administração
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'modo', 'valor' => 'aprs'), $tD);
    check($s === 200 && $rv['repetidora']['modo'] === 'APRS', 'Modo APRS normalizado: ' . json_encode($rv));
    [$s, $rv] = api('GET', 'admin_lista.php?modo=APRS', null, $tC);
    check($s === 200 && count($rv['itens']) >= 1 && $rv['itens'][0]['modo'] === 'APRS', 'Filtro modo APRS: ' . json_encode($rv));
    api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'modo', 'valor' => 'FM'), $tD);
    [$s, $rv] = api('GET', 'admin_lista.php?uf=XX', null, $tC);
    check($s === 400 && $rv['erro'] === 'uf', 'UF inválida');
    // frequência fora do padrão (pedido do Alex, 17/12/2026): filtro e "está certa assim"
    $pdo->prepare("UPDATE repetidoras SET fora_padrao = 'invertida', fora_padrao_motivo = 'saída na entrada' WHERE indicativo = ?")->execute(array($A));
    [$s, $rv] = api('GET', 'admin_lista.php?fora_padrao=1&removidas=1', null, $tC);
    check($s === 200 && $rv['total'] >= 1 && in_array($A, array_column($rv['itens'], 'indicativo'), true)
        && count(array_filter($rv['itens'], static function ($i) { return empty($i['fora_padrao']['categoria']); })) === 0, 'Filtro de frequência fora do padrão: ' . json_encode(array_diff_key($rv, array('itens' => 1))));
    $numFp = array_values(array_filter($rv['itens'], static function ($i) use ($A) { return $i['indicativo'] === $A; }))[0]['num'];
    $pdo->prepare("UPDATE repetidoras SET fora_padrao = 'invertida', fora_padrao_motivo = 'saída na entrada' WHERE id = ?")->execute(array($numFp));
    [$s, $rv] = api('POST', 'fora_padrao.php', array('num' => $numFp), $tA);
    check($s === 403 && $rv['erro'] === 'gestor', 'Só gestor descarta a marca');
    [$s, $rv] = api('POST', 'fora_padrao.php', array('num' => $numFp, 'comentario' => 'conferido'), $tC);
    check($s === 200, 'Gestor marca como certa: ' . json_encode($rv));
    $st = $pdo->prepare('SELECT fora_padrao, fora_padrao_motivo FROM repetidoras WHERE id = ?'); $st->execute(array($numFp)); $fp = $st->fetch();
    check($fp['fora_padrao'] === 'descartada' && $fp['fora_padrao_motivo'] === 'saída na entrada', 'Descartada mantém o motivo: ' . json_encode($fp));
    check((int)$pdo->query("SELECT COUNT(*) FROM historico WHERE campo = 'fora_padrao' AND repetidora_id = $numFp")->fetchColumn() === 1, 'Descarte vai para o histórico');
    [$s, $rv] = api('POST', 'fora_padrao.php', array('num' => $numFp), $tC);
    check($s === 409 && $rv['erro'] === 'sem_marca', 'Sem marca para descartar');
    [$s, $rv] = api('POST', 'gestores.php', array('indicativo' => $C, 'gestor' => false), $tD);
    check($s === 200 && $rv['papel'] === 'usuario', 'Admin tira o papel de gestor');
    [$s, $rv] = api('GET', 'admin_lista.php', null, $tC);
    check($s === 403, 'Ex-gestor perde o acesso');
    // 5b) itens 35 a 37: RPT1/RPT2 do D-STAR, tipo hotspot e contato do responsável (só com login)
    $hs = array_merge($nova, array('cidade' => 'Ceilândia', 'modo' => 'D-STAR', 'tipo' => 'Hotspot', 'rpt1' => 'pt2zzb',
        'rpt2' => 'PT2ZZ G', 'contato' => 'fulano@example.com', 'contato_obs' => 'Ligar à noite'));
    [$s, $rh] = api('POST', 'incluir.php', $hs, $tB);
    $rr = $rh['repetidora'] ?? array();
    check($s === 200 && $rr['tipo'] === 'hotspot' && $rr['rpt1'] === 'PT2ZZ  B' && $rr['rpt2'] === 'PT2ZZ  G'
        && $rr['contato'] === 'fulano@example.com' && $rr['contato_obs'] === 'Ligar à noite', 'Inclusão de hotspot D-STAR: ' . json_encode($rh));
    check($r2['repetidora']['tipo'] === 'repetidora' && $r2['repetidora']['rpt1'] === null, 'Tipo padrão repetidora');
    [$s, $rv] = api('POST', 'incluir.php', array_merge($hs, array('cidade' => 'Gama', 'rpt1' => 'B')), $tB);
    check($s === 400 && $rv['erro'] === 'valor', 'RPT1 sem indicativo recusado');
    [$s, $rv] = api('POST', 'incluir.php', array_merge($hs, array('cidade' => 'Gama', 'tipo' => 'satelite')), $tB);
    check($s === 400 && $rv['erro'] === 'valor', 'Tipo inválido recusado');
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numNova, 'campo' => 'contato', 'valor' => '(61) 99999-0000'), $tC);
    check($s === 200 && $rv['historico']['situacao'] === 'pendente', 'Sugestão de contato fica pendente');
    // responsável (indicativo, opcional; pedido do Alex, 17/12/2026): gestor ajusta na hora, grafia normalizada
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numNova, 'campo' => 'responsavel', 'valor' => 'pt2zz'), $tD);
    check($s === 200 && ($rv['repetidora']['responsavel'] ?? '') === 'PT2ZZ', 'Responsável gravado: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numNova, 'campo' => 'responsavel', 'valor' => 'Associação de Teste do Radioamador'), $tD);
    check($s === 200 && ($rv['repetidora']['responsavel'] ?? '') === 'Associação de Teste do Radioamador' && array_key_exists('fistel', $rv['repetidora']), 'Responsável aceita nome (Anatel): ' . json_encode($rv));
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numNova, 'campo' => 'responsavel', 'valor' => str_repeat('a', 201)), $tD);
    check($s === 400 && $rv['erro'] === 'valor', 'Responsável até 200');
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numNova, 'campo' => 'fistel', 'valor' => '123'), $tD);
    check($s === 400, 'Fistel é só leitura');
    [$s, $rv] = api('GET', 'pendentes.php');
    $txt = json_encode($rv, JSON_UNESCAPED_UNICODE);
    check($s === 200 && strpos($txt, 'fulano@example.com') === false && strpos($txt, '99999-0000') === false && strpos($txt, 'Ligar à noite') === false
        && strpos($txt, '"contato":') === false && strpos($txt, '"fistel":') === false, 'Pendentes público sem contato: ' . $txt);
    [$s, $rv] = api('GET', 'pendentes.php', null, $tD);
    $txt = json_encode($rv, JSON_UNESCAPED_UNICODE);
    check($s === 200 && strpos($txt, 'fulano@example.com') !== false && strpos($txt, '99999-0000') !== false, 'Pendentes com login traz o contato');
    [$s, $rv] = api('GET', 'lista.php', null, $tC); // $tA já gastou os downloads completos do dia
    $txt = json_encode($rv, JSON_UNESCAPED_UNICODE);
    check($s === 200 && strpos($txt, '"contato":') !== false && strpos($txt, '"tipo":"repetidora"') !== false, 'Lista traz tipo e contato');

    // 5c) frequência fora do padrão (Alex, 17/12): marcada na inclusão, refeita quando a frequência é corrigida
    [$s, $rv] = api('POST', 'incluir.php', array_merge($nova, array('cidade' => 'Planaltina', 'rx' => '145.0', 'tx' => '145.0')), $tD);
    $fp = $rv['repetidora']['fora_padrao'] ?? null;
    check($s === 200 && ($fp['categoria'] ?? '') === 'simplex', 'Simplex marcada: ' . json_encode($rv));
    $numFp = $rv['repetidora']['num'];
    [$s, $rv] = api('POST', 'incluir.php', array_merge($nova, array('cidade' => 'Sobradinho', 'rx' => '145.0', 'tx' => '145.0', 'tipo' => 'hotspot')), $tD);
    check($s === 200 && $rv['repetidora']['fora_padrao'] === null, 'Hotspot simplex não é marcado: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'incluir.php', array_merge($nova, array('cidade' => 'Paranoá', 'rx' => '145.57', 'tx' => '145.57', 'modo' => 'APRS')), $tD);
    check($s === 200 && $rv['repetidora']['fora_padrao'] === null, 'Digipeater APRS não é marcado: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'incluir.php', array_merge($nova, array('cidade' => 'Gama', 'rx' => '439.2', 'tx' => '434.2')), $tD);
    check($s === 200 && ($rv['repetidora']['fora_padrao']['categoria'] ?? '') === 'invertida', 'Invertida marcada: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'incluir.php', array_merge($nova, array('cidade' => 'Guará', 'rx' => '434.3', 'tx' => '439.5')), $tD);
    check($s === 200 && ($rv['repetidora']['fora_padrao']['categoria'] ?? '') === 'deslocamento', 'Deslocamento marcado: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numFp, 'campo' => 'tx', 'valor' => '145.6'), $tD);
    check($s === 200 && ($rv['repetidora']['fora_padrao']['categoria'] ?? '') === 'fora', 'Frequência corrigida é verificada de novo: ' . json_encode($rv));
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numFp, 'campo' => 'tx', 'valor' => '145.4'), $tD);
    [$s, $rv] = api('POST', 'sugerir.php', array('num' => $numFp, 'campo' => 'rx', 'valor' => '144.8'), $tD);
    check($s === 200 && $rv['repetidora']['fora_padrao'] === null, 'Corrigida para o padrão sai da marca: ' . json_encode($rv));

    // 6) remoção pedida por admin vale na hora; 2 "discorda" rejeitam uma sugestão
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $r['repetidora']['num'], 'remover' => true), $tD);
    check($s === 200 && $r['repetidora']['removida'] === true, 'Remoção por admin');
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'modo', 'valor' => 'DMR'), $tA);
    $hid = $r['historico']['historico_id'];
    api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => false), $tB);
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => false), $tC);
    check($s === 200 && $r['historico']['situacao'] === 'pendente' && $r['historico']['nao'] === 2, 'Dois "discorda" da comunidade não rejeitam');
    [$s, $r] = api('POST', 'confirmar.php', array('historico_id' => $hid, 'concorda' => false), $tD);
    check($s === 200 && $r['historico']['situacao'] === 'rejeitada' && $r['repetidora']['modo'] !== 'DMR', 'Administrador rejeita');

    // 9) changelog da repetidora: verificações + histórico, mais novo primeiro, com quem fez
    [$s, $r] = api('GET', 'historico.php?num=' . $rep['num'], null, '', 'Mozilla/5.0');
    check($s === 403 && $r['erro'] === 'app', 'Histórico só pelo app');
    [$s, $r] = api('GET', 'historico.php?num=' . $rep['num']);
    check($s === 401, 'Histórico só com login');
    [$s, $r] = api('GET', 'historico.php?num=999999', null, $tB);
    check($s === 404, 'Histórico de repetidora inexistente');
    [$s, $r] = api('GET', 'historico.php?num=' . $rep['num'], null, $tB);
    $tiposA = array();
    foreach ($r['historico'] ?? array() as $i) if ($i['indicativo'] === $A) $tiposA[$i['tipo'] . ':' . $i['estado']] = true;
    check($s === 200 && isset($tiposA['verificacao:aplicada'], $tiposA['sugestao:aplicada'], $tiposA['sugestao:rejeitada']), 'Histórico: ' . json_encode($r));
    $datas = array_column($r['historico'], 'criado_em');
    $ordenadas = $datas; rsort($ordenadas);
    check($datas === $ordenadas, 'Histórico do mais novo para o mais antigo');
    // 8) segundo aparelho do mesmo indicativo: os dois tokens valem (código inserido direto, sem gastar o limite por IP)
    $pdo->prepare('INSERT INTO codigos_email (indicativo, email, codigo_hash, expira_em) VALUES (?, ?, ?, NOW() + INTERVAL 15 MINUTE)')
        ->execute(array($C, 'c@example.com', hash('sha256', $C . ':123456')));
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('indicativo' => $C, 'codigo' => '123456'));
    check($s === 200 && strlen($r['token'] ?? '') === 64 && $r['token'] !== $tC, 'Segundo login de C');
    $tC2 = $r['token'];
    [$s1, $r1] = api('POST', 'verificar.php', array('num' => 999999, 'resultado' => 'no_ar'), $tC);
    [$s2, $r2] = api('POST', 'verificar.php', array('num' => 999999, 'resultado' => 'no_ar'), $tC2);
    check($s1 === 404 && $s2 === 404, "Os dois aparelhos de C seguem conectados: $s1 $s2");

    // 10) conta de demonstração do revisor do Google Play: código fixo, sem e-mail, só leitura
    $antes = count(glob($box . '/*.eml') ?: array());
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => 'test1', 'email' => 'qualquer@example.com'));
    check($s === 200 && ($r['ok'] ?? false) === true, 'Revisor pede código: ' . json_encode($r));
    usleep(200000);
    check(count(glob($box . '/*.eml') ?: array()) === $antes, 'Revisor não recebe e-mail');
    $st = $pdo->query("SELECT id, codigo_hash FROM codigos_email WHERE indicativo = 'TEST1' ORDER BY id DESC LIMIT 1");
    $cod = $st->fetch();
    $lib = (string)file_get_contents($public . '/repetidoras-api/_lib.php');
    check(preg_match("~REP_REVISOR_CODIGO_HASH = '([0-9a-f]{64})'~", $lib, $mh) === 1 && $cod['codigo_hash'] === $mh[1], 'Código fixo do revisor');
    $pdo->prepare('UPDATE codigos_email SET codigo_hash = ? WHERE id = ?')->execute(array(hash('sha256', 'TEST1:654321'), $cod['id']));
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('indicativo' => 'TEST1', 'codigo' => '654321'));
    check($s === 200 && strlen($r['token'] ?? '') === 64, 'Revisor entra');
    $tR = $r['token'];
    [$s, $r] = api('GET', 'lista.php', null, $tR);
    check($s === 200 && count($r['repetidoras']) > 0, 'Revisor baixa a lista');
    [$s, $r] = api('POST', 'verificar.php', array('num' => $rep['num'], 'resultado' => 'fora_do_ar'), $tR);
    check($s === 403 && $r['erro'] === 'demonstracao', 'Revisor não grava verificação');
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'tom', 'valor' => '88.5'), $tR);
    check($s === 403 && $r['erro'] === 'demonstracao', 'Revisor não grava sugestão');

    // 11) item 16: indicativo fora da lista da Anatel é recusado; item 17: visitante só com e-mail, só leitura
    $pdo->prepare('DELETE FROM codigos_email WHERE indicativo IN (?, ?, ?, ?, ?, ?)')->execute(array($A, $B, $C, $D, $E, $F)); // libera o limite por IP
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => "PY9Z$sufixo", 'email' => 'z@example.com'));
    check($s === 400 && ($r['erro'] ?? '') === 'indicativo_invalido', 'Indicativo fora da Anatel: ' . json_encode($r));
    // indicativos.php (linha de comando): acrescenta os novos e recusa lista truncada
    $carga = function (array $calls) use ($public): int {
        $p = proc_open(array(PHP_BINARY, $public . '/repetidoras-api/indicativos.php'),
            array(0 => array('pipe', 'r'), 1 => array('pipe', 'w'), 2 => array('pipe', 'w')), $tubos);
        fwrite($tubos[0], implode("\n", $calls) . "\n");
        fclose($tubos[0]);
        stream_get_contents($tubos[1]);
        stream_get_contents($tubos[2]);
        return proc_close($p);
    };
    $atuais = $pdo->query('SELECT indicativo FROM indicativos_anatel')->fetchAll(PDO::FETCH_COLUMN);
    $ficticios = array();
    for ($i = 0; $i < 2 * count($atuais) + 20; $i++) $ficticios[] = 'ZZ9' . chr(65 + intdiv($i, 676) % 26) . chr(65 + intdiv($i, 26) % 26) . chr(65 + $i % 26);
    $pdo->exec("DELETE FROM indicativos_anatel WHERE indicativo = 'PU5ALM'");
    check($carga(array_merge($ficticios, array('pu5alm', 'N/I'))) === 0, 'Carga de indicativos');
    [$s, $r] = api('POST', 'pedir_codigo.php', array('indicativo' => 'PU5ALM', 'email' => "novo-$sufixo@example.com"));
    check($s === 200, 'Indicativo recém licenciado entra depois da carga: ' . json_encode($r));
    check($carga(array('PU5ALM')) === 1, 'Lista truncada é recusada');
    check((int)$pdo->query("SELECT COUNT(*) FROM indicativos_anatel WHERE indicativo = 'N/I'")->fetchColumn() === 0, 'Lixo não entra');
    [$s] = api('GET', 'indicativos.php');
    check($s === 404, 'indicativos.php não responde pela web');
    $pdo->exec("DELETE FROM indicativos_anatel WHERE indicativo = 'PU5ALM' OR indicativo LIKE 'ZZ9%'");
    $pdo->exec("DELETE FROM codigos_email WHERE indicativo = 'PU5ALM'");
    $vEmail = "visitante-$sufixo@example.com";
    [$s, $r] = api('POST', 'pedir_codigo.php', array('email' => $vEmail, 'visitante' => true));
    check($s === 200 && ($r['ok'] ?? false) === true, 'Visitante pede código: ' . json_encode($r));
    [$s, $r] = api('POST', 'confirmar_codigo.php', array('email' => strtoupper($vEmail), 'codigo' => ultimo_codigo($box), 'visitante' => true));
    check($s === 200 && strlen($r['token'] ?? '') === 64 && ($r['papel'] ?? '') === 'visitante' && !isset($r['indicativo']), 'Visitante entra: ' . json_encode($r));
    $tV = $r['token'];
    [$s, $r] = api('GET', 'lista.php', null, $tV);
    check($s === 200 && count($r['repetidoras']) > 0, 'Visitante baixa a lista');
    [$s, $r] = api('GET', 'historico.php?num=' . $rep['num'], null, $tV);
    check($s === 200, 'Visitante lê o histórico');
    [$s, $r] = api('POST', 'verificar.php', array('num' => $rep['num'], 'resultado' => 'no_ar'), $tV);
    check($s === 403 && $r['erro'] === 'radioamador', 'Visitante não afere');
    [$s, $r] = api('POST', 'sugerir.php', array('num' => $rep['num'], 'campo' => 'tom', 'valor' => '88.5'), $tV);
    check($s === 403 && $r['erro'] === 'radioamador', 'Visitante não sugere');
    $V = 'VIS-' . substr(hash('sha256', $vEmail), 0, 8);

    // 7) estatísticas públicas: só agregados, com o ranking de colaboradores
    $pdo->prepare("INSERT INTO usuarios (indicativo) VALUES (?)")->execute(array($F));
    $pdo->prepare("INSERT INTO verificacoes (repetidora_id, indicativo, resultado, comentario) VALUES (?, ?, 'no_ar', 'LABRE-DF')")
        ->execute(array($rep['num'], $F));
    [$s, $r] = api('GET', 'estatisticas.php', null, '', 'Mozilla/5.0');
    check($s === 200 && $r['total'] > 0 && !isset($r['repetidoras']) && $r['aferidas'] >= 1
        && $r['aferidas'] + $r['nunca_aferidas'] === $r['total'], 'Estatísticas: ' . json_encode(array_diff_key((array)$r, array('por_uf' => 1))));
    check(in_array('2 m', array_column($r['por_banda'], 'rotulo'), true), 'Banda de 2 m nas estatísticas');
    $col = array_column($r['colaboradores'], null, 'indicativo');
    check(($col[$A]['verificacoes'] ?? 0) >= 1 && ($col[$F]['verificacoes'] ?? 0) === 1 && !isset($col[$F]['afericoes']), 'Ranking soma aferição LABRE em verificações: ' . json_encode($r['colaboradores']));
    $tot = array_column($r['colaboradores'], 'total');
    $ord = $tot; rsort($ord);
    check($tot === $ord, 'Ranking em ordem de total');

    // 7a) changelog público: app e importações, sem dados pessoais nem contas de teste
    $pdo->prepare("INSERT INTO historico (repetidora_id, acao, campo, valor_antigo, valor_novo, comentario) VALUES (?, 'ajuste', 'tom_tx', NULL, '88.5', 'correção de teste')")
        ->execute(array($rep['num']));
    [$s, $r] = api('GET', 'changelog.php', null, '', 'Mozilla/5.0');
    check(strpos(json_encode($r, JSON_UNESCAPED_UNICODE), 'fulano@example.com') === false
        && strpos(json_encode($r, JSON_UNESCAPED_UNICODE), '99999-0000') === false, 'Changelog público sem contato');
    $npend = (int)$pdo->query("SELECT COUNT(*) FROM historico WHERE situacao = 'pendente' AND indicativo IS NOT NULL")->fetchColumn();
    check($npend > 0 && strpos(json_encode($r), '"estado":"pendente"') === false, 'Changelog público sem pendente (há ' . $npend . ')');
    $tipos = array_count_values(array_map(static function ($i) { return $i['origem'] . ':' . $i['tipo']; }, $r['itens'] ?? array()));
    check($s === 200 && $r['pagina'] === 1 && ($tipos['app:verificacao'] ?? 0) >= 1 && ($tipos['importacao:afericao'] ?? 0) >= 1
        && ($tipos['importacao:ajuste'] ?? 0) >= 1, 'Changelog: ' . json_encode($tipos));
    $js = json_encode($r);
    check(strpos($js, '"TEST1"') === false && strpos($js, 'VIS-') === false && strpos($js, '@') === false && strpos($js, '"lat"') === false, 'Changelog sem e-mail, posição nem contas de teste');
    $grupo = null;
    foreach ($r['itens'] as $i) if ($i['fonte'] === 'correção de teste') $grupo = $i;
    check($grupo && $grupo['n'] === 1 && ($grupo['itens'][0]['repetidora']['num'] ?? 0) === $rep['num'] && $grupo['itens'][0]['valor_novo'] === '88.5', 'Changelog agrupa a importação com exemplos');
    [$s, $r] = api('GET', 'changelog.php?origem=app&pagina=99', null, '', 'Mozilla/5.0');
    check($s === 200 && $r['pagina'] === 10 && count(array_filter($r['itens'], static function ($i) { return $i['origem'] !== 'app'; })) === 0, 'Changelog: filtro de origem e página máxima');
    [$s, $r] = api('GET', 'changelog.php?origem=x', null, '', 'Mozilla/5.0');
    check($s === 400, 'Changelog recusa origem inválida');
    $pdo->prepare("DELETE FROM historico WHERE comentario = 'correção de teste'")->execute();
    check(($col[$B]['contribuicoes'] ?? 0) + ($col[$A]['contribuicoes'] ?? 0) >= 1, 'Ranking conta inclusões/ajustes aplicados');

    // 7b) radioamadores ativos da Anatel: por indicativo (não por estação), sem repetidoras e sem licença vencida
    $pdo->exec('DELETE FROM anatel_radioamador');
    @unlink($private . '/repetidoras-estatisticas.json');
    $ra = $pdo->prepare("INSERT INTO anatel_radioamador (nome_entidade, cpf_cnpj_mascarado, indicativo, uf_entidade, coer, tipo_estacao, status_validade, atualizado_em)
        VALUES ('Fulano de Teste', '***123456**', ?, ?, ?, ?, ?, CURDATE())");
    foreach (array(array('PY9QAA', 'SP', 'Classe A', 'Fixa', 'Ativa'), array('PY9QAA', 'SP', 'Classe A', 'Móvel', 'Ativa'),
                   array('PY9QAB', 'SP', 'Classe B', 'Fixa', 'Ativa'), array('PY9QAC', 'RS', 'Classe C', 'Fixa', 'Vencida'),
                   array('PY9QRP', 'SP', 'Classe A', 'Repetidora', 'Ativa')) as $l) $ra->execute($l);
    [$s, $r] = api('GET', 'estatisticas.php', null, '', 'Mozilla/5.0');
    $rad = $r['radioamadores'] ?? null;
    $cls = array_column($rad['por_classe'] ?? array(), 'n', 'rotulo');
    $ufs = array_column($rad['por_uf'] ?? array(), 'n', 'rotulo');
    check($s === 200 && ($rad['total'] ?? 0) === 2 && ($ufs['SP'] ?? 0) === 2 && !isset($ufs['RS']), 'Radioamadores ativos por indicativo: ' . json_encode($rad));
    check(($cls['Classe A'] ?? 0) === 1 && ($cls['Classe B'] ?? 0) === 1 && !isset($cls['Classe C']), 'Radioamadores por classe');
    $uc = array_column($rad['por_uf_classe'] ?? array(), null, 'uf');
    check(($uc['SP']['a'] ?? 0) === 1 && ($uc['SP']['b'] ?? 0) === 1 && ($uc['SP']['c'] ?? -1) === 0 && ($uc['SP']['n'] ?? 0) === 2, 'Radioamadores por estado e classe');
    check(strpos(json_encode($r), 'Fulano') === false && strpos(json_encode($r), '123456') === false, 'Estatísticas sem dados pessoais');
    $af = $r['afericao_por_uf'] ?? array();
    $comAferidas = array_values(array_filter($af, static function ($u) { return ($u['no_ar'] + $u['fora_do_ar']) > 0; }));
    check($comAferidas && count($comAferidas[0]['aferidas']) === $comAferidas[0]['no_ar'] + $comAferidas[0]['fora_do_ar']
        && $comAferidas[0]['ultima'] !== null && $comAferidas[0]['aferidores'] >= 1 && !empty($comAferidas[0]['bandas'])
        && array_sum(array_column($comAferidas[0]['bandas'], 'n')) === $comAferidas[0]['n'], 'Aferição por estado com detalhes: ' . json_encode($af));

    // 7c) cartão do colaborador: só quem está no ranking; nome, classe, cidade, UF e desde quando, sem CPF/Fistel
    $pdo->prepare("INSERT INTO anatel_radioamador (nome_entidade, cpf_cnpj_mascarado, fistel, indicativo, uf_entidade, coer,
        tipo_estacao, municipio_estacao, uf_estacao, primeiro_licenciamento, ultimo_licenciamento, validade, status_validade, atualizado_em)
        VALUES ('Beltrano Colaborador', '***654321**', '99887766554', ?, 'DF', ?, ?, 'Brasília', 'DF', ?, ?, '2030-01-01', 'Ativa', CURDATE())")
        ->execute(array($A, 'Classe B', 'Fixa', '2001-05-10', '2021-05-10'));
    $pdo->prepare("INSERT INTO anatel_radioamador (nome_entidade, indicativo, coer, tipo_estacao, primeiro_licenciamento, status_validade, atualizado_em)
        VALUES ('Beltrano Colaborador', ?, 'Classe A', 'Móvel', '1998-03-02', 'Ativa', CURDATE())")->execute(array($A));
    [$s, $r] = api('GET', 'colaborador.php?indicativo=' . strtolower($A), null, '', 'Mozilla/5.0');
    check($s === 200 && $r['nome'] === 'Beltrano Colaborador' && $r['classe'] === 'A' && $r['cidade'] === 'Brasília' && $r['uf'] === 'DF'
        && $r['desde'] === '1998-03-02' && $r['fonte'] === 'Anatel', 'Cartão do colaborador: ' . $s . ' ' . json_encode($r));
    check(strpos(json_encode($r), '654321') === false && strpos(json_encode($r), '99887766554') === false, 'Cartão sem CPF e Fistel');
    [$s, $r] = api('GET', 'colaborador.php?indicativo=PY9QAB', null, '', 'Mozilla/5.0');
    check($s === 404 && $r['erro'] === 'fora_do_ranking', 'Cartão só para quem está no ranking');
    [$s, $r] = api('GET', 'colaborador.php?indicativo=x', null, '', 'Mozilla/5.0');
    check($s === 400, 'Cartão recusa indicativo inválido');
    check((int)$pdo->query("SELECT COUNT(*) FROM consultas_indicativo WHERE conta LIKE '~%'")->fetchColumn() >= 1, 'Cartão conta as consultas por IP');
    $pdo->exec("DELETE FROM consultas_indicativo WHERE conta LIKE '~%'");
    $pdo->exec('DELETE FROM anatel_radioamador');

    // 7d) consulta pública da aba Consulta: sem login, sem dados pessoais, filtros, hotspot aproximado e limite por IP
    $nav = static function (array $c) { return api('POST', 'consulta.php', $c, '', 'Mozilla/5.0'); };
    $nova = $pdo->prepare("INSERT INTO repetidoras (indicativo, rx_estacao, tx_estacao, lat, lon, cidade, uf, modo, tipo, situacao,
        verificada_em, removida, responsavel, contato, fistel) VALUES (?, ?, ?, ?, ?, ?, 'AC', ?, ?, ?, ?, ?, 'Titular Secreto', 'secreto@example.com', '55544433322')");
    $nova->execute(array('PT8QAA', 146.35, 146.95, -9.974321, -67.812345, 'Brasiléia', null, 'repetidora', 'no_ar', gmdate('Y-m-d H:i:s'), 0));
    $nova->execute(array('PT8QBB', 433.5, 433.5, -9.123456, -68.654321, 'Xapuri', 'DSTAR', 'hotspot', 'fora_do_ar', gmdate('Y-m-d H:i:s'), 0));
    $nova->execute(array('PT8QCC', 146.31, 146.91, -9.9, -67.8, 'Brasiléia', 'FM', 'repetidora', 'desconhecida', null, 1));
    $inds = static function (array $r) { return array_column($r['itens'] ?? array(), 'indicativo'); };
    [$s, $r] = $nav(array('uf' => 'AC'));
    check($s === 200 && $inds($r) === array('PT8QAA', 'PT8QBB') && $r['total'] === 2 && $r['total_base'] > 2, 'Consulta por UF, sem as apagadas: ' . $s . ' ' . json_encode($r));
    foreach (array('Secreto', 'secreto', '55544433322', 'responsavel', 'fistel', 'contato') as $x) check(strpos(json_encode($r), $x) === false, "Consulta sem dado pessoal: $x");
    check($r['itens'][0]['confianca']['selo'] === 'confirmada' && $r['itens'][0]['confianca']['estrelas'] === 4 && $r['itens'][0]['km'] === null, 'Selo e estrelas da consulta');
    check($r['itens'][1]['lat'] === -9.12 && $r['itens'][1]['lon'] === -68.65 && $r['itens'][1]['endereco'] === null, 'Hotspot com posição aproximada');
    foreach (array(array('bandas' => array('70 cm')), array('modos' => array('D-STAR')), array('situacoes' => array('desligada')), array('tipo' => 'hotspots'),
        array('texto' => 'xapúri'), array('texto' => '433,5')) as $filtro) {
        [$s, $r] = $nav($filtro + array('uf' => 'AC'));
        check($s === 200 && $inds($r) === array('PT8QBB'), 'Filtro da consulta ' . json_encode($filtro) . ': ' . json_encode($inds($r)));
    }
    [$s, $r] = $nav(array('uf' => 'AC', 'modos' => array()));
    check($s === 200 && $r['total'] === 0, 'Nenhum modo marcado = nenhum resultado');
    [$s, $r] = $nav(array('uf' => 'AC', 'lat' => -9.12, 'lon' => -68.65));
    check($inds($r) === array('PT8QBB', 'PT8QAA') && $r['itens'][0]['km'] < 0.1 && abs($r['itens'][1]['km'] - 132) < 3 && abs($r['itens'][1]['rumo'] - 136) < 2, 'Consulta por distância: ' . json_encode($r));
    $fav = $r['itens'][1]['num'];
    [$s, $r] = $nav(array('uf' => 'AC', 'lat' => -9.12, 'lon' => -68.65, 'raio' => 50));
    check($inds($r) === array('PT8QBB'), 'Raio da consulta');
    [$s, $r] = $nav(array('uf' => 'AC', 'lat' => -9.12, 'lon' => -68.65, 'favoritas' => array($fav)));
    check($inds($r)[0] === 'PT8QAA', 'Favorita primeiro');
    [$s, $r] = $nav(array('favoritas' => array($fav), 'so_favoritas' => true));
    check($inds($r) === array('PT8QAA'), 'Só favoritas');
    foreach (array(array('uf' => 'XX'), array('bandas' => array('3 m')), array('modos' => array(array('FM'))), array('lat' => 'x', 'lon' => 1)) as $ruim) {
        [$s, $r] = $nav($ruim);
        check($s === 400, 'Consulta recusa ' . json_encode($ruim) . ": $s");
    }
    $arq = glob($private . '/repetidoras-consulta/*.json');
    check(count($arq) === 1 && strpos(basename($arq[0]), '127') === false, 'Limite por IP, sem o IP em claro');
    $uso = json_decode((string)file_get_contents($arq[0]), true);
    file_put_contents($arq[0], json_encode(array('vistas' => range(9000001, 9000600)) + $uso));
    [$s, $r] = $nav(array('uf' => 'AC'));
    check($s === 429 && $r['erro'] === 'limite' && !isset($r['itens']), "Limite de repetidoras por dia: $s");
    file_put_contents($arq[0], json_encode(array('pedidos' => 300) + $uso));
    [$s, $r] = $nav(array('uf' => 'AC'));
    check($s === 429, "Limite de pedidos por hora: $s");
    $pdo->exec("DELETE FROM repetidoras WHERE indicativo IN ('PT8QAA', 'PT8QBB', 'PT8QCC')");

    // limpeza dos dados de teste
    $pdo->prepare('DELETE FROM repetidoras WHERE indicativo = ?')->execute(array($A));
    foreach (array($A, $B, $C, $D, $E, $F, 'TEST1', $V) as $call) {
        foreach (array('confirmacoes', 'historico', 'verificacoes', 'codigos_email', 'tokens') as $t) $pdo->prepare("DELETE FROM $t WHERE indicativo = ?")->execute(array($call));
    }
    $pdo->prepare('UPDATE repetidoras SET verificada_por = NULL WHERE verificada_por IN (?, ?, ?, ?, ?, ?)')->execute(array($A, $B, $C, $D, $E, $F));
    $pdo->prepare('DELETE FROM usuarios WHERE indicativo IN (?, ?, ?, ?, ?, ?, ?, ?)')->execute(array($A, $B, $C, $D, $E, $F, 'TEST1', $V));
    $pdo->prepare('DELETE FROM indicativos_anatel WHERE indicativo IN (?, ?, ?, ?, ?, ?)')->execute(array($A, $B, $C, $D, $E, $F));
    echo "ok\n";
} finally {
    proc_terminate($proc);
    exec('rm -rf ' . escapeshellarg($tmp));
}
