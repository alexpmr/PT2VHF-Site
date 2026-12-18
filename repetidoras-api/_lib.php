<?php
/**
 * PT2VHF Repetidoras — base comum da API sobre o MySQL (u425340634_repetidoras). Não é servido diretamente (.htaccess).
 *
 * Credenciais do banco NUNCA ficam no repositório: vêm do arquivo ../pt2vhf-private-data/repetidoras-db.env (pasta
 * acima do public_html, a mesma do smtp.env), com as linhas DB_HOST, DB_NAME, DB_USER e DB_PASSWORD; variáveis de
 * ambiente do servidor com o mesmo nome têm prioridade. Na Hostinger, o PHP do site fala com o banco por "localhost".
 *
 * Identificação: indicativo + código de 6 dígitos enviado por e-mail (pedir_codigo.php, confirmar_codigo.php), que
 * devolve um token; o app manda "Authorization: Bearer <token>" e o banco guarda só o SHA-256 do token.
 * Formato das respostas: JSON. Erro = HTTP 4xx/5xx com {"erro": "<código>", "mensagem": "<texto>"}.
 */
declare(strict_types=1);
require_once dirname(__DIR__) . '/mail_lib.php';

const REP_DB_KEYS = array('DB_HOST', 'DB_NAME', 'DB_USER', 'DB_PASSWORD');
const REP_CODIGO_VALIDADE_MIN = 15;
const REP_CODIGO_TENTATIVAS = 5;
const REP_CODIGOS_POR_HORA_INDICATIVO = 3;
const REP_CODIGOS_POR_HORA_IP = 5;
const REP_CODIGOS_POR_HORA_EMAIL = 3;
const REP_CONFIRMACOES_PARA_APLICAR = 2; // antigo: as confirmações da comunidade não decidem mais (Alex, 17/12/2026)
/**
 * Regra do Alex (17/12/2026): reflete na hora pelo app só o subtom (tom, tom_rx) e a aferição no ar/desligada
 * (verificar.php); todo o resto fica pendente até um administrador (moderador/admin) aceitar ou rejeitar.
 */
// Modos conhecidos (Alex, 17/12/2026: APRS entra ao lado de D-STAR, DMR e C4FM); sem modo = FM
const REP_MODOS = array('FM', 'D-STAR', 'DMR', 'C4FM', 'APRS');
const REP_CAMPOS_NA_HORA = array('tom', 'tom_rx');

/**
 * Campos que um usuário pode sugerir: nome na API => [coluna no banco, tipo].
 * Tipos: f (número), tom (CTCSS em Hz), lat, lon, uf, txt:N (texto até N caracteres), bool.
 */
const REP_CAMPOS = array(
    'indicativo' => array('indicativo', 'call'),
    'rx' => array('rx_estacao', 'freq'), 'tx' => array('tx_estacao', 'freq'),
    'satelite' => array('satelite', 'bool'),
    'potencia' => array('potencia_w', 'f'), 'altura' => array('altura_m', 'f'), 'altitude' => array('altitude_m', 'f'),
    'lat' => array('lat', 'lat'), 'lon' => array('lon', 'lon'),
    'cidade' => array('cidade', 'txt:80'), 'uf' => array('uf', 'uf'),
    'modo' => array('modo', 'txt:20'), 'tom' => array('tom_tx', 'tom'), 'tom_rx' => array('tom_rx', 'tom'),
    'dcs' => array('dcs', 'txt:6'), 'obs' => array('observacao', 'txt:500'),
    // Itens 35 a 37 do backlog (Alex, 17/12/2026): RPT1/RPT2 do D-STAR, contato do responsável e tipo (repetidora ou hotspot).
    'rpt1' => array('rpt1', 'rpt'), 'rpt2' => array('rpt2', 'rpt'),
    'contato' => array('contato', 'txt:120'), 'contato_obs' => array('contato_obs', 'txt:500'),
    'tipo' => array('tipo', 'tipo'),
    // Responsável, opcional (pedido do Alex, 17/12/2026): nome (o da Anatel, Alex 18/12/2026) ou indicativo, até 200
    'responsavel' => array('responsavel', 'resp'),
);
/** Campos com dado pessoal do responsável: só para quem entrou (Bearer), nunca em resposta pública. */
const REP_CAMPOS_CONTATO = array('responsavel', 'contato', 'contato_obs');
// fistel (Alex, 18/12/2026) vem da Anatel, só leitura: não está em REP_CAMPOS, sai só com login, junto do contato
const REP_TIPOS = array('repetidora', 'hotspot');
const REP_UFS = array('AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT', 'PA', 'PB', 'PE', 'PI',
    'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO');

function rep_resposta(int $code, array $payload): void {
    http_response_code($code);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    header('Access-Control-Allow-Origin: *');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function rep_erro(int $code, string $erro, string $mensagem): void {
    rep_resposta($code, array('erro' => $erro, 'mensagem' => $mensagem));
}

function rep_metodo(string $metodo): void {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
        header('Access-Control-Allow-Origin: *');
        header('Access-Control-Allow-Headers: Authorization, Content-Type');
        header('Access-Control-Allow-Methods: ' . $metodo);
        http_response_code(204);
        exit;
    }
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== $metodo) {
        header('Allow: ' . $metodo);
        rep_erro(405, 'metodo', "Use $metodo.");
    }
}

/** Corpo do pedido: JSON (Content-Type: application/json) ou formulário. */
function rep_entrada(): array {
    static $dados = null;
    if ($dados !== null) return $dados;
    $tipo = strtolower((string)($_SERVER['CONTENT_TYPE'] ?? ''));
    if (strpos($tipo, 'application/json') !== false) {
        $raw = (string)file_get_contents('php://input', false, null, 0, 65536);
        $dados = json_decode($raw, true);
        if (!is_array($dados)) rep_erro(400, 'json', 'Corpo JSON inválido.');
    } else {
        $dados = $_POST;
    }
    return $dados;
}

function rep_db_env(): array {
    $vars = array();
    $file = pt2vhf_mail_private_dir() . '/repetidoras-db.env';
    if (is_file($file)) {
        foreach ((array)@file($file, FILE_IGNORE_NEW_LINES) as $line) {
            $line = trim((string)$line);
            if ($line === '' || $line[0] === '#' || strpos($line, '=') === false) continue;
            [$k, $v] = array_map('trim', explode('=', $line, 2));
            if (strlen($v) >= 2 && ($v[0] === '"' || $v[0] === "'") && substr($v, -1) === $v[0]) $v = substr($v, 1, -1);
            if (in_array($k, REP_DB_KEYS, true)) $vars[$k] = $v;
        }
    }
    foreach (REP_DB_KEYS as $k) {
        $v = getenv($k);
        if (is_string($v) && $v !== '') $vars[$k] = $v;
    }
    return $vars;
}

function rep_db(): PDO {
    static $pdo = null;
    if ($pdo !== null) return $pdo;
    $e = rep_db_env();
    if (($e['DB_NAME'] ?? '') === '' || ($e['DB_USER'] ?? '') === '') rep_erro(503, 'banco', 'Banco não configurado.');
    $host = ($e['DB_HOST'] ?? '') !== '' ? $e['DB_HOST'] : 'localhost';
    $port = '';
    if (preg_match('/^(.+):(\d+)$/', $host, $m)) { $host = $m[1]; $port = ';port=' . $m[2]; }
    try {
        $pdo = new PDO("mysql:host=$host$port;dbname={$e['DB_NAME']};charset=utf8mb4", $e['DB_USER'], $e['DB_PASSWORD'] ?? '', array(
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ));
        // Todas as datas da API em UTC.
        $pdo->exec("SET time_zone = '+00:00'");
    } catch (PDOException $ex) {
        error_log('repetidoras api: conexão: ' . $ex->getMessage());
        rep_erro(503, 'banco', 'Banco indisponível.');
    }
    return $pdo;
}

/** Indicativo em maiúsculas, ou null se não parecer um. */
function rep_indicativo($raw): ?string {
    if (!is_string($raw)) return null;
    $c = strtoupper(trim($raw));
    return preg_match('~^[A-Z0-9]{3,12}$~D', $c) && preg_match('~\d~', $c) && preg_match('~[A-Z]~', $c) ? $c : null;
}

/** Chave anônima do IP (não grava IP em claro): HMAC com o dia UTC e uma chave fixa do servidor. */
function rep_ip_chave(): string {
    $seed = hash('sha256', pt2vhf_mail_private_dir() . '|' . (rep_db_env()['DB_PASSWORD'] ?? ''));
    return substr(hash_hmac('sha256', (string)($_SERVER['REMOTE_ADDR'] ?? ''), $seed . gmdate('Y-m-d')), 0, 32);
}

const REP_LISTA_DESDE_DIAS = 45;            // "desde" mais antigo que isso conta como download completo
const REP_LISTA_COMPLETAS_CONTA_24H = 3;    // downloads completos por conta em 24 h (1º uso, reinstalação, outro aparelho)
const REP_LISTA_INCREMENTAL_INTERVALO = 300; // segundos entre sincronizações incrementais da mesma conta

/**
 * Limite da lista por conta (decisão do Alex, 15/12/2026) e registro de cada download completo
 * (indicativo, data, IP) em ../pt2vhf-private-data/repetidoras-downloads.jsonl. Acima do limite: 429.
 */
function rep_lista_limite(string $indicativo, bool $completa): void {
    $dir = pt2vhf_mail_private_dir();
    $fh = @fopen($dir . '/repetidoras-lista-limites.json', 'c+');
    if ($fh === false) rep_erro(503, 'indisponivel', 'Sincronização indisponível agora. Tente mais tarde.');
    try {
        flock($fh, LOCK_EX);
        $d = json_decode((string)stream_get_contents($fh), true);
        if (!is_array($d)) $d = array();
        $agora = time();
        $c = $d[$indicativo] ?? array('completas' => array(), 'incremental' => 0);
        $c['completas'] = array_values(array_filter((array)($c['completas'] ?? array()), static function ($t) use ($agora) {
            return (int)$t > $agora - 86400;
        }));
        if ($completa) {
            if (count($c['completas']) >= REP_LISTA_COMPLETAS_CONTA_24H) {
                rep_erro(429, 'limite', 'Limite de downloads completos da base atingido. Tente de novo amanhã.');
            }
            $c['completas'][] = $agora;
        } else {
            if ($agora - (int)($c['incremental'] ?? 0) < REP_LISTA_INCREMENTAL_INTERVALO) {
                rep_erro(429, 'limite', 'Sincronização feita há pouco. Tente de novo em alguns minutos.');
            }
            $c['incremental'] = $agora;
        }
        $d[$indicativo] = $c;
        // contas sem uso há mais de 2 dias saem do arquivo
        foreach ($d as $k => $v) {
            if (max(array_merge(array((int)($v['incremental'] ?? 0)), array_map('intval', (array)($v['completas'] ?? array())))) < $agora - 172800) unset($d[$k]);
        }
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, json_encode($d));
        fflush($fh);
    } finally {
        flock($fh, LOCK_UN);
        fclose($fh);
    }
    if ($completa) {
        @file_put_contents($dir . '/repetidoras-downloads.jsonl', json_encode(array('quando' => gmdate('Y-m-d\TH:i:s\Z'),
            'indicativo' => $indicativo, 'ip' => (string)($_SERVER['REMOTE_ADDR'] ?? ''))) . "\n", FILE_APPEND | LOCK_EX);
    }
}

const REP_TOKENS_POR_CONTA = 5; // aparelhos conectados ao mesmo indicativo; o mais antigo sai

const REP_TOKENS_SQL = "CREATE TABLE IF NOT EXISTS tokens (
  token_hash  CHAR(64)    NOT NULL PRIMARY KEY COMMENT 'SHA-256 do token do app; nunca o token em claro',
  indicativo  VARCHAR(12) NOT NULL,
  criado_em   DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ultimo_uso  DATETIME    NULL,
  KEY ix_tok_indicativo (indicativo, criado_em),
  CONSTRAINT fk_tok_usuario FOREIGN KEY (indicativo) REFERENCES usuarios(indicativo) ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci";

/** Um token por aparelho (tabela tokens, criada aqui se faltar). Fora de transação: CREATE TABLE faz commit implícito. */
function rep_tokens_tabela(): void {
    rep_db()->exec(REP_TOKENS_SQL);
}

/**
 * Conta de demonstração para a revisão do Google Play (o login normal pede um código por e-mail, que o revisor não
 * recebe). O código fixo fica nas instruções de acesso da Play Console; aqui só o SHA-256, no mesmo formato de
 * codigos_email.codigo_hash. A conta só lê: verificar, sugerir, incluir e confirmar respondem 403 "demonstracao".
 * Não aparece na lista de estações nem no ranking (TEST*).
 */
const REP_REVISOR = 'TEST1';
const REP_REVISOR_EMAIL = 'revisor-play@pt2vhf.com';
const REP_REVISOR_CODIGO_HASH = '62bf500b5e960881209d757aeaaf5fda64e0b6c0ad32a78556bba23b5c110be7';

/** Chave do visitante ("Não sou radioamador") em usuarios.indicativo: VIS- + 8 hex do SHA-256 do e-mail em minúsculas. */
function rep_visitante_chave(string $email): string {
    return 'VIS-' . substr(hash('sha256', strtolower(trim($email))), 0, 8);
}

/** Indicativo com licença de radioamador nos dados abertos da Anatel (tabela indicativos_anatel). Sem a tabela, aceita. */
function rep_indicativo_anatel(string $call): bool {
    try {
        $st = rep_db()->prepare('SELECT 1 FROM indicativos_anatel WHERE indicativo = ?');
        $st->execute(array($call));
        if ($st->fetchColumn()) return true;
        return (int)rep_db()->query('SELECT COUNT(*) FROM indicativos_anatel')->fetchColumn() === 0;
    } catch (PDOException $e) {
        return true;
    }
}

function rep_somente_leitura(array $u): void {
    if ((string)($u['papel'] ?? '') === 'visitante') {
        rep_erro(403, 'radioamador', 'Só radioamadores podem aferir ou sugerir correções. Entre com o seu indicativo para colaborar.');
    }
    if ((string)$u['indicativo'] === REP_REVISOR) {
        rep_erro(403, 'demonstracao', 'Conta de demonstração: a verificação ou sugestão não é gravada. Entre com o seu indicativo para colaborar.');
    }
}

/** Usuário do token Bearer, ou erro 401. Aceita os tokens da tabela tokens e o usuarios.token_hash antigo. */
function rep_usuario(): array {
    $h = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (!preg_match('/^Bearer\s+([0-9a-f]{64})$/i', trim($h), $m)) rep_erro(401, 'token', 'Entre com seu indicativo para continuar.');
    $hash = hash('sha256', strtolower($m[1]));
    $u = false;
    try {
        $st = rep_db()->prepare('SELECT u.indicativo, u.papel, u.bloqueado FROM tokens t JOIN usuarios u ON u.indicativo = t.indicativo WHERE t.token_hash = ?');
        $st->execute(array($hash));
        $u = $st->fetch();
        if ($u) rep_db()->prepare('UPDATE tokens SET ultimo_uso = NOW() WHERE token_hash = ?')->execute(array($hash));
    } catch (PDOException $e) {
        $u = false; // tabela tokens ainda não criada
    }
    if (!$u) {
        $st = rep_db()->prepare('SELECT indicativo, papel, bloqueado FROM usuarios WHERE token_hash = ?');
        $st->execute(array($hash));
        $u = $st->fetch();
    }
    if (!$u) rep_erro(401, 'token', 'Sessão expirada. Entre de novo com seu indicativo.');
    if ((int)$u['bloqueado'] === 1) rep_erro(403, 'bloqueado', 'Indicativo bloqueado. Fale com PT2VHF.');
    rep_db()->prepare('UPDATE usuarios SET ultimo_acesso = NOW() WHERE indicativo = ?')->execute(array($u['indicativo']));
    return $u;
}

function rep_moderador(array $u): bool {
    return in_array($u['papel'], array('moderador', 'admin'), true);
}

/** Valida um valor de campo sugerido; devolve o valor normalizado (string ou null) ou dá erro 400. */
function rep_valor(string $campo, $valor): ?string {
    if (!isset(REP_CAMPOS[$campo])) rep_erro(400, 'campo', 'Campo desconhecido: ' . $campo);
    if ($campo === 'modo' && is_string($valor)) {
        // grafia única dos modos conhecidos: "aprs" → APRS, "dstar" → D-STAR
        $k = preg_replace('~[^A-Z0-9]~', '', strtoupper($valor));
        foreach (REP_MODOS as $m) if ($k === preg_replace('~[^A-Z0-9]~', '', $m)) { $valor = $m; break; }
    }
    $tipo = REP_CAMPOS[$campo][1];
    if ($tipo === 'tipo') {
        $t = strtolower(trim(is_scalar($valor) ? (string)$valor : ''));
        if ($t === '') return 'repetidora';
        if (!in_array($t, REP_TIPOS, true)) rep_erro(400, 'valor', 'Tipo inválido: use repetidora ou hotspot.');
        return $t;
    }
    if ($valor === null || (is_string($valor) && trim($valor) === '')) {
        if (in_array($tipo, array('call', 'freq', 'lat', 'lon', 'uf', 'bool'), true)) rep_erro(400, 'valor', "O campo $campo não pode ficar vazio.");
        return null;
    }
    if (is_bool($valor)) $valor = $valor ? '1' : '0';
    if (!is_scalar($valor)) rep_erro(400, 'valor', "Valor inválido para $campo.");
    $v = trim(str_replace(',', '.', (string)$valor));
    switch ($tipo) {
        case 'call':
            $c = rep_indicativo($v);
            if ($c === null) rep_erro(400, 'valor', 'Indicativo inválido.');
            return $c;
        case 'resp': // indicativo sai na grafia normal; nome é texto livre até 200
            $c = rep_indicativo($v);
            if ($c !== null) return $c;
            $t = trim((string)preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string)$valor));
            if (mb_strlen($t, 'UTF-8') > 200) rep_erro(400, 'valor', 'Responsável longo demais (máximo 200).');
            return $t;
        case 'freq':
            if (!is_numeric($v) || (float)$v < 26 || (float)$v > 1300) rep_erro(400, 'valor', "Frequência inválida em $campo (MHz).");
            return rtrim(rtrim(sprintf('%.5f', (float)$v), '0'), '.');
        case 'tom':
            if (!is_numeric($v) || (float)$v < 60 || (float)$v > 260) rep_erro(400, 'valor', 'Tom CTCSS inválido (Hz).');
            return sprintf('%.1f', (float)$v);
        case 'lat':
            if (!is_numeric($v) || (float)$v < -34 || (float)$v > 6) rep_erro(400, 'valor', 'Latitude fora do Brasil.');
            return sprintf('%.6f', (float)$v);
        case 'lon':
            if (!is_numeric($v) || (float)$v < -75 || (float)$v > -28) rep_erro(400, 'valor', 'Longitude fora do Brasil.');
            return sprintf('%.6f', (float)$v);
        case 'uf':
            $u = strtoupper($v);
            if (!in_array($u, REP_UFS, true)) rep_erro(400, 'valor', 'UF inválida.');
            return $u;
        case 'rpt':
            // RPT1/RPT2 do D-STAR: indicativo com o módulo no 8º caractere ("PT2AAA B", "PY2AB  G").
            $t = strtoupper((string)preg_replace('/\s+/', ' ', $v));
            if (!preg_match('/^([A-Z0-9]{3,7}) ?([A-Z])$/D', $t, $m) || rep_indicativo($m[1]) === null) {
                rep_erro(400, 'valor', "Valor inválido em $campo: use o indicativo e a letra do módulo (ex.: PT2AAA B).");
            }
            return str_pad($m[1], 7) . $m[2];
        case 'bool':
            if (!in_array(strtolower($v), array('0', '1', 'true', 'false'), true)) rep_erro(400, 'valor', "Use true ou false em $campo.");
            return in_array(strtolower($v), array('1', 'true'), true) ? '1' : '0';
        case 'f':
            if (!is_numeric($v) || (float)$v < 0 || (float)$v > 99999) rep_erro(400, 'valor', "Número inválido em $campo.");
            return sprintf('%.1f', (float)$v);
        default: // txt:N
            $max = (int)substr($tipo, 4);
            $t = trim((string)preg_replace('/[\x00-\x1F\x7F]+/u', ' ', (string)$valor));
            if ($t === '' ) return null;
            if (mb_strlen($t, 'UTF-8') > $max) rep_erro(400, 'valor', "Texto longo demais em $campo (máximo $max).");
            return $t;
    }
}

function rep_texto_curto($v, int $max): ?string {
    if (!is_string($v)) return null;
    $t = trim((string)preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v));
    return $t === '' ? null : mb_substr($t, 0, $max, 'UTF-8');
}

/** Repetidora no formato do repetidoras.json do app (+ num, situação, datas e remoção). */
/**
 * $contato = false nas respostas públicas (pendentes.php sem login): responsavel, contato e contato_obs não saem.
 */
function rep_formato(array $r, bool $contato = true): array {
    $f = static function ($v) { return $v === null ? null : (float)$v; };
    $data = static function ($v) { return $v === null ? null : str_replace(' ', 'T', (string)$v) . 'Z'; };
    return array(
        'num' => (int)$r['id'], 'indicativo' => $r['indicativo'],
        'rx' => (float)$r['rx_estacao'], 'tx' => (float)$r['tx_estacao'], 'satelite' => (int)$r['satelite'] === 1,
        'potencia' => $f($r['potencia_w']), 'altura' => $f($r['altura_m']), 'altitude' => $f($r['altitude_m']),
        'lat' => (float)$r['lat'], 'lon' => (float)$r['lon'], 'cidade' => $r['cidade'], 'uf' => $r['uf'],
        'modo' => $r['modo'], 'tom' => $f($r['tom_tx']), 'tom_rx' => $f($r['tom_rx']), 'dcs' => $r['dcs'], 'obs' => $r['observacao'],
        'situacao' => $r['situacao'], 'verificada_em' => $data($r['verificada_em']),
        'removida' => (int)$r['removida'] === 1, 'atualizado_em' => $data($r['atualizado_em']),
        // indicativo de quem incluiu pelo app (incluir.php); null nas que vieram das fontes (carga)
        'incluida_por' => $r['criado_por'] ?? null,
        // Endereço pelas coordenadas (OpenStreetMap, enderecos.php), sem cidade/UF; null enquanto não houver
        'endereco' => (isset($r['endereco']) && $r['endereco'] !== '') ? $r['endereco'] : null,
        // Licença na Anatel (itens 18 e 19): "AAAA-MM-DD" ou null quando a repetidora não casou com a Anatel
        'licenca_validade' => $r['licenca_validade'] ?? null, 'licenciada_em' => $r['licenciada_em'] ?? null,
        // Aferições recentes (item 20), de rep_afericoes(); a lista passa em _afericoes para não consultar uma a uma
        'afericoes' => array_key_exists('_afericoes', $r) ? $r['_afericoes'] : (rep_afericoes(array((int)$r['id']))[(int)$r['id']] ?? array()),
        // Itens 35 a 37: RPT1/RPT2 do D-STAR, tipo (repetidora ou hotspot) e contato do responsável (só com login)
        'rpt1' => $r['rpt1'] ?? null, 'rpt2' => $r['rpt2'] ?? null, 'tipo' => ($r['tipo'] ?? null) ?: 'repetidora',
        // Frequência fora do padrão (Alex, 17/12/2026), para os gestores triarem: {categoria, motivo} ou null
        'fora_padrao' => in_array($r['fora_padrao'] ?? null, REP_FORA_PADRAO, true)
            ? array('categoria' => $r['fora_padrao'], 'motivo' => $r['fora_padrao_motivo'] ?? null) : null,
    ) + ($contato ? array('responsavel' => $r['responsavel'] ?? null, 'fistel' => ($r['fistel'] ?? '') !== '' ? (string)$r['fistel'] : null,
        'contato' => $r['contato'] ?? null,
        'contato_obs' => $r['contato_obs'] ?? null) : array());
}

/** Usuário do Bearer, se houver; null sem Authorization (endpoints públicos que mostram mais a quem entrou). */
function rep_usuario_opcional(): ?array {
    $h = trim((string)($_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? ''));
    return $h === '' ? null : rep_usuario();
}

/** Tira o contato do responsável de um registro do histórico já formatado (respostas públicas). */
function rep_historico_sem_contato(array $h): array {
    if (in_array($h['campo'] ?? null, REP_CAMPOS_CONTATO, true)) {
        $h['valor_antigo'] = null; $h['valor_novo'] = null; $h['oculto'] = true;
    } elseif (is_string($h['valor_novo'] ?? null) && ($h['valor_novo'][0] ?? '') === '{') {
        $j = json_decode($h['valor_novo'], true);
        if (is_array($j) && array_intersect_key($j, array_flip(REP_CAMPOS_CONTATO))) {
            foreach (REP_CAMPOS_CONTATO as $c) unset($j[$c]);
            $h['valor_novo'] = json_encode($j, JSON_UNESCAPED_UNICODE);
        }
    }
    return $h;
}

const REP_AFERICOES_DIAS = 90;   // janela das aferições mandadas ao app (o selo usa os últimos 30 dias)
const REP_AFERICOES_MAX = 20;    // por repetidora

/**
 * Aferições recentes por repetidora (item 20 do backlog): só a mais recente de cada indicativo nos últimos
 * REP_AFERICOES_DIAS dias, no máximo REP_AFERICOES_MAX, da mais nova para a mais antiga.
 * Devolve [repetidora_id => [{"indicativo","resultado","em"}]]; com $ids, só dessas repetidoras.
 */
function rep_afericoes(?array $ids = null): array {
    $db = rep_db();
    $filtro = '';
    $args = array(REP_AFERICOES_DIAS);
    if ($ids !== null) {
        if (!$ids) return array();
        $filtro = ' AND repetidora_id IN (' . implode(',', array_fill(0, count($ids), '?')) . ')';
        $args = array_merge($args, array_values($ids));
    }
    $st = $db->prepare('SELECT v.repetidora_id, v.indicativo, v.resultado, v.criado_em FROM verificacoes v JOIN ('
        . 'SELECT MAX(id) AS id FROM verificacoes WHERE criado_em > NOW() - INTERVAL ? DAY' . $filtro
        . ' GROUP BY repetidora_id, indicativo) u ON u.id = v.id ORDER BY v.repetidora_id, v.criado_em DESC, v.id DESC');
    $st->execute($args);
    $out = array();
    while ($v = $st->fetch()) {
        $rid = (int)$v['repetidora_id'];
        if (count($out[$rid] ?? array()) >= REP_AFERICOES_MAX) continue;
        $out[$rid][] = array('indicativo' => $v['indicativo'], 'resultado' => $v['resultado'],
            'em' => str_replace(' ', 'T', (string)$v['criado_em']) . 'Z');
    }
    return $out;
}

const REP_MSG_AUTOR = 'Quem incluiu a repetidora não pode aferi-la nem confirmá-la; peça a outro colega.';

/** Quem incluiu a repetidora pelo app (criado_por) não afere nem confirma: contraprova (regra do Alex, 16/12/2026). */
function rep_autor(array $r, array $u): bool {
    return ($r['criado_por'] ?? null) !== null && $r['criado_por'] === $u['indicativo'];
}

function rep_buscar(int $num, bool $paraAtualizar = false): array {
    $st = rep_db()->prepare('SELECT * FROM repetidoras WHERE id = ?' . ($paraAtualizar ? ' FOR UPDATE' : ''));
    $st->execute(array($num));
    $r = $st->fetch();
    if (!$r) rep_erro(404, 'repetidora', 'Repetidora não encontrada.');
    return $r;
}

/** Aplica uma mudança pendente do histórico (dentro de uma transação). */
function rep_aplicar(array $h): void {
    $db = rep_db();
    if ($h['acao'] === 'inclusao' || $h['acao'] === 'restauracao') {
        $db->prepare('UPDATE repetidoras SET removida = 0 WHERE id = ?')->execute(array($h['repetidora_id']));
    } elseif ($h['acao'] === 'remocao') {
        $db->prepare('UPDATE repetidoras SET removida = 1 WHERE id = ?')->execute(array($h['repetidora_id']));
    } else {
        $col = REP_CAMPOS[$h['campo']][0] ?? null;
        if ($col === null) return;
        $db->prepare("UPDATE repetidoras SET `$col` = ? WHERE id = ?")->execute(array($h['valor_novo'], $h['repetidora_id']));
        if (in_array($col, array('tx_estacao', 'rx_estacao', 'tipo', 'modo'), true)) {
            // frequência ou tipo mudou: a marca de "fora do padrão" é refeita (rep_marcar_fora_padrao), menos a descartada
            $db->prepare("UPDATE repetidoras SET fora_padrao = NULL, fora_padrao_motivo = NULL WHERE id = ?")
                ->execute(array($h['repetidora_id']));
        }
        if ($col === 'lat' || $col === 'lon') {
            // posição corrigida por um usuário deixa de ser aproximada: sai a nota, e enderecos.php refaz o endereço
            $db->prepare("UPDATE repetidoras SET observacao = NULLIF(REPLACE(REPLACE(observacao, '; Posição aproximada', ''),
                'Posição aproximada', ''), '') WHERE id = ?")->execute(array($h['repetidora_id']));
        }
    }
    $db->prepare("UPDATE historico SET situacao = 'aplicada' WHERE id = ?")->execute(array($h['id']));
    rep_marcar_fora_padrao($db); // inclusão, restauração ou frequência corrigida: verifica o padrão já
}

/**
 * Frequência fora do padrão (pedido do Alex, 17/12/2026): saída da repetidora (tx_estacao, onde o radioamador escuta)
 * numa subfaixa "Saídas de Repetidoras" e entrada (rx_estacao) na "Entradas de Repetidoras" do Ato Anatel 926/2024,
 * Tabelas XIII a XIX. Categorias: fora, simplex (mesma frequência; hotspot simplex não conta), invertida (trocando
 * entrada e saída fica certa) e deslocamento (as duas nas subfaixas, mas o par não é o da subfaixa).
 * Coluna fora_padrao: NULL = ainda não verificada; 'ok'; 'descartada' (o gestor disse que está certa); ou a categoria.
 */
const REP_FORA_PADRAO = array('fora', 'simplex', 'invertida', 'deslocamento');
// [início, fim, 'in'|'out', nome, deslocamento padrão da saída (MHz) ou null]
const REP_SUBFAIXAS = array(
    array(29.520, 29.590, 'in', '10 m entradas', null), array(29.620, 29.700, 'out', '10 m saídas', -0.1),
    array(51.110, 51.500, 'in', '6 m entradas', null), array(51.610, 52.000, 'out', '6 m saídas', -0.5),
    array(144.600, 144.900, 'in', '2 m entradas 144,6', null), array(145.200, 145.500, 'out', '2 m saídas 145,2', -0.6),
    array(146.000, 146.390, 'in', '2 m entradas 146,0', null), array(146.600, 146.990, 'out', '2 m saídas 146,6', -0.6),
    array(146.990, 147.400, 'out', '2 m saídas 147,0', 0.6), array(147.590, 148.000, 'in', '2 m entradas 147,6', null),
    array(222.250, 223.400, 'in', '1,25 m entradas', null), array(223.850, 225.000, 'out', '1,25 m saídas', null),
    array(434.000, 435.000, 'in', '70 cm entradas', null), array(439.000, 440.000, 'out', '70 cm saídas', -5.0),
    array(902.125, 903.000, 'in', '33 cm entradas', null), array(927.125, 928.000, 'out', '33 cm saídas', null),
    array(1270.0, 1276.0, 'in', '23 cm entradas', null), array(1282.0, 1288.0, 'out', '23 cm saídas', null),
);

function rep_subfaixa(float $f): ?array {
    foreach (REP_SUBFAIXAS as $s) if ($f >= $s[0] - 1e-6 && $f <= $s[1] + 1e-6) return $s;
    return null;
}

/** [categoria, motivo] ou null quando está dentro do padrão. */
function rep_fora_padrao(float $tx, float $rx, ?string $tipo = null, ?string $modo = null): ?array {
    // digipeater APRS é simplex e fica fora das subfaixas de repetidora por natureza (Alex, 17/12/2026)
    if ($modo !== null && strtoupper(trim($modo)) === 'APRS') return null;
    $mhz = static function (float $f): string { return number_format($f, 3, ',', ''); };
    if (abs($tx - $rx) < 0.0005) {
        if ($tipo === 'hotspot') return null;
        return array('simplex', 'Mesma frequência na entrada e na saída (' . $mhz($tx) . ' MHz): simplex ou hotspot?');
    }
    $saida = rep_subfaixa($tx); $entrada = rep_subfaixa($rx);
    if ($saida !== null && $saida[2] === 'out' && $entrada !== null && $entrada[2] === 'in') {
        if (abs($rx - $tx) > 50) {
            return array('deslocamento', 'Entrada ' . $mhz($rx) . ' em outra banda que a saída ' . $mhz($tx) . ' (crossband).');
        }
        $d = $saida[4];
        if ($d !== null && abs(($rx - $tx) - $d) > 0.001) {
            return array('deslocamento', 'Deslocamento ' . number_format($rx - $tx, 3, ',', '') . ' MHz; o padrão de '
                . $saida[3] . ' é ' . ($d > 0 ? '+' : '') . number_format($d, 3, ',', '') . ' MHz.');
        }
        return null;
    }
    $sInv = rep_subfaixa($rx); $eInv = rep_subfaixa($tx);
    if ($sInv !== null && $sInv[2] === 'out' && $eInv !== null && $eInv[2] === 'in') {
        return array('invertida', 'Entrada e saída trocadas: a saída ' . $mhz($tx) . ' está em ' . $eInv[3] . ' e a entrada '
            . $mhz($rx) . ' em ' . $sInv[3] . '.');
    }
    $m = array();
    if ($saida === null || $saida[2] !== 'out') {
        $m[] = 'saída ' . $mhz($tx) . ($saida !== null ? ' em subfaixa de entrada (' . $saida[3] . ')' : ' fora das subfaixas de repetidora');
    }
    if ($entrada === null || $entrada[2] !== 'in') {
        $m[] = 'entrada ' . $mhz($rx) . ($entrada !== null ? ' em subfaixa de saída (' . $entrada[3] . ')' : ' fora das subfaixas de repetidora');
    }
    return array('fora', ucfirst(implode('; ', $m)) . ' (Ato Anatel 926/2024).');
}

/** Verifica as repetidoras ainda não verificadas (fora_padrao NULL): novas da sincronização, inclusões, correções. */
function rep_marcar_fora_padrao(PDO $db): int {
    $st = $db->query('SELECT id, tx_estacao, rx_estacao, tipo, modo FROM repetidoras WHERE fora_padrao IS NULL AND removida = 0');
    $up = $db->prepare('UPDATE repetidoras SET fora_padrao = ?, fora_padrao_motivo = ? WHERE id = ? AND fora_padrao IS NULL');
    $n = 0;
    foreach ($st->fetchAll() as $r) {
        $fp = rep_fora_padrao((float)$r['tx_estacao'], (float)$r['rx_estacao'], $r['tipo'] ?? null, $r['modo'] ?? null);
        $up->execute(array($fp[0] ?? 'ok', $fp[1] ?? null, (int)$r['id']));
        $n++;
    }
    return $n;
}

/**
 * Aviso por e-mail aos gestores (moderador e admin) de cada sugestão ou inclusão que ficou pendente (pedido do Alex,
 * 17/12/2026): o que há para decidir na aba Administração. Chamar depois do commit; falha de envio só vai ao log.
 */
function rep_avisar_gestores(array $h, array $r): void {
    $db = rep_db();
    $st = $db->prepare("SELECT indicativo, email FROM usuarios WHERE papel IN ('moderador', 'admin') AND bloqueado = 0
        AND email IS NOT NULL AND email <> '' AND indicativo <> ?");
    $st->execute(array((string)$h['indicativo']));
    $gestores = $st->fetchAll();
    if (!$gestores) return;
    $mhz = static function ($v): string { return number_format((float)$v, 3, ',', ''); };
    $rep = $r['indicativo'] . ' ' . $mhz($r['tx_estacao']) . ' MHz (' . $r['cidade'] . '/' . $r['uf'] . ')';
    if ($h['acao'] === 'inclusao') {
        $o = 'Inclusão de repetidora nova: ' . $r['indicativo'] . ', escuta ' . $mhz($r['tx_estacao']) . ' / transmite '
            . $mhz($r['rx_estacao']) . ' MHz, ' . $r['cidade'] . '/' . $r['uf']
            . ($r['modo'] ? ', ' . $r['modo'] : '') . ($r['tom_tx'] !== null ? ', subtom ' . $r['tom_tx'] : '') . '.';
        $assunto = "inclusão de $rep";
    } elseif ($h['acao'] === 'remocao') {
        $o = "Pedido de remoção (repetidora que não existe mais): $rep.";
        $assunto = "remoção de $rep";
    } elseif (in_array($h['campo'], REP_CAMPOS_CONTATO, true)) {
        $o = "Correção em $rep: contato do responsável (veja na aba Administração).";
        $assunto = "correção em $rep";
    } else {
        $o = "Correção em $rep: " . $h['campo'] . ' de "' . ($h['valor_antigo'] ?? '(vazio)') . '" para "'
            . ($h['valor_novo'] ?? '(vazio)') . '".';
        $assunto = "correção em $rep";
    }
    $corpo = "Olá,\n\n" . $h['indicativo'] . " enviou pelo app PT2VHF Repetidoras uma sugestão que espera a decisão de um gestor:\n\n"
        . $o . "\n" . (($h['comentario'] ?? '') !== '' ? "\nComentário: " . $h['comentario'] . "\n" : '')
        . "\nAceite ou rejeite na aba Administração: https://www.pt2vhf.com/repetidoras#administracao\n"
        . "Enquanto não for decidida, a sugestão não aparece para os outros usuários.\n\n73,\nPT2VHF\n";
    foreach ($gestores as $g) {
        $err = null;
        if (!pt2vhf_send_mail((string)$g['email'], 'PT2VHF Repetidoras: ' . $assunto . ' para decidir', $corpo, '', '', $err)) {
            error_log('repetidoras api: aviso aos gestores: ' . (string)$err);
        }
    }
}

/** Sugestão pendente só aparece para os gestores e para quem a fez (pedido do Alex, 17/12/2026). */
function rep_pendente_visivel(array $h, ?array $u): bool {
    if (($h['situacao'] ?? '') !== 'pendente') return true;
    if ($u === null) return false;
    return rep_moderador($u) || strcasecmp((string)$h['indicativo'], (string)$u['indicativo']) === 0;
}

function rep_historico_formato(array $h): array {
    return array(
        'historico_id' => (int)$h['id'], 'num' => (int)$h['repetidora_id'], 'acao' => $h['acao'], 'campo' => $h['campo'],
        'valor_antigo' => $h['valor_antigo'], 'valor_novo' => $h['valor_novo'], 'situacao' => $h['situacao'],
        'indicativo' => $h['indicativo'], 'comentario' => $h['comentario'],
        'criado_em' => str_replace(' ', 'T', (string)$h['criado_em']) . 'Z',
    );
}

/** Frase da sugestão para os e-mails ao autor ("a correção da repetidora ...", "a inclusão da repetidora ..."). */
function rep_sugestao_texto(array $h, array $r): string {
    $mhz = static function ($v): string { return number_format((float)$v, 3, ',', ''); };
    $rep = $r['indicativo'] . ' ' . $mhz($r['tx_estacao']) . ' MHz (' . $r['cidade'] . '/' . $r['uf'] . ')';
    if ($h['acao'] === 'inclusao') $o = "a inclusão da repetidora $rep";
    elseif ($h['acao'] === 'remocao') $o = "a remoção da repetidora $rep";
    elseif ($h['acao'] === 'restauracao') $o = "a restauração da repetidora $rep";
    elseif (in_array($h['campo'], REP_CAMPOS_CONTATO, true)) $o = "a correção do contato do responsável da repetidora $rep";
    else $o = "a correção da repetidora $rep: " . $h['campo'] . ' de "' . ($h['valor_antigo'] ?? '(vazio)') . '" para "'
        . ($h['valor_novo'] ?? '(vazio)') . '"';
    return $o;
}

/**
 * Ficha da repetidora para os e-mails a quem colaborou (pedido do Alex, 18/12/2026: "todas as informações da
 * repetidora, para ele se lembrar"). Sem o contato do responsável (dado pessoal) e sem a marcação dos gestores.
 */
function rep_ficha(array $r): string {
    $mhz = static function ($v): string { return number_format((float)$v, 3, ',', '') . ' MHz'; };
    $num = static function ($v, string $u): ?string { return $v === null || $v === '' ? null : rtrim(rtrim(number_format((float)$v, 1, ',', ''), '0'), ',') . $u; };
    $sit = array('no_ar' => 'confirmada no ar', 'fora_do_ar' => 'confirmada desligada', 'desconhecida' => 'não verificada', 'desativada' => 'inativa');
    $shift = (float)$r['rx_estacao'] - (float)$r['tx_estacao'];
    $l = array(
        'Indicativo' => $r['indicativo'],
        'Tipo' => ($r['tipo'] ?? '') === 'hotspot' ? 'hotspot' : 'repetidora',
        'Escuta (o rádio recebe)' => $mhz($r['tx_estacao']),
        'Transmite (o rádio transmite)' => $mhz($r['rx_estacao']),
        'Shift' => abs($shift) < 0.0005 ? 'simplex' : ($shift > 0 ? '+' : '-') . number_format(abs($shift), 3, ',', '') . ' MHz',
        'Modo' => ($r['modo'] ?? '') !== '' ? $r['modo'] : 'FM',
        'Subtom' => $r['tom_tx'] !== null ? number_format((float)$r['tom_tx'], 1, ',', '') . ' Hz' : 'não',
        'Subtom RX' => ($r['tom_rx'] ?? null) !== null ? number_format((float)$r['tom_rx'], 1, ',', '') . ' Hz' : null,
        'DCS' => ($r['dcs'] ?? '') !== '' ? $r['dcs'] : null,
        'RPT1' => ($r['rpt1'] ?? '') !== '' ? $r['rpt1'] : null,
        'RPT2' => ($r['rpt2'] ?? '') !== '' ? $r['rpt2'] : null,
        'Cidade' => $r['cidade'] . '/' . $r['uf'],
        'Endereço' => ($r['endereco'] ?? '') !== '' ? $r['endereco'] . ' (© OpenStreetMap)' : null,
        'Posição' => number_format((float)$r['lat'], 5, '.', '') . ', ' . number_format((float)$r['lon'], 5, '.', ''),
        'Potência' => $num($r['potencia_w'] ?? null, ' W'),
        'Altura da antena' => $num($r['altura_m'] ?? null, ' m'),
        'Altitude' => $num($r['altitude_m'] ?? null, ' m'),
        'Satélite' => (int)($r['satelite'] ?? 0) === 1 ? 'sim' : null,
        'Situação' => $sit[$r['situacao']] ?? $r['situacao'],
        'Validade da licença (Anatel)' => ($r['licenca_validade'] ?? '') !== '' ? implode('/', array_reverse(explode('-', (string)$r['licenca_validade']))) : null,
        'Observação' => ($r['observacao'] ?? '') !== '' ? $r['observacao'] : null,
    );
    $t = '';
    foreach ($l as $k => $v) if ($v !== null) $t .= "  $k: $v\n";
    return $t . '  Na base: https://www.pt2vhf.com/repetidoras (nº ' . (int)$r['id'] . ")\n";
}

/**
 * E-mail de quem colaborou (pedido do Alex, 18/12/2026), para os avisos de "recebemos": null para conta TEST*,
 * visitante, gestor (o que ele faz vale na hora e ele mesmo tria) e quem não tem e-mail válido.
 */
function rep_email_colaborador(string $indicativo): ?string {
    if ($indicativo === '' || preg_match('~^(TEST[0-9]*|VIS-.*)$~iD', $indicativo)) return null;
    $st = rep_db()->prepare('SELECT email, papel FROM usuarios WHERE indicativo = ?');
    $st->execute(array($indicativo));
    $a = $st->fetch();
    if (!$a || in_array($a['papel'] ?? '', array('visitante', 'moderador', 'admin'), true)
        || !filter_var((string)$a['email'], FILTER_VALIDATE_EMAIL)) return null;
    return (string)$a['email'];
}

/**
 * E-mail a quem enviou uma sugestão ou inclusão (pedido do Alex, 18/12/2026): confirma que foi registrada, agradece
 * e traz a ficha da repetidora. Pendente: avisa que vai receber o resultado do crivo; aplicada na hora (subtom):
 * avisa que já vale. Chamar depois do commit; falha só vai ao log.
 */
function rep_avisar_recebida(array $h, array $r): void {
    $autor = (string)($h['indicativo'] ?? '');
    $email = rep_email_colaborador($autor);
    if ($email === null) return;
    $pend = ($h['situacao'] ?? '') === 'pendente';
    $corpo = "Olá, $autor,\n\nRecebemos a sua sugestão pelo app PT2VHF Repetidoras e ela foi registrada com sucesso:\n\n"
        . ucfirst(rep_sugestao_texto($h, $r)) . ".\n"
        . (($h['comentario'] ?? '') !== '' ? "\nO seu comentário: " . $h['comentario'] . "\n" : '')
        . ($pend ? "\nUm gestor da base vai conferir. Você recebe outro e-mail quando ela for aceita ou rejeitada.\n"
                 : "\nA mudança já vale para todos e chega aos apps na próxima sincronização.\n")
        . "\nA repetidora" . ($pend ? ' (como está hoje na base)' : '') . ":\n" . rep_ficha($r)
        . "\nObrigado pela informação!\n\n73,\nPT2VHF\n";
    $err = null;
    if (!pt2vhf_send_mail($email, 'PT2VHF Repetidoras: recebemos sua sugestão', $corpo, '', '', $err)) {
        error_log('repetidoras api: aviso de recebida: ' . (string)$err);
    }
}

/** E-mail a quem aferiu (no ar ou desligada), agradecendo e com a ficha da repetidora (pedido do Alex, 18/12/2026). */
function rep_avisar_afericao(array $r, array $u, string $resultado, $tom, ?string $comentario): void {
    $email = rep_email_colaborador((string)$u['indicativo']);
    if ($email === null) return;
    $corpo = "Olá, " . $u['indicativo'] . ",\n\nA sua aferição pelo app PT2VHF Repetidoras foi registrada com sucesso: "
        . ($resultado === 'no_ar' ? 'repetidora NO AR' : 'repetidora DESLIGADA')
        . ($tom !== null ? ', com subtom ' . number_format((float)$tom, 1, ',', '') . ' Hz' : '') . ".\n"
        . ($comentario !== null && $comentario !== '' ? "\nO seu comentário: $comentario\n" : '')
        . "\nEla já vale para todos e chega aos apps na próxima sincronização.\n\nA repetidora:\n" . rep_ficha($r)
        . "\nObrigado pela informação!\n\n73,\nPT2VHF\n";
    $err = null;
    if (!pt2vhf_send_mail($email, 'PT2VHF Repetidoras: aferição registrada (' . $r['indicativo'] . ' '
        . number_format((float)$r['tx_estacao'], 3, ',', '') . ')', $corpo, '', '', $err)) {
        error_log('repetidoras api: aviso de aferição: ' . (string)$err);
    }
}

/**
 * E-mail a quem sugeriu com o resultado do crivo (pedido do Alex, 17/12/2026): quando um gestor (moderador ou admin)
 * aceita ou rejeita a sugestão ou inclusão de outro radioamador. Nada a visitante, conta TEST* ou sem e-mail.
 * Chamar depois do commit; falha de envio só vai ao log e não desfaz a decisão.
 */
function rep_avisar_autor(array $h, array $r, array $gestor): void {
    $autor = (string)($h['indicativo'] ?? '');
    if ($autor === '' || strcasecmp($autor, (string)$gestor['indicativo']) === 0 || preg_match('~^(TEST[0-9]*|VIS-.*)$~iD', $autor)) return;
    $st = rep_db()->prepare('SELECT email, papel FROM usuarios WHERE indicativo = ?');
    $st->execute(array($autor));
    $a = $st->fetch();
    if (!$a || ($a['papel'] ?? '') === 'visitante' || !filter_var((string)$a['email'], FILTER_VALIDATE_EMAIL)) return;
    $o = rep_sugestao_texto($h, $r);
    $aceita = $h['situacao'] === 'aplicada';
    $corpo = "Olá, $autor,\n\nA sua sugestão pelo app PT2VHF Repetidoras foi " . ($aceita ? 'ACEITA' : 'REJEITADA')
        . ' por ' . $gestor['indicativo'] . ", gestor da base:\n\n" . ucfirst($o) . ".\n"
        . (($h['comentario'] ?? '') !== '' ? "\nO seu comentário: " . $h['comentario'] . "\n" : '')
        . ($aceita ? "\nA mudança já vale para todos e chega aos apps na próxima sincronização.\n"
                   : "\nNada mudou na base. Se tiver mais informações, pode sugerir de novo pelo app.\n")
        . "\nA repetidora:\n" . rep_ficha($r)
        . "\nObrigado por colaborar!\n\n73,\nPT2VHF\n";
    $err = null;
    if (!pt2vhf_send_mail((string)$a['email'], 'PT2VHF Repetidoras: sua sugestão foi ' . ($aceita ? 'aceita' : 'rejeitada'), $corpo, '', '', $err)) {
        error_log('repetidoras api: aviso ao autor: ' . (string)$err);
    }
}

/**
 * Ranking de colaboradores (estatisticas.php e colaborador.php): verificações (pelo app e aferições da LABRE-DF,
 * somadas: pedido do Alex, 15/12/2026) e inclusões/ajustes aplicados, em ordem de total. Sem contas de teste
 * (TEST1 = revisor do Google Play) nem visitantes.
 */
const REP_ESTAT_COLABORADORES = 20; // quantos aparecem na página (e podem ter o cartão do colaborador)

function rep_colaboradores(PDO $db): array {
    $colab = array();
    $somar = static function (string $sql, string $campo) use ($db, &$colab): void {
        foreach ($db->query($sql)->fetchAll() as $r) {
            $c = strtoupper((string)$r['indicativo']);
            if ($c === '' || preg_match('~^(TEST[0-9]*|VIS-.*)$~D', $c)) continue;
            if (!isset($colab[$c])) $colab[$c] = array('indicativo' => $c, 'verificacoes' => 0, 'contribuicoes' => 0);
            $colab[$c][$campo] += (int)$r['n'];
        }
    };
    $somar("SELECT indicativo, COUNT(*) AS n FROM verificacoes GROUP BY indicativo", 'verificacoes');
    $somar("SELECT indicativo, COUNT(*) AS n FROM historico
        WHERE indicativo IS NOT NULL AND situacao = 'aplicada' GROUP BY indicativo", 'contribuicoes');
    foreach ($colab as &$c) $c['total'] = $c['verificacoes'] + $c['contribuicoes'];
    unset($c);
    $colab = array_values($colab);
    usort($colab, static function (array $a, array $b): int {
        return $b['total'] <=> $a['total'] ?: strcmp($a['indicativo'], $b['indicativo']);
    });
    return $colab;
}
